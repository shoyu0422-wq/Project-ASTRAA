# Project ASTRA

Original Japanese-fantasy tactical RPG development project.

## Current playable previews

- **3D Battle Demo 003:** open [demo3d.html](./demo3d.html) from a static web host. This prototype uses Three.js from jsDelivr and requires an internet connection.
- **2D rules sandbox:** [index.html](./index.html).

The 3D demo is a browser-based visual and interaction study. It is not the production Unity build and its procedural characters are temporary placeholders for testing tactical readability.

## 3D Demo controls

- Select an allied unit.
- Click a highlighted blue tile to move.
- Click a red-highlighted enemy or use Attack to attack when in range.
- Wait ends the selected unit's action.
- End Turn lets the enemy squad act.
- Reset restarts the battle.

## Tactical systems represented

- 9 × 7 grid battlefield with visible elevation.
- Hero-led mercenary squad.
- One movement and one action per unit per turn.
- High-ground attack bonus.
- Enemy approach and attack behavior.
- Mercenary losses reduce morale; morale collapse causes surviving mercenaries to rout.
- Hero defeat ends the battle but is recoverable after battle in the planned rules.

## Development architecture

The production game is being structured as a Unity + C# modular monolith with explicit Core, Gameplay, Presentation and Infrastructure boundaries. The browser demos are disposable validation sandboxes; only tested rules and design learnings are candidates for porting.

## Browser smoke test

Open `tests/demo3d-smoke.html` from the same static web host as `demo3d.html` to run a browser-based smoke test of the hero strike flow. It checks attack acceptance, enemy HP reduction, action consumption, retained weapon model, and animation-lock cleanup. The test requires internet access for the Three.js CDN and is a focused smoke test, not full gameplay validation.

## Local preview

Serve the repository root with any static HTTP server, then open `demo3d.html`. For example:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/demo3d.html`. A modern browser with WebGL support and internet access is required.

## Publish the live demo

The repository includes a GitHub Actions Pages deployment workflow. The connected GitHub integration cannot create the repository's Pages site because that operation requires repository administration permission.

One-time owner setup:
1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Re-run the **Publish ASTRA 3D Demo** workflow from the Actions tab, or push a later demo change.

After a successful deployment, the live page will be:
`https://shoyu0422-wq.github.io/Project-ASTRAA/demo3d.html`

Until that one-time setting is enabled and the deployment succeeds, the live URL is not yet available.
