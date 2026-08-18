namespace Servico.Faturamento.Api.Models;

public enum StatusNotaFiscal { Aberta, Fechada }

public class NotaFiscal
{
    public int Id { get; set; }
    public int Numero { get; set; } // numeração sequencial
    public StatusNotaFiscal Status { get; set; } = StatusNotaFiscal.Aberta;
    public DateTime CriadaEm { get; set; } = DateTime.UtcNow;
    public List<ItemNotaFiscal> Itens { get; set; } = new();
}
