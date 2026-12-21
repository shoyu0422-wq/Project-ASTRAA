# Project ASTRA Engineering Foundation

**Document:** ENGINEERING_ARCHITECTURE_001  
**Version:** 1.0  
**Status:** Baseline proposal for Phase 0  
**Target runtime:** Unity + C# for the production 3D game  
**Architecture style:** Modular monolith with explicit module boundaries

## 1. Engineering objective

The primary engineering objective is long-term change safety. A feature must be independently understandable, testable, replaceable, and extensible. Fixing one subsystem must not silently change unrelated gameplay.

The project optimizes for:
- Clear ownership of rules and data.
- Explicit dependencies and stable public contracts.
- Automated tests at module and integration boundaries.
- Reproducible bug reports and regression tests.
- Versioned content and save data.
- Small, reviewable commits with traceable intent.

## 2. Repository baseline audit

At the time of this document, the repository contains a small browser prototype:
- `index.html`
- `style.css`
- `game.js`
- `README.md`
- `docs/BATTLE_PROTOTYPE_001.md`
- `docs/BATTLE_PROTOTYPE_002.md`

The current prototype is useful as a gameplay rules sketch, but it is not a production architecture and must not be treated as the foundation that all future systems must preserve.

Observed limitations in the current prototype:
- Gameplay state, rules, rendering, UI updates, and event handling are combined in one JavaScript closure.
- Unit definitions and terrain data are hard-coded in the same file as battle logic.
- Movement uses Manhattan distance; there is no path-cost or obstacle-aware pathfinding.
- The morale implementation is a simplified counter with a zero threshold, not a complete morale model.
- Enemy AI, action handling, and battle resolution are tightly coupled.
- The enemy turn uses a timer callback, so turn lifecycle and asynchronous execution are not isolated.
- There is no automated test suite, save schema, data validation, or continuous integration workflow.
- The prototype has not yet been verified through a reproducible automated browser test.

These are known limitations, not a reason to patch the prototype into a production game. Preserve it as a reference and disposable rules sandbox while the production architecture is established.

## 3. Architecture layers

### 3.1 Core
Owns cross-game primitives and lifecycle contracts:
- Game/session state and lifecycle.
- Turn and phase abstractions.
- Typed identifiers and shared value types.
- Event contracts and dispatch policy.
- Random number service with deterministic seeds.
- Logging and diagnostics interfaces.
- Save/load contracts and schema versioning.
- Configuration and validation infrastructure.

Core must not depend on concrete gameplay modules, scenes, UI, or art assets.

### 3.2 Gameplay
Owns rules and authoritative game state. Initial bounded modules:
- Battle
- Units
- Heroes
- Mercenaries
- Classes
- Skills
- Equipment
- Terrain
- Morale
- Relationships
- Army
- World
- Economy
- Quests
- Story

Each module owns its internal state and exposes only intentional public contracts. Other modules must not reach into its private implementation.

### 3.3 Presentation
Owns player-facing interaction and feedback:
- Battle and world scenes.
- UI and input mapping.
- Camera and animation orchestration.
- VFX, SFX, dialogue presentation.
- Visual previews and feedback.

Presentation may request actions and display authoritative results. It must not independently calculate damage, movement legality, morale, death, rewards, or story outcomes.

### 3.4 Infrastructure
Owns technical adapters:
- Save storage.
- Asset loading.
- Audio and platform adapters.
- Diagnostics output.
- Configuration providers.
- External service integrations, if later required.

Infrastructure implements interfaces defined by Core or the owning module. Gameplay rules must not depend on a specific storage or presentation implementation.

## 4. Dependency rules

Allowed direction:
- Presentation -> Gameplay public contracts / application-facing commands.
- Gameplay modules -> Core contracts.
- Gameplay module -> another Gameplay module only through an explicitly declared public contract or event.
- Infrastructure -> interfaces/contracts it implements.

Forbidden:
- Core -> Gameplay or Presentation.
- Gameplay -> scene objects, UI widgets, animation controllers, or concrete storage APIs.
- Direct writes to another module's private state.
- Circular module dependencies.
- Global mutable singleton state as a shortcut for cross-module communication.

Before introducing a dependency, document its owner, purpose, direction, and test strategy.

## 5. Command, event, and state ownership

Use commands for requests that may be rejected:
- MoveUnit
- AttackTarget
- UseSkill
- EndTurn
- RecruitMercenary

Use domain events for facts that have already occurred:
- UnitMoved
- AttackResolved
- UnitDefeated
- HeroDefeated
- MercenaryLost
- MoraleChanged
- UnitRouted
- BattleEnded

A command handler validates and performs the operation within the owning module. Events report completed facts; they are not a substitute for validation.

Every event contract must define:
- Stable event name and versioning policy.
- Unique identifiers for affected entities.
- Required payload fields.
- Emission point and owning module.
- Subscriber expectations.
- Whether ordering matters.
- Duplicate-delivery/idempotency expectations.

The module that owns a piece of state is the only module allowed to mutate it. For example, Morale owns morale values and rout eligibility; Battle owns battle phase and battle completion. A morale event does not directly delete a unit or manipulate its scene object.

## 6. Data-driven content

Separate rules from content values.

Prefer validated data assets for:
- Unit templates.
- Class definitions and growth curves.
- Skills and effects.
- Weapons, armor, and items.
- Terrain definitions and movement costs.
- Faction and monster definitions.
- Recruitment and economy parameters.

Keep executable rule logic in tested C# code. Data validation must catch duplicate IDs, missing references, invalid ranges, unsupported effect types, and incompatible schema versions before content is used.

Do not introduce a generic effect framework until actual game requirements justify it. Start with explicit typed definitions and expand only when multiple real use cases need a shared abstraction.

## 7. Testing pyramid and quality gates

### Unit tests
Test deterministic rules in isolation:
- Movement cost and reachability.
- Attack legality and range.
- Damage calculation.
- Hit/critical calculations, when defined.
- Morale transitions and rout thresholds.
- Experience and growth.
- Skill preconditions and effects.
- Equipment/class restrictions.

### Integration tests
Test module contracts:
- Battle + Units.
- Battle + Terrain.
- Battle + Skills.
- Battle + Morale.
- Battle + Relationships.
- Battle result + progression/recovery.
- Save/load + version migration.

### End-to-end tests
Test complete player journeys:
- New game -> party setup -> battle -> result -> progression -> save -> reload.
- Victory, defeat, hero knockout, mercenary rout, and edge-case outcomes.

### CI gates
Every pull request should run:
1. Formatting and static analysis.
2. Compilation.
3. Unit tests.
4. Integration tests.
5. Data validation.
6. Build smoke test where practical.

A failed required gate blocks merge. A test may be marked as unavailable only with a documented reason and explicit status; it must never be reported as passed.

## 8. Change workflow

Every feature or bug fix follows this sequence:
1. Write the requirement and acceptance criteria.
2. Identify owning module and affected contracts.
3. Review dependency and save-data impact.
4. Write or update tests, including a regression test for a bug.
5. Implement the smallest coherent change.
6. Run module tests.
7. Run affected integration tests.
8. Run the full regression suite and data validation.
9. Review the diff for unrelated changes and hidden coupling.
10. Update documentation and commit with a focused message.

A feature is not complete merely because code exists. Status must distinguish:
- Designed
- Implemented
- Unit-tested
- Integration-tested
- End-to-end verified
- Released

## 9. Save-data compatibility

Save data must carry an explicit schema version independent of the game build number.

Requirements:
- Stable entity IDs; do not use display names as identity.
- Explicit serialization DTOs rather than serializing arbitrary runtime objects.
- Migration steps for supported older schema versions.
- Validation and useful error reporting on load.
- Backup or safe recovery behavior before destructive migration.
- Tests for every supported migration path.

Gameplay modules own the meaning of their saved data. Infrastructure owns storage mechanics.

## 10. Git and repository workflow

Branch model:
- `main`: stable, releasable baseline.
- `develop`: integration branch.
- `feature/*`: scoped feature work.
- `fix/*`: scoped bug fixes.
- `release/*`: release stabilization.

Rules:
- Do not develop directly on `main`.
- Keep commits focused and descriptive.
- Do not combine unrelated refactors and features.
- Require test evidence before merging.
- Avoid force-pushing shared branches.
- Tag stable milestones.

## 11. Current prototype disposition

The existing browser prototype remains a reference sandbox for discussing tactical rules. It is not to be expanded into the production codebase by default.

Before production gameplay development, create a clean Unity project with:
- Assembly/module boundaries.
- Test assemblies.
- A minimal boot flow.
- Logging and deterministic random service.
- Data validation.
- CI build and test workflow.

Port only verified rules and useful assets from the browser prototype. Do not port its tightly coupled implementation.

## 12. Phase 0 exit criteria

Phase 0 is complete only when:
- The production Unity project exists and opens in the selected Unity version.
- Folder and assembly boundaries are established.
- Core contracts and dependency rules are documented.
- Unit and integration test projects execute.
- CI runs compilation and tests.
- A minimal scene can boot without gameplay logic being embedded in UI.
- A sample data definition passes validation.
- A sample save schema can serialize, deserialize, and validate.
- The repository workflow and branch protections are configured where permissions allow.

## 13. Non-goals

Do not prematurely introduce:
- Microservices or networked service architecture.
- A universal gameplay scripting language.
- A highly generic ability/effect engine without proven need.
- A complex entity-component framework solely for architectural fashion.
- Large-scale gameplay features before the core test and build pipeline exists.

## 14. Governing principle

ASTRA must remain changeable as it grows. Clear ownership, explicit contracts, deterministic rules, automated tests, versioned data, and small reversible changes take priority over short-term coding speed.
