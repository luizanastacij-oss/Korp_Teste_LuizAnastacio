using System.ComponentModel.DataAnnotations;

namespace Servico.Estoque.Api.Models;

public class Produto
{
    public int Id { get; set; }
    public string Codigo { get; set; } = string.Empty;
    public string Descricao { get; set; } = string.Empty;
    public int Saldo { get; set; }

    // Usado no controle otimista de concorrência (requisito opcional)
    [ConcurrencyCheck]
    public byte[]? RowVersion { get; set; }
}