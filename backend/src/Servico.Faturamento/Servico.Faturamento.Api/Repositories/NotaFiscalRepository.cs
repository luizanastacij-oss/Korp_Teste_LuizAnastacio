using Microsoft.EntityFrameworkCore;
using Servico.Faturamento.Api.Data;
using Servico.Faturamento.Api.Models;

namespace Servico.Faturamento.Api.Repositories;

public class NotaFiscalRepository : INotaFiscalRepository
{
    private readonly FaturamentoDbContext _context;
    public NotaFiscalRepository(FaturamentoDbContext context) => _context = context;

    public async Task<List<NotaFiscal>> ListarAsync() =>
        await _context.NotasFiscais.Include(n => n.Itens)
            .AsNoTracking().OrderByDescending(n => n.Numero).ToListAsync();

    public async Task<NotaFiscal?> ObterPorIdAsync(int id) =>
        await _context.NotasFiscais.Include(n => n.Itens)
            .FirstOrDefaultAsync(n => n.Id == id);

    public async Task<NotaFiscal> CriarAsync(NotaFiscal nota)
    {
        _context.NotasFiscais.Add(nota);
        await _context.SaveChangesAsync();
        return nota;
    }

    public async Task AtualizarAsync(NotaFiscal nota)
    {
        _context.NotasFiscais.Update(nota);
        await _context.SaveChangesAsync();
    }

    public async Task<int> ProximoNumeroAsync()
    {
        var existemNotas = await _context.NotasFiscais.AnyAsync();
        return existemNotas ? await _context.NotasFiscais.MaxAsync(n => n.Numero) + 1 : 1;
    }

    public async Task<NotaFiscal?> ObterPorIdempotencyKeyAsync(string key)
    {
        var registro = await _context.Idempotencies.AsNoTracking()
            .FirstOrDefaultAsync(i => i.Key == key);

        return registro is null ? null : await ObterPorIdAsync(registro.NotaFiscalId);
    }

    public async Task RegistrarIdempotencyAsync(string key, int notaFiscalId)
    {
        _context.Idempotencies.Add(new IdempotencyRecord { Key = key, NotaFiscalId = notaFiscalId });
        await _context.SaveChangesAsync();
    }
}