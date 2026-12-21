namespace ASTRA.Core.Board
{
    public readonly struct GridPosition
    {
        public int X { get; }
        public int Y { get; }

        public GridPosition(int x, int y)
        {
            X = x;
            Y = y;
        }

        public int ManhattanDistanceTo(GridPosition other)
        {
            return System.Math.Abs(X - other.X) + System.Math.Abs(Y - other.Y);
        }

        public override string ToString() => $"({X}, {Y})";
    }
}
