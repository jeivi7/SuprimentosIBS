using DBOIBS.Database;
using DBOIBS.Interfaces;
using DBOIBS.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// 1. Registrar serviços no container antes do build

// Controllers para API REST
builder.Services.AddControllers();

// Documentação OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApi(); // ou AddSwaggerGen() se for a versão tradicional

// Configuração do DbContext com SQL Server
builder.Services.AddDbContext<DatabaseF>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Injeção de dependência do serviço fornecedor
builder.Services.AddScoped<IFornecedores, Sfornecedores>();

// Configurar política de CORS antes do Build
builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", policy =>
    {
        policy.WithOrigins("http://localhost:5173") // Seu frontend
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// 2. Build do app (criação do pipeline)
var app = builder.Build();

// 3. Usar middleware na ordem correta

// CORS tem que estar antes de qualquer middleware que use requisições
app.UseCors("CorsPolicy");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

// Swagger/OpenAPI só no ambiente de desenvolvimento
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", "Minha API v1");
    });
}

app.Run();