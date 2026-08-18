using System.Net;
using System.Text.Json;
using Servico.Faturamento.Api.Exceptions;

namespace Servico.Faturamento.Api.Middleware;

// Middleware global de tratamento de erros — centraliza a resposta de erro
// para exceções de domínio (400/409) e falhas técnicas (500/502).
public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro não tratado ao processar {Path}", context.Request.Path);

            var (status, mensagem) = ex switch
            {
                NotaJaFechadaException => (HttpStatusCode.Conflict, ex.Message),
                InvalidOperationException => (HttpStatusCode.Conflict, ex.Message),
                KeyNotFoundException => (HttpStatusCode.NotFound, ex.Message),
                EstoqueIndisponivelException => (HttpStatusCode.BadGateway, ex.Message),
                _ => (HttpStatusCode.InternalServerError, "Ocorreu um erro interno. Tente novamente mais tarde.")
            };

            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)status;
            await context.Response.WriteAsync(JsonSerializer.Serialize(new
            {
                codigo = (int)status,
                mensagem,
                timestamp = DateTime.UtcNow
            }));
        }
    }
}
