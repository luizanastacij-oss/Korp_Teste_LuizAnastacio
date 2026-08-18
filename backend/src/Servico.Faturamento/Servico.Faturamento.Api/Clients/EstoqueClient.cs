using Servico.Faturamento.Api.Exceptions;

namespace Servico.Faturamento.Api.Clients;

// Cliente HTTP para o Servico.Estoque. O retry/circuit-breaker (Polly)
// é configurado no Program.cs, no registro do HttpClient com esse nome.
public class EstoqueClient : IEstoqueClient
{
    private readonly HttpClient _http;
    private readonly ILogger<EstoqueClient> _logger;

    public EstoqueClient(HttpClient http, ILogger<EstoqueClient> logger)
    {
        _http = http;
        _logger = logger;
    }

    public async Task DebitarSaldoAsync(int produtoId, int quantidade)
    {
        try
        {
            var response = await _http.PostAsJsonAsync($"api/produtos/{produtoId}/debitar", quantidade);
            if (!response.IsSuccessStatusCode)
            {
                var corpo = await response.Content.ReadAsStringAsync();
                throw new EstoqueIndisponivelException(corpo);
            }
        }
        catch (HttpRequestException ex)
        {
            // Serviço de Estoque fora do ar / falha de rede — é aqui que o
            // cenário de falha proposital do teste técnico se manifesta.
            _logger.LogError(ex, "Falha ao contatar o Servico.Estoque para o produto {ProdutoId}", produtoId);
            throw new EstoqueIndisponivelException("serviço de estoque indisponível no momento.");
        }
    }
}
