using Servico.Faturamento.Api.Models;

namespace Servico.Faturamento.Api.Repositories;

public interface INotaFiscalRepository
{
    Task<List<NotaFiscal>> ListarAsync();
    Task<NotaFiscal?> ObterPorIdAsync(int id);
    Task<NotaFiscal> CriarAsync(NotaFiscal nota);
    Task AtualizarAsync(NotaFiscal nota);
    Task<int> ProximoNumeroAsync();

    Task<NotaFiscal?> ObterPorIdempotencyKeyAsync(string key);
    Task RegistrarIdempotencyAsync(string key, int notaFiscalId);
}