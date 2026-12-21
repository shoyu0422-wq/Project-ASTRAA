namespace ASTRA.Gameplay.Turn
{
    public readonly struct TurnActionBudget
    {
        public bool HasMoved { get; }
        public bool HasActed { get; }

        public TurnActionBudget(bool hasMoved, bool hasActed)
        {
            HasMoved = hasMoved;
            HasActed = hasActed;
        }

        public bool CanMove => !HasMoved && !HasActed;
        public bool CanAct => !HasActed;

        public TurnActionBudget SpendMove()
        {
            if (!CanMove) throw new System.InvalidOperationException("Movement is not available.");
            return new TurnActionBudget(true, HasActed);
        }

        public TurnActionBudget SpendAction()
        {
            if (!CanAct) throw new System.InvalidOperationException("Action is not available.");
            return new TurnActionBudget(HasMoved, true);
        }

        public TurnActionBudget ResetForNewTurn() => new TurnActionBudget(false, false);
    }
}
