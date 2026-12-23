# Legomania

![Legomania — actual in-engine world gallery](docs/legomania-hero.webp)

**Tiny cars, massive stunts.** An original, browser-based toy-brick time-attack racer. Race through four giant household worlds, chase medal ghosts, survive magnetic loops, jump over gaps, build your own courses, and customize a car and driver brick by brick.

Legomania is a user-selected independent project title. All models, logos, textures, music and effects are original procedural assets; no affiliation, endorsement or use of third-party character art is claimed.

**Play:** [Legomania browser game](https://legomania.benclawbot.chatgpt.site/)

## Run

Requires Node 22+; no backend or external asset calls after startup.

```sh
npm ci
npm test
npm run dev
npm run build
```

`dist/` is a complete static deployment. Open the dev server URL in Chrome, Edge or Firefox; on phones, landscape is recommended. The first interaction activates sound. If WebGL2 is unavailable, the renderer falls back to software rendering. The build uses a fixed 120 Hz deterministic simulation independently of display refresh rate.

## Race

- **Arrow keys / WASD** drive; **R or Backspace** restarts, **Enter** respawns at a checkpoint, **C** changes camera, **Esc** pauses.
- **I/K and Q/E** pitch and roll while airborne. Brake in the air to level out.
- **Gamepad:** left stick, right/left triggers, Y/B, right stick click, Start.
- **Touch:** steering zones or optional calibrated tilt; brake button, auto throttle by default.
- Brake and steer at speed to drift; release for a charged burst. Keep sufficient speed through magnetic walls and loops.

## Modes

- 12 campaign courses across Kitchen Chaos, Toy Yard, Attic Space and Bath Splash.
- Time attack with personal-best and medal-pace ghosts; local progress and unlocks.
- A deterministic daily challenge certified by the autonomous driver before offering.
- Pass-and-play party time trials for 2–4 drivers, 90 seconds each.
- Track editor with snapping, geometry validation, selected-block practice, undo/redo and compressed share codes. A full creator finish certifies your route and author time.
- **Brick Lab:** choose a car and original driver template, add/edit bricks, rotate, recolor, apply original racing stickers, and save into your next race. The base chassis and physics remain fixed to preserve fairness.

## Architecture

`src/core/` contains shared type contracts; `src/track/` compiles block strings into sampled 3D paths; `src/sim/` implements deterministic fixed-step gameplay and the real-input bot. `src/render/` consumes those paths and poses. `src/game/` owns state, timers, ghost recording and local saves. Input and generated WebAudio live in their own modules. `src/editor/` is the course authoring tool; `src/customization/` is the original vehicle/driver builder.

To add a block, extend `BlockCode` in `src/core/contracts.ts`, its parser/cross-section geometry in `src/track/index.ts`, its simulation effect in `src/sim/`, renderer props and audio events as needed. Add a validator case and drive it through the bot and input replay.

## Testing

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

Use F3 for an unranked physics tuning bench. The `?qa=1` test interface uses isolated local records; do not mistake synthetic replay evidence for physical-device performance. See `SPEC.md` for the revised full brief and `DECISIONS.md` for design decisions and verified limitations.

## World gallery

| Kitchen Chaos | Toy Yard |
|---|---|
| ![Kitchen](docs/screens/kitchen.jpg) | ![Yard](docs/screens/yard.jpg) |
| **Attic Space** | **Bath Splash** |
| ![Attic](docs/screens/attic.jpg) | ![Bath](docs/screens/bath.jpg) |

These are software-rendered frames from the actual game, not concept art. The GPU renderer uses original procedural glossy materials.
