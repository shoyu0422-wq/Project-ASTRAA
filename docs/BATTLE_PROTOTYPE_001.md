# ASTRA Battle Prototype 001

## Design pillars

1. **Terrain is tactical information.** Elevation is visible on the battlefield and gives an attacker +1 damage when attacking a lower tile.
2. **The hero leads a squad.** The player controls a commander and two mercenaries as separate units.
3. **Morale is a battlefield resource.** Losing a mercenary reduces squad morale. Future iterations will add cohesion, panic, rally, and rout behavior.
4. **Defeat is not always permanent.** A hero knocked out in an ordinary battle is recoverable after the encounter. Story-specific permanent loss is a later narrative feature.

## Prototype 001 scope

- 9 × 7 square-grid battlefield.
- Three allied units: hero, guard, scout.
- Three enemy units: two light fighters and one heavy fighter.
- Select, move, attack, wait, end turn, and restart.
- Enemy turn with simple approach-and-attack behavior.
- Health bars, battle log, turn indicator, and morale display.
- Elevation-based attack bonus.

## Known limitations

- This is a 2D browser systems prototype, not the final 3D presentation.
- Movement currently uses Manhattan distance and does not yet calculate terrain-specific path costs.
- Morale is displayed and decreases when an allied mercenary is defeated, but rout / rally decisions are not implemented yet.
- Unit classes, equipment, skills, progression, story events, save data, sound, and mobile touch refinements remain future work.

## Next milestones

### 002: tactical rules
- Add action economy so each unit can move and act once per turn.
- Add pathfinding, terrain movement costs, line-of-sight, and attack previews.
- Implement morale thresholds, panic, rally, and rout.
- Add victory / defeat summary and post-battle recovery.

### 003: presentation
- Replace placeholder glyphs with original character portraits and battlefield sprites.
- Add attack, hit, defeat, and turn-transition animations.
- Improve battlefield depth cues and camera framing.

### 004: vertical slice
- Add class data, skills, equipment, and a short scripted encounter.
- Add save / load and a campaign setup screen.
- Evaluate migration to a dedicated 3D engine after the core loop is proven.