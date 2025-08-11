using DBOIBS.Models;
using Microsoft.EntityFrameworkCore;

namespace DBOIBS.Database
{
    public class DatabaseF : DbContext
    {
        public DatabaseF(DbContextOptions<DatabaseF> options) : base(options)
        {
        }

        public DbSet<FornecedorModel> FornecedoresDB { get; set; }
        public DbSet<UsersModel> UsuariosDB { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Configuração da tabela Fornecedores
            modelBuilder.Entity<FornecedorModel>(entity =>
            {
                entity.ToTable("Fornecedores");
                entity.HasKey(f => f.ID);
                entity.Property(f => f.ID).ValueGeneratedOnAdd();
                // Adicione outras configurações de propriedades aqui
            });

            // Configuração da tabela Usuários
            modelBuilder.Entity<UsersModel>(entity =>
            {
                entity.ToTable("Usuarios");
                entity.HasKey(u => u.ID);
                entity.Property(u => u.ID).ValueGeneratedOnAdd();
                // Adicione outras configurações de propriedades aqui
            });
        }
    }
}