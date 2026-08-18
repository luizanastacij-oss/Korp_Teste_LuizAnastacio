using Microsoft.AspNetCore.Mvc;
using Servico.Estoque.Api.Models;
using Servico.Estoque.Api.Repositories;

namespace Servico.Estoque.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProdutosController : ControllerBase
{
    private readonly IProdutoRepository _repository;
    public ProdutosController(IProdutoRepository repository) => _repository = repository;

    [HttpGet]
    public async Task<ActionResult<List<Produto>>> Listar() =>
        Ok(await _repository.ListarAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Produto>> ObterPorId(int id)
    {
        var produto = await _repository.ObterPorIdAsync(id);
        return produto is null ? NotFound() : Ok(produto);
    }

    [HttpPost]
    public async Task<ActionResult<Produto>> Criar(Produto produto)
    {
        var criado = await _repository.CriarAsync(produto);
        return CreatedAtAction(nameof(ObterPorId), new { id = criado.Id }, criado);
    }

    [HttpPost("{id:int}/debitar")]
    public async Task<ActionResult<Produto>> Debitar(int id, [FromBody] int quantidade)
    {
        var produto = await _repository.DebitarSaldoAsync(id, quantidade);
        return Ok(produto);
    }

    [HttpGet("insights")]
    public async Task<ActionResult<List<InsightDto>>> Insights()
    {
        var produtos = await _repository.ListarAsync();
        if (produtos.Count == 0) return Ok(new List<InsightDto>());

        var mediaSaldo = produtos.Average(p => p.Saldo);
        var limiteCritico = mediaSaldo * 0.3;

        var insights = produtos
            .Where(p => p.Saldo < limiteCritico)
            .Select(p => new InsightDto(
                p.Id, p.Codigo,
                $"Saldo crítico ({p.Saldo} un.) — {Math.Round((1 - p.Saldo / mediaSaldo) * 100)}% abaixo da média da linha ({mediaSaldo:F0} un.). Considere repor.",
                "alerta"))
            .ToList();

        var maiorSaldo = produtos.OrderByDescending(p => p.Saldo).First();
        insights.Add(new InsightDto(
            maiorSaldo.Id, maiorSaldo.Codigo,
            $"Maior disponibilidade em estoque ({maiorSaldo.Saldo} un.) — bom momento para priorizar vendas ou promoções desse item.",
            "info"));

        return Ok(insights);
    }
}