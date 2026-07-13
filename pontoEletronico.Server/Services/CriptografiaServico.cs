using BCrypt.Net;

namespace PontoEletronico.Services
{
    public class CriptografiaServico : ICriptografiaServico
    {
        public string CriarHash(string senha)
        {
            return BCrypt.Net.BCrypt.HashPassword(senha);
        }

        public bool VerificarSenha(string senha, string senhaHash)
        {
            return BCrypt.Net.BCrypt.Verify(senha, senhaHash);
        }
    }
}