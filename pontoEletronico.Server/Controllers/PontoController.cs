using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PontoEletronico.Data;
using PontoEletronico.DTOs;
using PontoEletronico.Models;
using System.Security.Claims;

namespace PontoEletronico.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class PontoController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PontoController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPost("registrar")]
        public async Task<IActionResult> RegistrarPonto([FromBody] RegistroPontoRequestDto model)
        {
            var usuarioIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(usuarioIdClaim) || !int.TryParse(usuarioIdClaim, out int funcionarioId))
            {
                return Unauthorized(new { mensagem = "Usuário não identificado no token." });
            }

            var ipOrigem = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1";

            var novoPonto = new RegistroPonto
            {
                FuncionarioId = funcionarioId,
                DataHoraRegistro = DateTime.Now,
                TipoRegistro = model.TipoRegistro,
                IpOrigem = ipOrigem
            };

            _context.RegistrosPonto.Add(novoPonto);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                mensagem = "Ponto registrado com sucesso!",
                horario = novoPonto.DataHoraRegistro.ToString("dd/MM/yyyy HH:mm:ss"),
                tipo = novoPonto.TipoRegistro == 0 ? "Entrada" : "Saída"
            });
        }

        // Endpoint para obter os pontos do usuario logado
        [HttpGet("meus-pontos")]
        public async Task<IActionResult> ObterMeusPontos()
        {
            var usuarioIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(usuarioIdClaim) || !int.TryParse(usuarioIdClaim, out int funcionarioId))
            {
                return Unauthorized(new { mensagem = "Usuário não identificado no token." });
            }

            var pontos = await _context.RegistrosPonto
                .Where(p => p.FuncionarioId == funcionarioId)
                .OrderByDescending(p => p.DataHoraRegistro)
                .Select(p => new
                {
                    p.Id,
                    DataHora = p.DataHoraRegistro.ToString("dd/MM/yyyy HH:mm:ss"),
                    Tipo = p.TipoRegistro == 0 ? "Entrada" : "Saída",
                    p.IpOrigem
                })
                .ToListAsync();

            return Ok(pontos);
        }

        // Endpoint para registrar ponto automaticamente alternando entre Entrada e Saida
        [HttpPost("registrar-automatico")]
        public async Task<IActionResult> RegistrarPontoAutomatico()
        {
            var usuarioIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(usuarioIdClaim) || !int.TryParse(usuarioIdClaim, out int funcionarioId))
            {
                return Unauthorized(new { mensagem = "Usuário não identificado no token." });
            }

            var hoje = DateTime.Today;
            var ultimoRegistroHoje = await _context.RegistrosPonto
                .Where(p => p.FuncionarioId == funcionarioId && 
                           p.DataHoraRegistro.Date == hoje)
                .OrderByDescending(p => p.DataHoraRegistro)
                .FirstOrDefaultAsync();

            int tipoRegistro;
            string descricaoTipo;

            if (ultimoRegistroHoje == null)
            {
                tipoRegistro = 0;
                descricaoTipo = "Entrada";
            }
            else
            {
                tipoRegistro = ultimoRegistroHoje.TipoRegistro == 0 ? 1 : 0;
                descricaoTipo = tipoRegistro == 0 ? "Entrada" : "Saída";
            }

            var ipOrigem = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1";

            var novoPonto = new RegistroPonto
            {
                FuncionarioId = funcionarioId,
                DataHoraRegistro = DateTime.Now,
                TipoRegistro = tipoRegistro,
                IpOrigem = ipOrigem
            };

            _context.RegistrosPonto.Add(novoPonto);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                mensagem = $"Ponto de {descricaoTipo} registrado com sucesso!",
                horario = novoPonto.DataHoraRegistro.ToString("dd/MM/yyyy HH:mm:ss"),
                tipo = descricaoTipo
            });
        }

        //Endpoint para obter o prox. tipo de registrar com base no último registro do dia
        [HttpGet("proximo-tipo")]
        public async Task<IActionResult> ObterProximoTipo()
        {
            var usuarioIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(usuarioIdClaim) || !int.TryParse(usuarioIdClaim, out int funcionarioId))
            {
                return Unauthorized(new { mensagem = "Usuário não identificado no token." });
            }

            var hoje = DateTime.Today;
            var ultimoRegistroHoje = await _context.RegistrosPonto
                .Where(p => p.FuncionarioId == funcionarioId && 
                           p.DataHoraRegistro.Date == hoje)
                .OrderByDescending(p => p.DataHoraRegistro)
                .FirstOrDefaultAsync();

            int proximoTipo;
            string proximoTipoDescricao;
            string ultimoRegistroDescricao;
            string? ultimoRegistroHorario = null;

            if (ultimoRegistroHoje == null)
            {
                proximoTipo = 0;
                proximoTipoDescricao = "Entrada";
                ultimoRegistroDescricao = "Nenhum registro hoje";
            }
            else
            {
                proximoTipo = ultimoRegistroHoje.TipoRegistro == 0 ? 1 : 0;
                proximoTipoDescricao = proximoTipo == 0 ? "Entrada" : "Saída";
                ultimoRegistroDescricao = ultimoRegistroHoje.TipoRegistro == 0 ? "Entrada" : "Saída";
                ultimoRegistroHorario = ultimoRegistroHoje.DataHoraRegistro.ToString("HH:mm:ss");
            }

            return Ok(new
            {
                proximoTipo,
                proximoTipoDescricao,
                ultimoRegistro = new
                {
                    tipo = ultimoRegistroDescricao,
                    horario = ultimoRegistroHorario
                }
            });
        }
    }
}