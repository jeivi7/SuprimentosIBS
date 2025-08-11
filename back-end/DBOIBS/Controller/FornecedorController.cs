using DBOIBS.Dtos;
using DBOIBS.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace DBOIBS.Controller
{
    [Route("api/[controller]")]
    [ApiController]
    public class FornecedorController : ControllerBase
    {

        private readonly IFornecedores _interface;

        public FornecedorController(IFornecedores interface_)
        {
            _interface = interface_;

        }

        [HttpGet("export-excel")]
        public async Task<IActionResult> ExportToExcel()
        {
            try
            {
                var resultado = await _interface.ExportFornecedoresToExcel();

                if (!resultado.status)
                {
                    return BadRequest(new { message = resultado.message });
                }

                var fileName = $"Fornecedores_{DateTime.Now:yyyyMMdd_HHmmss}.xlsx";

                return File(resultado.Date,
                           "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                           fileName);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Erro interno: {ex.Message}" });
            }
        }

        [HttpGet("get-fornecedores")]
        public async Task<IActionResult> GetFornecedores()
        {
            var resultado = await _interface.GetForne();
            return Ok(resultado);
        }

        [HttpGet("get-fornecedores-by-family-estado")]
        public async Task<IActionResult> GetFornecedoresByFamilyEstado([FromQuery(Name = "familia")] string familia, [FromQuery(Name = "estado")] string estado)
        {
            var resultado = await _interface.GetForneByFamilyEstado(familia, estado);
            return Ok(resultado);
        }


        [HttpGet("get-fornecedores-by-id")]
        public async Task<IActionResult> GetFornecedoresById(string CNPJ)
        {
            var resultado = await _interface.GetForneById(CNPJ);
            return Ok(resultado);
        }

        [HttpPost("create-fornecedor")]
        public async Task<IActionResult> CreateFornecedor(FornecedorDto fornecedor)
        {
            var resultado = await _interface.CreateForne(fornecedor);
            return Ok(resultado);
        }


        [HttpPut("update-fornecedor")]
        public async Task<IActionResult> UpdateFornecedor(string CNPJ, FornecedorDto fornecedor)
        {
            var resultado = await _interface.UpdateForne(CNPJ, fornecedor);
            return Ok(resultado);
        }

        [HttpDelete("delete-fornecedor")]
        public async Task<IActionResult> DeleteFornecedor(string CNPJ)
        {
            var resultado = await _interface.DeleteForne(CNPJ);
            return Ok(resultado);
        }

        [HttpPatch("update-star")]

        public async Task<IActionResult> UpdateStar(string CNPJ, int star)
        {
            var resultado = await _interface.UpdateStar(CNPJ, star);
            return Ok(resultado);
        }
        

    }
}
