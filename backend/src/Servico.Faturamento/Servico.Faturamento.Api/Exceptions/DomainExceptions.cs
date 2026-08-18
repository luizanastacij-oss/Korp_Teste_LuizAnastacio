namespace Servico.Faturamento.Api.Exceptions;

public class NotaJaFechadaException : Exception
{
    public NotaJaFechadaException(int numero)
        : base($"A nota fiscal {numero} já está Fechada e não pode ser impressa novamente.") { }
}

public class EstoqueIndisponivelException : Exception
{
    public EstoqueIndisponivelException(string detalhe)
        : base($"Não foi possível confirmar o débito de estoque: {detalhe}") { }
}
