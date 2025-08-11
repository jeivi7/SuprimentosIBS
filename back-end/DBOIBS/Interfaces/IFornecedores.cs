using DBOIBS.Dtos;
using DBOIBS.Models;

namespace DBOIBS.Interfaces
{
    public interface IFornecedores
    {
       
            public Task<Dados<string>> GetForne();
            public Task<Dados<FornecedorModel>> GetForneById(string CNPJ);
            public Task<Dados<FornecedorModel>> CreateForne(FornecedorDto fornecedor);
            public Task<Dados<FornecedorModel>> UpdateForne(string CNPJ, FornecedorDto fornecedor);
            public Task<Dados<FornecedorModel>> DeleteForne(string CNPJ);
            public Task<Dados<List<FornecedorModel>>> GetForneByFamilyEstado(string family, string estado);
            public Task<Dados<byte[]>> ExportFornecedoresToExcel();
            public Task<Dados<FornecedorStarDto>> UpdateStar(string CNPJ, int star);


    }
}
