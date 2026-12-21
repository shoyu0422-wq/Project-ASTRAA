using NUnit.Framework;
using ASTRA.Core.Board;
using ASTRA.Gameplay.Board;

namespace ASTRA.Tests
{
    public sealed class BoardRulesTests
    {
        [Test]
        public void BoardSize_ContainsOnlyZeroBasedCoordinatesInsideBounds()
        {
            var size = new BoardSize(9, 7);
            Assert.That(size.Contains(new GridPosition(0, 0)), Is.True);
            Assert.That(size.Contains(new GridPosition(8, 6)), Is.True);
            Assert.That(size.Contains(new GridPosition(9, 6)), Is.False);
            Assert.That(size.Contains(new GridPosition(8, 7)), Is.False);
            Assert.That(size.Contains(new GridPosition(-1, 0)), Is.False);
        }

        [Test]
        public void MovementRange_UsesManhattanDistance()
        {
            var size = new BoardSize(9, 7);
            Assert.That(
                BoardRules.IsWithinMovementRange(size, new GridPosition(1, 1), new GridPosition(3, 2), 3),
                Is.True);
            Assert.That(
                BoardRules.IsWithinMovementRange(size, new GridPosition(1, 1), new GridPosition(3, 2), 2),
                Is.False);
        }

        [Test]
        public void MovementRange_RejectsOutOfBoundsPositionsAndNegativeRange()
        {
            var size = new BoardSize(9, 7);
            Assert.That(
                BoardRules.IsWithinMovementRange(size, new GridPosition(-1, 0), new GridPosition(1, 1), 3),
                Is.False);
            Assert.That(
                BoardRules.IsWithinMovementRange(size, new GridPosition(1, 1), new GridPosition(2, 1), -1),
                Is.False);
        }

        [Test]
        public void BoardSize_RejectsNonPositiveDimensions()
        {
            Assert.Throws<System.ArgumentOutOfRangeException>(() => new BoardSize(0, 7));
            Assert.Throws<System.ArgumentOutOfRangeException>(() => new BoardSize(9, -1));
        }
    }
}
