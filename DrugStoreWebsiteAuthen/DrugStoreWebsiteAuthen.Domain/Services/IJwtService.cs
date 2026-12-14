using System.Threading.Tasks;

namespace DrugStoreWebsiteAuthen.Domain
{
    public interface IJwtService
    {
        Task<string> GenerateJwtToken(string userName);
        Task <string> GenerateRefreshToken();
    }
}
