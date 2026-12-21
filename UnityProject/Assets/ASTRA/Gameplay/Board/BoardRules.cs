using ASTRA.Core.Board;

namespace ASTRA.Gameplay.Board
{
    public static class BoardRules
    {
        public static bool IsValidPosition(BoardSize size, GridPosition position)
        {
            return size.Contains(position);
        }

        public static bool IsWithinMovementRange(
            BoardSize size,
            GridPosition origin,
            GridPosition destination,
            int movementRange)
        {
            if (movementRange < 0) return false;
            if (!size.Contains(origin) || !size.Contains(destination)) return false;
            return origin.ManhattanDistanceTo(destination) <= movementRange;
        }
    }
}
