namespace ASTRA.Core.Domain
{
    public readonly struct UnitId
    {
        public string Value { get; }

        public UnitId(string value)
        {
            Value = value ?? string.Empty;
        }

        public bool IsValid => !string.IsNullOrWhiteSpace(Value);

        public override string ToString() => Value;
    }
}
