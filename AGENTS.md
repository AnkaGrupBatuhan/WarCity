# AGENTS.md — WarCity Shared Engineering Rules

This file is the shared source of truth for **Antigravity**, **Codex**, and **Claude Code** working on `AnkaGrupBatuhan/WarCity`.

## Stack
- **Language:** TypeScript (strict mode)
- **Build tool:** Vite
- **3D Engine:** Three.js (`three`, `@types/three`)
- **Architecture:** Modular vanilla TypeScript + Three.js (no heavy framework lock-in so gameplay loops stay fast and easy to extend).

## World & Coordinate Conventions
- **1 unit = 1 meter** (scaled for tactical readability; full map spans roughly `X: [-260, 260]`, `Z: [-180, 180]`).
- **Y-up** coordinate system (`Y = 0` is sea level).
- **East (+X):** Downtown skyline, container port, airport peninsula, suspension bridges.
- **North (-Z):** Mountain range, hydroelectric dam, river valley.
- **West (-X):** Luxury villa district, farmlands, western bay & piers.
- **South (+Z):** Open ocean, southern island compound.

## Collaboration Rules
1. Always run `npm run build` before committing or opening a PR.
2. Keep `src/game/world/`, `src/game/entities/`, and `src/game/ui/` cleanly separated.
3. Do not commit `node_modules/` or `dist/`.
4. Keep reference maps in `docs/maps/` intact.
5. Prefer small, focused feature branches (`feat/unit-combat`, `feat/terrain-roads`, etc.) and clear PR descriptions.
