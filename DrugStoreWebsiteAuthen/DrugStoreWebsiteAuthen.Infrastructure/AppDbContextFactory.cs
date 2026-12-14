using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace DrugStoreWebsiteAuthen.Infrastructure
{
    public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
    {
        public AppDbContext CreateDbContext(string[] args)
        {
            var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
            optionsBuilder.UseSqlite("Data Source=../DrugStoreWebsiteAuthen.Infrastructure/app.db"); // SQLite connection string

            return new AppDbContext(optionsBuilder.Options);
        }
    }
}
