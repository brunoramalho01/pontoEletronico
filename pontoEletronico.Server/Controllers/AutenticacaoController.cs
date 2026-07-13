using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PontoEletronico.Data;
using PontoEletronico.DTOs;
using PontoEletronico.Services;
using PontoEletronico.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;

namespace PontoEletronico.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AutenticacaoController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ICriptografiaServico _criptografiaServico;
        private readonly IConfiguration _configuration;

        public AutenticacaoController(
            ApplicationDbContext context,
            ICriptografiaServico criptografiaServico,
            IConfiguration configuration)
        {
            _context = context;
            _criptografiaServico = criptografiaServico;
            _configuration = configuration;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto model)
        {
            // 1. Procurar o funcionário forçando explicitamente a nossa classe de Models
            PontoEletronico.Models.Funcionario? funcionario = await _context.Funcionarios
                .Include(f => f.PermissoesAcesso)
                .FirstOrDefaultAsync(f => f.Email == model.Email);

            // 2. Se não encontrar ou o funcionário estiver inativo
            if (funcionario == null || !funcionario.Ativo)
            {
                return Unauthorized(new { mensagem = "E-mail ou senha inválidos." });
            }

            // 3. Validar a senha com o serviço de criptografia
            bool senhaValida = _criptografiaServico.VerificarSenha(model.Senha, funcionario.SenhaHash);

            if (!senhaValida)
            {
                return Unauthorized(new { mensagem = "E-mail ou senha inválidos." });
            }

            // 4. Gerar o Token JWT caso as credenciais estejam corretas
            var token = GerarTokenJwt(funcionario);

            // 5. Retornar os dados de sucesso mapeados no DTO
            var resposta = new LoginResponseDto
            {
                Token = token,
                Nome = funcionario.Nome,
                Email = funcionario.Email,
                Cargo = funcionario.Cargo
            };

            return Ok(resposta);
        }

        // Método privado auxiliar para construir a estrutura do JWT
        private string GerarTokenJwt(Models.Funcionario funcionario)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var chave = Encoding.ASCII.GetBytes(_configuration["JwtSettings:ChaveSecreta"]);

            // Declarações contidas dentro do Token (Claims)
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, funcionario.Id.ToString()),
                new Claim(ClaimTypes.Name, funcionario.Nome),
                new Claim(ClaimTypes.Email, funcionario.Email)
            };

            // Adiciona dinamicamente as permissões customizadas que mapeou no banco
            foreach (var permissao in funcionario.PermissoesAcesso)
            {
                claims.Add(new Claim(permissao.TipoPermissao, permissao.ValorPermissao));
            }

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddHours(double.Parse(_configuration["JwtSettings:ExpiracaoEmHoras"])),
                Issuer = _configuration["JwtSettings:Emissor"],
                Audience = _configuration["JwtSettings:Audiencia"],
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(chave), SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }

        // Endpoint para cadastrar novo funcionário (somente administradores)
        [Authorize]
        [HttpPost("cadastrar")]
        public async Task<IActionResult> Cadastrar([FromBody] CadastrarFuncionarioDto model)
        {
            // Validar model
            if (model == null)
            {
                return BadRequest(new { mensagem = "Dados inválidos. Verifique o formulário." });
            }

            if (string.IsNullOrWhiteSpace(model.Nome) || 
                string.IsNullOrWhiteSpace(model.Email) || 
                string.IsNullOrWhiteSpace(model.Senha) || 
                string.IsNullOrWhiteSpace(model.Cargo))
            {
                return BadRequest(new { mensagem = "Todos os campos são obrigatórios." });
            }

            // Verificar se o usuário logado é administrador
            var cargoUsuarioLogado = User.FindFirst("Perfil")?.Value;

            if (cargoUsuarioLogado != "Administrador")
            {
                return Forbid();
            }

            // Validar se o email já existe
            var emailExiste = await _context.Funcionarios
                .AnyAsync(f => f.Email == model.Email);

            if (emailExiste)
            {
                return BadRequest(new { mensagem = "Este e-mail já está cadastrado no sistema." });
            }

            try
            {
                var novoFuncionario = new Models.Funcionario
                {
                    Nome = model.Nome,
                    Email = model.Email,
                    SenhaHash = _criptografiaServico.CriarHash(model.Senha),
                    Cargo = model.Cargo,
                    Ativo = true
                };

                _context.Funcionarios.Add(novoFuncionario);
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    mensagem = $"Funcionário {model.Nome} cadastrado com sucesso!",
                    id = novoFuncionario.Id,
                    nome = novoFuncionario.Nome,
                    email = novoFuncionario.Email,
                    cargo = novoFuncionario.Cargo
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new 
                { 
                    mensagem = "Erro ao criar funcionário. Verifique os dados.",
                    erro = ex.Message
                });
            }
        }
    }
}