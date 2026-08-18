using Microsoft.AspNetCore.Mvc;
using Servico.Faturamento.Api.Services;

namespace Servico.Faturamento.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class NotasFiscaisController : ControllerBase
{
    private readonly INotaFiscalService _service;
    public NotasFiscaisController(INotaFiscalService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> Listar() => Ok(await _service.ListarAsync());

    [HttpPost]
    public async Task<IActionResult> Criar([FromBody] List<ItemRequest> itens) =>
        Ok(await _service.CriarAsync(itens));

    // Botão "Imprimir" do front chama esse endpoint
    [HttpPost("{id:int}/imprimir")]
    public async Task<IActionResult> Imprimir(int id) => Ok(await _service.ImprimirAsync(id));
}
