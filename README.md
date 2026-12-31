# WarCity

3D tactical/open-world city warfare prototype built with **TypeScript**, **Vite**, and **Three.js**.

## Reference Maps

- [`docs/maps/map-east-downtown.jpeg`](docs/maps/map-east-downtown.jpeg) — Downtown skyline, container port, airport peninsula, suspension bridges, hydroelectric dam, and southern island.
- [`docs/maps/map-west-valley.jpeg`](docs/maps/map-west-valley.jpeg) — Western bay, luxury villa district, farmlands, mountain passes, tunnels, and highway interchanges.

## Quick Start

```bash
npm install
npm run dev
```

## Controls (Prototype v0.1)

- **Drag / Left Click + Drag**: Orbit camera
- **Right Click + Drag**: Pan camera
- **Scroll Wheel**: Zoom in / out
- **WASD / Arrow Keys**: Move selected unit (or pan camera when in Free Cam)
- **Click Region / Zone Markers**: Jump camera to key WarCity districts (Downtown, Airport, Port, Dam, Villa District, Mountain Pass)
- **1 / 2 / 3**: Switch active unit / mode (Recon Drone, Armored Vehicle, Tactical Command)
- **Space**: Boost / Fire flare pulse

## Project Structure

```text
src/
  main.ts                  # App entry point & game loop
  game/
    WarCityGame.ts         # Core engine, scene, camera, lighting, loop
    world/
      MapBuilder.ts        # Procedural 3D WarCity terrain, ocean, river, dam
      CityDistricts.ts     # Downtown, airport, port, stadium, villas, bridges
      ZoneRegistry.ts      # Strategic capture/camera zones matching the 2 maps
    entities/
      UnitController.ts    # Player-controlled 3D Recon Drone & Armored Rover
    ui/
      HudController.ts     # Minimal tactical HUD, minimap/district jump & controls
docs/
  maps/                    # Reference concept maps
AGENTS.md                  # Shared instructions for Codex / AI agents
CLAUDE.md                  # Shared instructions for Claude Code
```
