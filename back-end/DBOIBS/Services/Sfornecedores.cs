using System.Globalization;
using System.Text.RegularExpressions;
using System.Text;
using DBOIBS.Database;
using DBOIBS.Dtos;
using DBOIBS.Interfaces;
using DBOIBS.Models;
using Microsoft.EntityFrameworkCore;
using OfficeOpenXml;
using OfficeOpenXml.Style;
using System.ComponentModel;
using ClosedXML.Excel;

namespace DBOIBS.Services
{
    public class Sfornecedores : IFornecedores
    {
        private readonly DatabaseF _context;

        public Sfornecedores(DatabaseF context)
        {
            _context = context;
        }

        public static string NormalizeText(string text)
        {
            if (string.IsNullOrEmpty(text))
                return text;

            // 1. Transformar em minusculo
            text = text.ToLowerInvariant();

            // 2. Normalizar para decompor acentos (ex: á vira a + ´)
            var normalizedString = text.Normalize(NormalizationForm.FormD);

            // 3. Remover caracteres não ASCII (acentos)
            var stringBuilder = new StringBuilder();
            foreach (var c in normalizedString)
            {
                var unicodeCategory = CharUnicodeInfo.GetUnicodeCategory(c);
                if (unicodeCategory != System.Globalization.UnicodeCategory.NonSpacingMark)
                {
                    stringBuilder.Append(c);
                }
            }
            string cleanString = stringBuilder.ToString().Normalize(NormalizationForm.FormC);

            // 4. Opcional: remover caracteres especiais (tudo que não for letra, número, espaço ou hífen)
            cleanString = Regex.Replace(cleanString, @"[^a-z0-9\s-]", "");

            // 5. Opcional: remover espaços múltiplos por um só espaço
            cleanString = Regex.Replace(cleanString, @"\s+", " ").Trim();

            return cleanString;
        }
        public async Task<Dados<string>> GetForne()
        {
            var resposta = new Dados<string>();

            try
            {
                var fornecedores = await _context.FornecedoresDB.ToListAsync();

                if (!fornecedores.Any())
                {
                    resposta.status = false;
                    resposta.message = "⚠️ Nenhum fornecedor encontrado.";
                    return resposta;
                }

                var sb = new StringBuilder();
                int contador = 1;

                foreach (var fornecedor in fornecedores)
                {
                    sb.AppendLine($"🏢 *Fornecedor {contador}*");
                    sb.AppendLine($"*{fornecedor.nameFornecedor}*");
                    sb.AppendLine($"📄 CNPJ: `{fornecedor.CNPJ}`");
                    sb.AppendLine($"📞 Telefone: {fornecedor.telefone}");
                    sb.AppendLine($"📍 Localização: {fornecedor.cidade} - {fornecedor.estado}");
                    sb.AppendLine($"🏷️ Família: {fornecedor.family}");
                    sb.AppendLine($"💬 Comentário: {fornecedor.comment}");
                    sb.AppendLine($"⭐ Avaliação: {GetStars(fornecedor.star)}");
                    sb.AppendLine(); // Linha em branco
                    contador++;
                }

                resposta.status = true;
                resposta.Date = sb.ToString();
                resposta.message = "✅ Lista de fornecedores carregada com sucesso!";
                return resposta;
            }
            catch (Exception ex)
            {
                resposta.status = false;
                resposta.message = $"❌ Erro: {ex.Message}";
                return resposta;
            }
        }

        public async Task<Dados<FornecedorModel>> GetForneById(string CNPJ)
        {
            Dados<FornecedorModel> resposta = new Dados<FornecedorModel>();

            try
            {
               
                string cnpjFormatado = FormatCNPJ(CNPJ);
                if (cnpjFormatado == null)
                {
                    resposta.status = false;
                    resposta.message = "⚠️ CNPJ inválido. Certifique-se de enviar 14 dígitos.";
                    return resposta;
                }

                var fornecedor = await _context.FornecedoresDB.FirstOrDefaultAsync(f => f.CNPJ == cnpjFormatado);

                if (fornecedor == null)
                {
                    resposta.message = "⚠️ Fornecedor not found.";
                    resposta.status = false;
                    return resposta;
                }

                // Monta mensagem bonita
                resposta.message =
                    $"🏢 *{fornecedor.nameFornecedor}*\n" +
                    $"📄 CNPJ: `{fornecedor.CNPJ}`\n" +
                    $"📞 Telefone: {fornecedor.telefone}\n" +
                    $"📍 Localização: {fornecedor.estado} - {fornecedor.cidade}\n" +
                    $"🏷️ Família: {fornecedor.family}\n" +
                    $"💬 Comentário: {fornecedor.comment}\n" +
                    $"⭐ Avaliação: {GetStars(fornecedor.star)}\n";

                resposta.Date = fornecedor;
                resposta.status = true;

                return resposta;
            }
            catch (Exception ex)
            {
                resposta.status = false;
                resposta.message = $"❌ Erro: {ex.Message}";
                return resposta;
            }
        }

        // Função auxiliar para gerar estrelas
        private string GetStars(int quantidade)
        {
            if (quantidade < 0) quantidade = 0;
            if (quantidade > 5) quantidade = 5;

            return new string('⭐', quantidade) + new string('✩', 5 - quantidade);
        }

        private string FormatCNPJ(string cnpj)
        {
            if (string.IsNullOrWhiteSpace(cnpj))
                return null;

            // Remove tudo que não for número
            string apenasNumeros = System.Text.RegularExpressions.Regex.Replace(cnpj, @"\D", "");

            // Valida se tem 14 dígitos
            if (apenasNumeros.Length != 14)
                return null;

            // Formata para 00.000.000/0000-00
            return Convert.ToUInt64(apenasNumeros).ToString(@"00\.000\.000\/0000\-00");
        }


        public async Task<Dados<FornecedorModel>> CreateForne(FornecedorDto fornecedor)
        {
            var resposta = new Dados<FornecedorModel>();

            try
            {
                
                string cnpjFormatado = FormatCNPJ(fornecedor.CNPJ);
                if (cnpjFormatado == null)
                {
                    resposta.status = false;
                    resposta.message = "⚠️ CNPJ inválido. Certifique-se de enviar 14 dígitos.";
                    return resposta;
                }

                var fornecedorExistente = await _context.FornecedoresDB.FirstOrDefaultAsync(f => f.CNPJ == cnpjFormatado);
                if (fornecedorExistente != null)
                {
                    resposta.status = false;
                    resposta.message = "⚠️ Fornecedor já existe.";
                    return resposta;
                }

                var novoFornecedor = new FornecedorModel
                {
                    nameFornecedor = fornecedor.nameFornecedor,
                    CNPJ = cnpjFormatado,
                    telefone = fornecedor.telefone,
                    estado =   fornecedor.estado,
                    cidade = NormalizeText(fornecedor.cidade),
                    family =   fornecedor.family,
                    comment = fornecedor.comment,
                    star = 0
                };

                _context.FornecedoresDB.Add(novoFornecedor);
                await _context.SaveChangesAsync();

                resposta.Date = novoFornecedor;
                resposta.status = true;
                resposta.message = $"✅ Fornecedor '{novoFornecedor.nameFornecedor}' criado com sucesso!";
                return resposta;
            }
            catch (Exception ex)
            {
                resposta.status = false;
                resposta.message = $"❌ Erro ao criar fornecedor: {ex.Message}";
                return resposta;
            }
        }

        public async Task<Dados<FornecedorModel>> UpdateForne(string CNPJ, FornecedorDto fornecedorDto)
        {
            var resposta = new Dados<FornecedorModel>();

            try
            {
                string cnpjFormatado = FormatCNPJ(CNPJ);
                if (cnpjFormatado == null)
                {
                    resposta.status = false;
                    resposta.message = "⚠️ CNPJ inválido. Certifique-se de enviar 14 dígitos.";
                    return resposta;
                }

                var fornecedorExistente = await _context.FornecedoresDB.FirstOrDefaultAsync(f => f.CNPJ == cnpjFormatado);
                if (fornecedorExistente == null)
                {
                    resposta.status = false;
                    resposta.message = "⚠️ Fornecedor não encontrado.";
                    return resposta;
                }

                if (!string.IsNullOrWhiteSpace(fornecedorDto.nameFornecedor))
                    fornecedorExistente.nameFornecedor = fornecedorDto.nameFornecedor;

                if (!string.IsNullOrWhiteSpace(fornecedorDto.telefone))
                    fornecedorExistente.telefone = fornecedorDto.telefone;

                if (!string.IsNullOrWhiteSpace(fornecedorDto.estado))
                    fornecedorExistente.estado = fornecedorDto.estado;

                if (!string.IsNullOrWhiteSpace(fornecedorDto.cidade))
                    fornecedorExistente.cidade = NormalizeText(fornecedorDto.cidade);

                if (!string.IsNullOrWhiteSpace(fornecedorDto.family))
                    fornecedorExistente.family = fornecedorDto.family;

                if (!string.IsNullOrWhiteSpace(fornecedorDto.comment))
                    fornecedorExistente.comment = fornecedorDto.comment;

                if (fornecedorDto.star >0 && fornecedorDto.star <6)
                    fornecedorExistente.star = fornecedorDto.star;

                _context.FornecedoresDB.Update(fornecedorExistente);
                await _context.SaveChangesAsync();

                resposta.Date = fornecedorExistente;
                resposta.status = true;
                resposta.message = $"✅ Fornecedor '{fornecedorExistente.nameFornecedor}' atualizado com sucesso.";
                return resposta;
            }
            catch (Exception ex)
            {
                resposta.status = false;
                resposta.message = $"❌ Erro ao atualizar fornecedor: {ex.Message}";
                return resposta;
            }
        }

        public async Task<Dados<FornecedorModel>> DeleteForne(string CNPJ)
        {
            Dados<FornecedorModel> resposta = new Dados<FornecedorModel>();
            try
            {
               

                var fornecedor = await _context.FornecedoresDB.FirstOrDefaultAsync(f => f.CNPJ == CNPJ);
                if (fornecedor == null)
                {
                    resposta.status = false;
                    resposta.message = "⚠️ Fornecedor não encontrado.";
                    return resposta;
                }

                _context.FornecedoresDB.Remove(fornecedor);
                await _context.SaveChangesAsync();

                resposta.Date = fornecedor;
                resposta.status = true;
                resposta.message = "Fornecedor deleted successfully.";
                return resposta;

            }
            catch (Exception ex)
            {
                resposta.status = false;
                resposta.message = ex.Message;
                return resposta;
            }

        }

        public async Task<Dados<List<FornecedorModel>>> GetForneByFamilyEstado(string family, string estado)
        {
            var resposta = new Dados<List<FornecedorModel>>();

            try
            {
                if (string.IsNullOrWhiteSpace(family) || string.IsNullOrWhiteSpace(estado))
                {
                    resposta.status = false;
                    resposta.message = "⚠️ Família e estado devem ser informados.";
                    return resposta;
                }

                var fornecedores = await _context.FornecedoresDB.AsNoTracking().ToListAsync();

                var filtered = fornecedores.Where(f =>
                    f.family == family&&
                    f.estado == estado)
                    .ToList();

                if (!filtered.Any())
                {
                    resposta.status = false;
                    resposta.message = "Nenhum fornecedor encontrado para os filtros informados.";
                    return resposta;
                }

                var sb = new StringBuilder();
                int contador = 1;
                foreach (var fornecedor in filtered)
                {
                    sb.AppendLine($"🏢 Fornecedor {contador}");
                    sb.AppendLine($"*{fornecedor.nameFornecedor}*");
                    sb.AppendLine($"📄 CNPJ: `{fornecedor.CNPJ}`");
                    sb.AppendLine($"📞 Telefone: {fornecedor.telefone}");
                    sb.AppendLine($"📍 Localização: {fornecedor.cidade} - {fornecedor.estado}");
                    sb.AppendLine($"🏷️ Família: {fornecedor.family}");
                    sb.AppendLine($"💬 Comentário: {fornecedor.comment}");
                    sb.AppendLine($"⭐ Avaliação: {GetStars(fornecedor.star)}");
                    sb.AppendLine();
                    contador++;
                }

                resposta.Date = filtered;
                resposta.status = true;
                resposta.message = sb.ToString();

                return resposta;
            }
            catch (Exception ex)
            {
                resposta.status = false;
                resposta.message = $"❌ Erro: {ex.Message}";
                return resposta;
            }
        }

        public async Task<Dados<byte[]>>ExportFornecedoresToExcel()
        {
            var resposta = new Dados<byte[]>();

            try
            {
                var fornecedores = await _context.FornecedoresDB.ToListAsync();

                if (!fornecedores.Any())
                {
                    resposta.message = "⚠️ Nenhum fornecedor encontrado para exportar.";
                    resposta.status = false;
                    return resposta;
                }

                using (var workbook = new XLWorkbook())
                {
                    var worksheet = workbook.Worksheets.Add("Fornecedores");

                    // Cabeçalho
                    worksheet.Cell(1, 1).Value = "Id";
                    worksheet.Cell(1, 2).Value = "Nome";
                    worksheet.Cell(1, 3).Value = "CNPJ";
                    worksheet.Cell(1, 4).Value = "Familia";
                    worksheet.Cell(1, 5).Value = "Telefone";
                    worksheet.Cell(1, 6).Value = "Estado";
                    worksheet.Cell(1, 7).Value = "Cidade";
                    worksheet.Cell(1, 8).Value = "Comentarios";

                    int row = 2;
                    foreach (var f in fornecedores)
                    {
                        worksheet.Cell(row, 1).Value = f.ID;
                        worksheet.Cell(row, 2).Value = f.nameFornecedor;
                        worksheet.Cell(row, 3).Value = f.CNPJ;
                        worksheet.Cell(row, 4).Value = f.family;
                        worksheet.Cell(row, 5).Value = f.telefone;
                        worksheet.Cell(row, 6).Value = f.estado;
                        worksheet.Cell(row, 7).Value = f.cidade;
                        worksheet.Cell(row, 8).Value = f.comment;
                        row++;
                    }

                    using (var ms = new MemoryStream())
                    {
                        workbook.SaveAs(ms);
                        resposta.Date = ms.ToArray();
                    }
                }

                resposta.status = true;
                resposta.message = "Exportação para Excel realizada com sucesso (ClosedXML).";
                return resposta;
            }
            catch (Exception ex)
            {
                resposta.status = false;
                resposta.message = "Erro na exportação: " + ex.Message;
                return resposta;
            }
        }

        public async Task<Dados<FornecedorStarDto>> UpdateStar(string CNPJ, int star)
        {
            Dados<FornecedorStarDto> resposta = new Dados<FornecedorStarDto>();

            var cnpjformatado = FormatCNPJ(CNPJ);

            var fornecedor = await _context.FornecedoresDB.FirstOrDefaultAsync(c => c.CNPJ == cnpjformatado);

            if (star < 0 || star > 5)
            {
                resposta.message = "A estrela deve estar entre 0 e 5.";
                resposta.status = false;
                return resposta;
            }

            if (fornecedor == null)
            {
                resposta.message = "Fornecedor não encontrado.";
                resposta.status = false;
                return resposta;
            }

            // Atualiza a estrela
            fornecedor.star = star;

            _context.FornecedoresDB.Update(fornecedor);
            await _context.SaveChangesAsync();

            var newFornecedor = new FornecedorStarDto
            {
                ID = fornecedor.ID,
                CNPJ = fornecedor.CNPJ,
                Star = fornecedor.star  // importante copiar a estrela atualizada
            };

            resposta.Date = newFornecedor;
            resposta.status = true;
            resposta.message = "Avaliação atualizada com sucesso.";
            return resposta;
        }


    }
}
