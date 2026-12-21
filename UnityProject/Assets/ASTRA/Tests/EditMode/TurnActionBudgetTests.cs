using NUnit.Framework;
using ASTRA.Gameplay.Turn;

namespace ASTRA.Tests
{
    public sealed class TurnActionBudgetTests
    {
        [Test]
        public void NewTurn_AllowsMoveAndAction()
        {
            var budget = new TurnActionBudget(false, false);
            Assert.That(budget.CanMove, Is.True);
            Assert.That(budget.CanAct, Is.True);
        }

        [Test]
        public void SpendingAction_PreventsFurtherMovement()
        {
            var budget = new TurnActionBudget(false, false).SpendAction();
            Assert.That(budget.CanMove, Is.False);
            Assert.That(budget.CanAct, Is.False);
        }

        [Test]
        public void SpendingMove_StillAllowsOneAction()
        {
            var budget = new TurnActionBudget(false, false).SpendMove();
            Assert.That(budget.CanMove, Is.False);
            Assert.That(budget.CanAct, Is.True);
        }

        [Test]
        public void ResetForNewTurn_RestoresBudget()
        {
            var budget = new TurnActionBudget(false, false).SpendMove().SpendAction().ResetForNewTurn();
            Assert.That(budget.CanMove, Is.True);
            Assert.That(budget.CanAct, Is.True);
        }
    }
}
