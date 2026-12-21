# ASTRA Battle Prototype 002

## Implemented in this iteration

- Each allied unit can move at most once during the player phase.
- Each allied unit can attack at most once during the player phase.
- A unit cannot move after it has attacked.
- Wait consumes the selected unit's remaining action for the turn.
- Allied action flags reset at the beginning of the next player phase.
- When allied mercenary losses reduce morale to zero, surviving mercenaries rout and leave the battlefield. The hero's defeat remains the battle defeat condition.

## Still pending

- Validate the complete battle loop in a real browser.
- Replace Manhattan movement with obstacle-aware pathfinding and terrain costs.
- Add explicit move / attack action states and action markers on unit tokens.
- Add a morale recovery / rally mechanic and more nuanced rout thresholds.
- Improve enemy pathfinding and target selection.
- Add a battle result screen and post-battle hero recovery flow.