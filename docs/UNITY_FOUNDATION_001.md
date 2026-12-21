# ASTRA Unity Foundation 001

## Purpose

This is the first Unity-oriented source foundation. It is deliberately small: establish assembly boundaries and prove that core turn rules can be represented and tested without depending on scene objects or rendering.

## Directory layout

```text
UnityProject/
  Packages/
    manifest.json
  Assets/
    ASTRA/
      Core/
        Domain/
      Gameplay/
        Turn/
      Presentation/
      Infrastructure/
      Tests/
        EditMode/
```

## Assembly dependency policy

- `ASTRA.Core`: engine-independent domain primitives. No project assembly references and no UnityEngine dependency.
- `ASTRA.Gameplay`: game rules and use cases. May depend on Core only.
- `ASTRA.Presentation`: scene, animation, camera, UI and visual adapters. May depend on Core and Gameplay.
- `ASTRA.Infrastructure`: persistence and platform adapters. May depend on Core and Gameplay.
- `ASTRA.EditModeTests`: tests for Core and Gameplay.

Core and Gameplay assemblies set `noEngineReferences` to true. Presentation is the only initial assembly allowed to reference Unity engine APIs. Infrastructure remains engine-independent until a concrete Unity/platform adapter requires otherwise.

## First domain slice

- `UnitId` provides a stable identifier value object.
- `CombatantState` validates identity and hit-point bounds at construction.
- `TurnActionBudget` models the current prototype rule: one move and one action per unit per turn, with action-first preventing movement afterward.

The action budget is immutable. A caller receives a new value after spending an action, so state mutation remains explicit and testable.

## Validation

Run the repository-level static check:

```bash
python tools/validate_architecture.py
```

The Unity EditMode test assembly contains focused tests for the action-budget rules. These tests require opening the project in a compatible Unity Editor with Unity Test Framework installed. A successful static check is not evidence that Unity compilation or EditMode tests have run.

## Not yet implemented

- Unity scene and input setup.
- Grid map, pathfinding, terrain costs and height rules.
- Combat resolution, morale and AI.
- Animation controller, VFX and camera presentation.
- Save/load and content authoring pipeline.
- Unity Editor version pinning and platform build profiles.

These remain separate slices and must not be represented as completed by this foundation.
