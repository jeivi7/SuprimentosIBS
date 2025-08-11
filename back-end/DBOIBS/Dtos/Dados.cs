namespace DBOIBS.Dtos
{
    public class Dados <T>
    {
        public T? Date { get; set; }
        public string message { get; set; } = "";
        public bool status { get; set; }
    }
}
