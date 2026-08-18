using Microsoft.EntityFrameworkCore;
using Servico.Faturamento.Api.Models;

namespace Servico.Faturamento.Api.Data;

public class FaturamentoDbContext : DbContext
{
    public FaturamentoDbContext(DbContextOptions<FaturamentoDbContext> options) : base(options) { }

    public DbSet<NotaFiscal> NotasFiscais => Set<NotaFiscal>();
    public DbSet<ItemNotaFiscal> Itens => Set<ItemNotaFiscal>();
    public DbSet<IdempotencyRecord> Idempotencies => Set<IdempotencyRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<NotaFiscal>()
            .HasMany(n => n.Itens)
            .WithOne()
            .HasForeignKey(i => i.NotaFiscalId);

        modelBuilder.Entity<NotaFiscal>()
            .Property(n => n.Status)
            .HasConversion<string>();

        modelBuilder.Entity<IdempotencyRecord>()
            .HasKey(i => i.Key);
    }
}