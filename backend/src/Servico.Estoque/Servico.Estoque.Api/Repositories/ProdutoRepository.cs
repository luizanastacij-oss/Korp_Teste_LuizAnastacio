using Microsoft.EntityFrameworkCore;
using Servico.Estoque.Api.Data;
using Servico.Estoque.Api.Models;

namespace Servico.Estoque.Api.Repositories;

public class ProdutoRepository : IProdutoRepository
{
    private readonly EstoqueDbContext _context;
    public ProdutoRepository(EstoqueDbContext context) => _context = context;

    public async Task<List<Produto>> ListarAsync() =>
        await _context.Produtos.AsNoTracking().OrderBy(p => p.Codigo).ToListAsync();

    public async Task<Produto?> ObterPorIdAsync(int id) =>
        await _context.Produtos.FindAsync(id);

    public async Task<Produto> CriarAsync(Produto produto)
    {
        _context.Produtos.Add(produto);
        await _context.SaveChangesAsync();
        return produto;
    }

    // Debita saldo com verificação otimista de concorrência (RowVersion)
    public async Task<Produto> DebitarSaldoAsync(int id, int quantidade)
    {
        var produto = await _context.Produtos.FindAsync(id)
            ?? throw new KeyNotFoundException($"Produto {id} não encontrado.");

        if (produto.Saldo < quantidade)
            throw new InvalidOperationException("Saldo insuficiente para a operação.");

        produto.Saldo -= quantidade;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new InvalidOperationException(
                "O saldo do produto foi alterado por outra operação simultânea. Tente novamente.");
        }

        return produto;
    }
}
