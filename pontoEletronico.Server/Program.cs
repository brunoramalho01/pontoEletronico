using Microsoft.EntityFrameworkCore;
using PontoEletronico.Data;
using PontoEletronico.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ==========================================
// 1. CONFIGURACAO DE SERVICOS
// ==========================================

// Configura JSON para usar camelCase (padrao JavaScript/TypeScript Usando no Frontend Angular)
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Adiciona o DbContext usando a string de conexao do appsettings.json
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Adiciona o serviço de criptografia BCrypt customizado
builder.Services.AddScoped<ICriptografiaServico, CriptografiaServico>();

// Configuracao do CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", policy =>
    {
        policy.SetIsOriginAllowed(origin => new Uri(origin).Host == "localhost" || new Uri(origin).Host == "127.0.0.1")
              .AllowAnyHeader()  // Permite enviar Headers HTTPS customizados (como o Authorization com o JWT)
              .AllowAnyMethod()  // Permite GET, POST, DELETE, etc.
              .AllowCredentials(); // Permite cookies e credenciais
    });
});


// CONFIGURACAO DO JWT (Deve vir ANTES do builder.Build())
var chaveSecreta = builder.Configuration["JwtSettings:ChaveSecreta"];
var chaveBytes = Encoding.ASCII.GetBytes(chaveSecreta);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false; // Defina como true em produção
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(chaveBytes),
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["JwtSettings:Emissor"],
        ValidateAudience = true,
        ValidAudience = builder.Configuration["JwtSettings:Audiencia"],
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero // Remove os 5 minutos de tolerancia padrao na expiração
    };
});

// ==========================================
// 2. CONSTRUÇÃO DO APLICATIVO
// ==========================================
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseRouting();

app.UseCors("CorsPolicy");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.MapFallbackToFile("index.html");

app.Run();