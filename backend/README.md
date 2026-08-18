# Korp_Teste_SeuNome

Sistema de emissão de Notas Fiscais — arquitetura de microsserviços (.NET 8) + Angular.

## Estrutura

```
Korp_Teste_SeuNome/
├── backend/
│   ├── NotasFiscais.sln
│   └── src/
│       ├── Servico.Estoque/Servico.Estoque.Api/       (produtos e saldo)
│       └── Servico.Faturamento/Servico.Faturamento.Api/ (notas fiscais)
└── frontend/                                            (Angular)
```

## Passo a passo — Backend

Pré-requisitos: .NET 8 SDK instalado (`dotnet --version`).

```bash
cd Korp_Teste_SeuNome/backend

# 1. Criar a solution e registrar os dois projetos
dotnet new sln -n NotasFiscais
dotnet sln add src/Servico.Estoque/Servico.Estoque.Api/Servico.Estoque.Api.csproj
dotnet sln add src/Servico.Faturamento/Servico.Faturamento.Api/Servico.Faturamento.Api.csproj

# 2. Restaurar pacotes (precisa de internet)
dotnet restore

# 3. Rodar cada serviço em um terminal separado
dotnet run --project src/Servico.Estoque/Servico.Estoque.Api      # http://localhost:5001/swagger
dotnet run --project src/Servico.Faturamento/Servico.Faturamento.Api  # http://localhost:5000/swagger
```

Os bancos SQLite (`estoque.db`, `faturamento.db`) são criados automaticamente
no primeiro `dotnet run` (via `EnsureCreated`). Para usar EF Migrations em vez
disso (recomendado se for evoluir o schema):

```bash
dotnet tool install --global dotnet-ef
cd src/Servico.Estoque/Servico.Estoque.Api
dotnet ef migrations add InitialCreate
dotnet ef database update
```

### Testar o cenário de falha (item obrigatório do teste)

1. Suba só o `Servico.Faturamento`.
2. Tente imprimir uma nota — a chamada ao Estoque falha, o Polly tenta
   3 retries e, se continuar falhando, abre o circuit breaker.
3. O `ExceptionMiddleware` devolve um JSON 502 com mensagem amigável e a
   nota **permanece Aberta** (sem inconsistência de dados).
4. Suba o `Servico.Estoque` de novo e repita a impressão — deve funcionar.

## Passo a passo — Frontend (Angular)

Pré-requisitos: Node.js 20+ e Angular CLI (`npm install -g @angular/cli`).

```bash
cd Korp_Teste_SeuNome/frontend

# Os arquivos de configuração já estão neste diretório (package.json,
# angular.json, tsconfig). Só falta instalar as dependências:
npm install

# Rodar em modo dev
ng serve -o   # http://localhost:4200
```

Os endpoints das APIs ficam em `src/environments/environment.ts` — ajuste
se mudar as portas do backend.

## Entrega

```bash
git init
git remote add origin https://github.com/SEU_USUARIO/Korp_Teste_SeuNome.git
git add .
git commit -m "Sistema de emissão de Notas Fiscais - teste técnico Korp"
git push -u origin main
```
