namespace Servico.Faturamento.Api.Clients;

public interface IEstoqueClient
{
    Task DebitarSaldoAsync(int produtoId, int quantidade);
}
