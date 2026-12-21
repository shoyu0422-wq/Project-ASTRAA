namespace ASTRA.Core.Board
{
    public readonly struct BoardSize
    {
        public int Width { get; }
        public int Height { get; }

        public BoardSize(int width, int height)
        {
            if (width <= 0) throw new System.ArgumentOutOfRangeException(nameof(width));
            if (height <= 0) throw new System.ArgumentOutOfRangeException(nameof(height));
            Width = width;
            Height = height;
        }

        public bool Contains(GridPosition position)
        {
            return position.X >= 0 && position.Y >= 0
                && position.X < Width && position.Y < Height;
        }
    }
}
