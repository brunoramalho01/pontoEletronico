namespace PontoEletronico.Services
{
    public interface ICriptografiaServico
    {
        string CriarHash(string senha);
        bool VerificarSenha(string senha, string senhaHash);
    }
}