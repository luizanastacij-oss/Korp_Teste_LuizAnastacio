namespace Servico.Faturamento.Api.Models;

// Guarda o resultado de uma operação de impressão já processada, indexado
// pela chave de idempotência enviada pelo cliente no header Idempotency-Key.
public class IdempotencyRecord
{
    public string Key { get; set; } = string.Empty;
    public int NotaFiscalId { get; set; }
    public DateTime ProcessadoEm { get; set; } = DateTime.UtcNow;
}