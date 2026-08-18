using Microsoft.EntityFrameworkCore;
using Servico.Estoque.Api.Data;
using Servico.Estoque.Api.Models;
using Servico.Estoque.Api.Repositories;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<EstoqueDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("Default")
        ?? "Data Source=estoque.db"));

builder.Services.AddScoped<IProdutoRepository, ProdutoRepository>();

builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<EstoqueDbContext>();
    db.Database.EnsureCreated();

    if (!db.Produtos.Any())
    {
        db.Produtos.AddRange(
            new Produto { Codigo = "ELE-001", Descricao = "Notebook 15\" i5 8GB", Saldo = 25 },
            new Produto { Codigo = "ELE-002", Descricao = "Mouse sem fio", Saldo = 120 },
            new Produto { Codigo = "ELE-003", Descricao = "Teclado mecânico ABNT2", Saldo = 60 },
            new Produto { Codigo = "ELE-004", Descricao = "Monitor 24\" Full HD", Saldo = 40 },
            new Produto { Codigo = "ELE-005", Descricao = "Fone de ouvido Bluetooth", Saldo = 200 },
            new Produto { Codigo = "ELE-006", Descricao = "Webcam Full HD", Saldo = 75 },
            new Produto { Codigo = "ELE-007", Descricao = "Carregador USB-C 65W", Saldo = 150 },
            new Produto { Codigo = "ELE-008", Descricao = "SSD NVMe 1TB", Saldo = 90 },
            new Produto { Codigo = "ELE-009", Descricao = "Smartphone 128GB", Saldo = 35 },
            new Produto { Codigo = "ELE-010", Descricao = "Caixa de som Bluetooth", Saldo = 80 }
        );
        db.SaveChanges();
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.UseAuthorization();
app.MapControllers();
app.Run();