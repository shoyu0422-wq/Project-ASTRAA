namespace ASTRA.Core.Domain
{
    public enum CombatantLifeState
    {
        Active = 0,
        Downed = 1,
        Removed = 2
    }

    public readonly struct CombatantState
    {
        public UnitId Id { get; }
        public int HitPoints { get; }
        public int MaxHitPoints { get; }
        public CombatantLifeState LifeState { get; }

        public CombatantState(UnitId id, int hitPoints, int maxHitPoints, CombatantLifeState lifeState)
        {
            if (!id.IsValid) throw new System.ArgumentException("A valid unit id is required.", nameof(id));
            if (maxHitPoints <= 0) throw new System.ArgumentOutOfRangeException(nameof(maxHitPoints));
            if (hitPoints < 0 || hitPoints > maxHitPoints) throw new System.ArgumentOutOfRangeException(nameof(hitPoints));

            Id = id;
            HitPoints = hitPoints;
            MaxHitPoints = maxHitPoints;
            LifeState = lifeState;
        }
    }
}
