using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PontoEletronico.Models
{
    public class RegistroPonto
    {
        [Key] // Chave Primaria (PK)
        public long Id { get; set; }

        [Required]
        public int FuncionarioId { get; set; }

        [Required]
        public DateTime DataHoraRegistro { get; set; } // Horario do Server

        [Required]
        public int TipoRegistro { get; set; } // 0 = Entrada, 1 = Saida

        [MaxLength(45)]
        public string IpOrigem { get; set; } = string.Empty;

        // Chave Estrangeira (FK) para a tabela de funcionarios
        [ForeignKey("FuncionarioId")]
        public virtual Funcionario? Funcionario { get; set; }
    }
}