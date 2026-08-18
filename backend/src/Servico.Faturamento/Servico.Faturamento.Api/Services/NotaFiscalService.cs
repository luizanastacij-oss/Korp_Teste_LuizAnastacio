using Servico.Faturamento.Api.Clients;
using Servico.Faturamento.Api.Exceptions;
using Servico.Faturamento.Api.Models;
using Servico.Faturamento.Api.Repositories;

namespace Servico.Faturamento.Api.Services;

public class NotaFiscalService : INotaFiscalService
{
    private readonly INotaFiscalRepository _repository;
    private readonly IEstoqueClient _estoqueClient;

    public NotaFiscalService(INotaFiscalRepository repository, IEstoqueClient estoqueClient)
    {
        _repository = repository;
        _estoqueClient = estoqueClient;
    }

    public Task<List<NotaFiscal>> ListarAsync() => _repository.ListarAsync();

    public async Task<NotaFiscal> CriarAsync(List<ItemRequest> itens)
    {
        var numero = await _repository.ProximoNumeroAsync();

        var nota = new NotaFiscal
        {
            Numero = numero,
            Status = StatusNotaFiscal.Aberta,
            Itens = itens.Select(i => new ItemNotaFiscal
            {
                ProdutoId = i.ProdutoId,
                Quantidade = i.Quantidade
            }).ToList()
        };

        return await _repository.CriarAsync(nota);
    }

    // Regra central do teste: só imprime nota Aberta; debita saldo no
    // Servico.Estoque antes de fechar a nota; propaga falha se o Estoque cair.
    public async Task<NotaFiscal> ImprimirAsync(int notaId)
    {
        var nota = await _repository.ObterPorIdAsync(notaId)
            ?? throw new KeyNotFoundException($"Nota fiscal {notaId} não encontrada.");

        if (nota.Status != StatusNotaFiscal.Aberta)
            throw new NotaJaFechadaException(nota.Numero);

        foreach (var item in nota.Itens)
        {
            // Se o Estoque estiver fora do ar, EstoqueIndisponivelException
            // sobe para o middleware e a nota permanece Aberta (sem inconsistência).
            await _estoqueClient.DebitarSaldoAsync(item.ProdutoId, item.Quantidade);
        }

        nota.Status = StatusNotaFiscal.Fechada;
        await _repository.AtualizarAsync(nota);
        return nota;
    }
}
