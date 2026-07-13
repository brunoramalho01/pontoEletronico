using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

    namespace PontoEletronico.Models
    {
        public class Funcionario
        {
            [Key] // Chave Primaria
            public int Id { get; set; }

            [Required]
            [MaxLength(150)]
            public string Nome { get; set; } = string.Empty;

            [Required]
            [MaxLength(100)]
            public string Email { get; set; } = string.Empty;

            [Required]
            [MaxLength(255)] // Campo para o hash da senha criptografada
            public string SenhaHash { get; set; } = string.Empty;

            [MaxLength(60)]
            public string Cargo { get; set; } = string.Empty;

            public bool Ativo { get; set; } = true;

            // indica que um funcionario tem varios registros de ponto
            public virtual ICollection<RegistroPonto> RegistrosPonto { get; set; } = new List<RegistroPonto>();

            // indica que um funcionario tem varias permissoes de acesso
            public virtual ICollection<PermissaoAcesso> PermissoesAcesso { get; set; } = new List<PermissaoAcesso>();
        }
    }