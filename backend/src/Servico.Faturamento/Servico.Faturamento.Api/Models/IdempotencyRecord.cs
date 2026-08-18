namespace Servico.Faturamento.Api.Models;

public class IdempotencyRecord
{
    public string Key { get; set; } = string.Empty;
    public int NotaFiscalId { get; set; }
    public DateTime ProcessadoEm { get; set; } = DateTime.UtcNow;
}