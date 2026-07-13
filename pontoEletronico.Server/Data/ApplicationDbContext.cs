using Microsoft.EntityFrameworkCore;
using PontoEletronico.Models;

namespace PontoEletronico.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        // Mapeamento das tabelas das imagens do banco de dados para as classes do modelo
        public DbSet<Funcionario> Funcionarios { get; set; } = null!;
        public DbSet<RegistroPonto> RegistrosPonto { get; set; } = null!;
        public DbSet<PermissaoAcesso> PermissoesAcesso { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configuracao da Tabela FUNCIONARIOS
            modelBuilder.Entity<Funcionario>(entity =>
            {
                entity.ToTable("FUNCIONARIOS");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).ValueGeneratedOnAdd();
                entity.HasIndex(e => e.Email).IsUnique();
            });

            // Configuracao da Tabela REGISTROS_PONTO
            modelBuilder.Entity<RegistroPonto>(entity =>
            {
                entity.ToTable("REGISTROS_PONTO");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).ValueGeneratedOnAdd();

                // Índices para otimizar consultas
                entity.HasIndex(e => e.FuncionarioId); 
                entity.HasIndex(e => new { e.FuncionarioId, e.DataHoraRegistro });

                // Configura o relacionamento 1 para N (Um funcionario realiza N registros de ponto)
                entity.HasOne(d => d.Funcionario)
                      .WithMany(p => p.RegistrosPonto)
                      .HasForeignKey(d => d.FuncionarioId)
                      .OnDelete(DeleteBehavior.Cascade); // Se eu deletar o funcionario, limpa os pontos
            });

            // Configuracao da Tabela PERMISSOES_ACESSO
            modelBuilder.Entity<PermissaoAcesso>(entity =>
            {
                entity.ToTable("PERMISSOES_ACESSO");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).ValueGeneratedOnAdd();

                // Configura o relacionamento 1 para N (Um funcionario possui N permissoes)
                entity.HasOne(d => d.Funcionario)
                      .WithMany(p => p.PermissoesAcesso)
                      .HasForeignKey(d => d.FuncionarioId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // ==========================================
            // CARGA INICIAL DE DADOS
            // ==========================================

            // 1. Carga Inicial do primeiro Funcionário Administrador (ID: 1) e outro Funcionario (ID: 2)
            modelBuilder.Entity<Funcionario>().HasData(
                new Funcionario
                {
                    Id = 1,
                    Nome = "Administrador",
                    Email = "administrador@teste.com",
                    Cargo = "Root",
                    Ativo = true,
                    SenhaHash = BCrypt.Net.BCrypt.HashPassword("Senha123!")
                },
                new Funcionario
                {
                    Id = 2,
                    Nome = "João Silva",
                    Email = "joao.silva@teste.com",
                    Cargo = "Desenvolvedor",
                    Ativo = true,
                    SenhaHash = BCrypt.Net.BCrypt.HashPassword("senha123")
                }
            );

            // 2. Carga Inicial para permissao correspondente associada ao Funcionário Admin (ID: 1)
            modelBuilder.Entity<PermissaoAcesso>().HasData(
                new PermissaoAcesso
                {
                    Id = 1,
                    FuncionarioId = 1,
                    TipoPermissao = "Perfil",
                    ValorPermissao = "Administrador"
                },
                new PermissaoAcesso
                {
                    Id = 2,
                    FuncionarioId = 2,
                    TipoPermissao = "Perfil",
                    ValorPermissao = "Funcionário"
                }
            );
        }
    }
}
