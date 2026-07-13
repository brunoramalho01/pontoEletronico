using System.ComponentModel.DataAnnotations;

namespace PontoEletronico.DTOs
{
    public class RegistroPontoRequestDto
    {
        [Required]
        public int TipoRegistro { get; set; } // 0 = Entrada, 1 = Saida
    }
}