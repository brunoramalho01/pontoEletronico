using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PontoEletronico.Models
{
    public class PermissaoAcesso
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int FuncionarioId { get; set; }

        [Required]
        [MaxLength(50)]
        public string TipoPermissao { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string ValorPermissao { get; set; } = string.Empty;

        [ForeignKey("FuncionarioId")]
        public virtual Funcionario? Funcionario { get; set; }
    }
}