namespace DBOIBS.Models
{
    public class FornecedorModel
    {
        public int ID { get; set; }
        public string nameFornecedor { get; set; } = "";

        public string CNPJ { get; set; } = "";

        public string telefone { get; set; } = "";
        public string estado { get; set; } = "";
        public string cidade { get; set; } = "";

        public string family { get; set; } = "";

        public string comment { get; set; } = "";

        public int star { get; set; } = 0; 

        

    }
}
