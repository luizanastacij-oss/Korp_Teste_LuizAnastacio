using Servico.Faturamento.Api.Models;

namespace Servico.Faturamento.Api.Services;

public class ItemRequest { public int ProdutoId { get; set; } public int Quantidade { get; set; } }

public interface INotaFiscalService
{
    Task<List<NotaFiscal>> ListarAsync();
    Task<NotaFiscal> CriarAsync(List<ItemRequest> itens);
    Task<NotaFiscal> ImprimirAsync(int notaId);
}
