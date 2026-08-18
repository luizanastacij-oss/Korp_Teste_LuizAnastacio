using Servico.Estoque.Api.Models;

namespace Servico.Estoque.Api.Repositories;

public interface IProdutoRepository
{
    Task<List<Produto>> ListarAsync();
    Task<Produto?> ObterPorIdAsync(int id);
    Task<Produto> CriarAsync(Produto produto);
    Task<Produto> DebitarSaldoAsync(int id, int quantidade);
}
