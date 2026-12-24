# Legomania

![Legomania — Brick Festival concept-art hero](docs/legomania-hero.webp)

**Tiny cars, massive stunts.** An original browser-based toy-brick arcade racer. The V7 Brick Festival edition has twelve redesigned closed circuits, magnetic vertical loops and corkscrews, contact-enabled arcade rival races, the explorable Prism County, five offline championships, casual online rooms, a track workshop and a brick-by-brick car and driver builder. The hero above is clearly labeled concept artwork; actual in-engine views are shown below.

Legomania is a user-selected independent project title. All geometry, logos, textures and track music are original procedural assets; some sound effects use credited freely reusable source audio; no affiliation, endorsement or use of third-party character art is claimed.

**Play:** [Legomania browser game](https://legomania.benclawbot.chatgpt.site/)

## Run

Requires Node 24+ for the local SQLite room relay. Solo and offline modes need no account; online rooms use the same-origin Worker and D1 (or the local development adapter).

```sh
npm ci
npm test
npm run dev
npm run build:worker
npm run test:online
npm run serve:online
```

The build contains the static game and a bundled Worker with D1 room routes. `npm run dev` runs the offline front-end preview; the local Worker server adds invite rooms. Open the dev server URL in Chrome, Edge or Firefox; on phones, landscape is recommended. The first interaction activates sound. If WebGL2 is unavailable, the renderer falls back to software rendering. The build uses a fixed 120 Hz deterministic simulation independently of display refresh rate.

## Race

- **Arrow keys / WASD** drive; **R or Backspace** restarts, **Enter** respawns at a checkpoint, **C** changes camera, **Esc** pauses.
- **I/K and Q/E** pitch and roll while airborne. Brake in the air to level out.
- **Gamepad:** left stick, right/left triggers, Y/B, right stick click, Start.
- **Touch:** steering zones or optional calibrated tilt; brake button, auto throttle by default.
- Brake and steer at speed to drift; release for a charged burst. Keep sufficient speed through magnetic walls and loops.
- In arcade rival/cup races, **Space / A** hops and **F / X** uses an item; mobile has dedicated controls. Collect turbo, shield or trap, then use at the right moment. Cars can bump and break crates. Solo time trials retain their separate deterministic rules.
- Steering assistance is enabled by default: gentle line and edge recovery helps beginners. Turn it off in Settings for the original manual handling.

## Modes

- 12 distinct closed-lap campaign courses across four festival districts. Default 3 laps, optional 1 or 5. Each author lap is around two minutes at the calibrated racing pace.
- Time attack with personal-best and medal-pace ghosts, ordered checkpoints, continuous lap timing and route/lap-count versioned local records.
- **Race Rivals:** drive against solid AI-controlled toy cars in a separate exhibition race, with a position indicator and finish standings.
- **Championships:** five saved, progressively unlocked cups with actual race standings, points, driver XP and round-by-round resume.
- **Free drive:** explore four districts of Prism County, collect 24 prisms, transition between street/off-road/boat driving and complete four activities.
- **Online rooms:** share an invite code, ready up and race together from a common start or explore shared roam. Remote poses are interpolated, non-contact and explicitly casual, not ranked competitive anti-cheat.
- A deterministic daily challenge certified by the autonomous driver before offering.
- Pass-and-play party time trials for 2–4 drivers with a time budget adapted to full circuits.
- Track editor with snapping, geometry validation, selected-block practice, undo/redo and compressed share codes. A full creator lap certifies your closed route and author time. LM2 codes retain closed-circuit mode; legacy LM1 sprints remain importable, explicitly labeled, and cannot be confused with circuit records.
- **Brick Lab:** choose a car and original driver template, add/edit bricks, rotate, recolor, apply original racing stickers, and save into your next race. The base chassis and physics remain fixed to preserve fairness.

## Architecture

`src/core/` contains shared type contracts; `src/track/` compiles block strings into sampled 3D paths; `src/sim/` implements deterministic fixed-step gameplay and the real-input bot. `src/render/` consumes those paths and poses. `src/game/` owns state, timers, ghost recording and local saves. Input and generated WebAudio live in their own modules. `src/editor/` is the course authoring tool; `src/customization/` is the original vehicle/driver builder.

To add a block, extend `BlockCode` in `src/core/contracts.ts`, its parser/cross-section geometry in `src/track/index.ts`, its simulation effect in `src/sim/`, renderer props and audio events as needed. Add a validator case and drive it through the bot and input replay.

## Testing

```sh
npm test
npm run build:worker
npm run test:online
npx playwright install chromium
npm run test:browser
```

Use F3 for an unranked physics tuning bench. The `?qa=1` test interface uses isolated local records; do not mistake synthetic replay evidence for physical-device performance. See [V7 acceptance gates](docs/v7-acceptance.md), [arcade mechanics](docs/arcade-v4-v7.md), [online implementation](docs/v7/online.md) and `SPEC.md` for the revised full brief and `DECISIONS.md` for design decisions and verified limitations.

## Circuit catalogue

Measured by the actual fixed-step author-driving simulation. Distances are geometric arc lengths; lap times are not multiplied. Maps mark start/finish, ordered checkpoints and stunt features.


| Circuit | Length | Mean lap | Route map |
|---|---:|---:|---|
| Syrup Speedway | 8.07 km | 118.4 s | [Map](docs/maps/K1.svg) |
| Jam Jar Junction | 8.00 km | 122.8 s | [Map](docs/maps/K2.svg) |
| Toaster Rocket GP | 8.29 km | 126.1 s | [Map](docs/maps/K3.svg) |
| Sandcastle Ribbon | 8.02 km | 119.9 s | [Map](docs/maps/Y1.svg) |
| Timberline Bowl | 8.26 km | 124.9 s | [Map](docs/maps/Y2.svg) |
| Dinosaur Quarry | 8.16 km | 124.7 s | [Map](docs/maps/Y3.svg) |
| Moonfan Observatory | 8.02 km | 119.9 s | [Map](docs/maps/A1.svg) |
| Cannonball Constellation | 8.36 km | 125.3 s | [Map](docs/maps/A2.svg) |
| Orbital Switchyard | 8.36 km | 127.1 s | [Map](docs/maps/A3.svg) |
| Bubble Boardwalk | 7.90 km | 118.8 s | [Map](docs/maps/B1.svg) |
| Rubber Duck Regatta | 8.29 km | 123.9 s | [Map](docs/maps/B2.svg) |
| The Big Drain | 8.35 km | 126.4 s | [Map](docs/maps/B3.svg) |

## Visual and audio documentation

The screenshots below are actual game-renderer captures. The game now uses calibrated static directional irradiance for local diffuse bounce and animated exhaust lighting; the art target remains a higher-fidelity reference. See [closed-circuit design](docs/closed-circuit-design.md), [handling and lap verification](docs/handling-v3.md), [circuit guide](docs/circuit-guide.md), and [retro audio credits and tests](docs/audio/README.md). The reference image is concept artwork, not a gameplay screenshot. Physical-phone FPS and output routing require device verification.

### Actual game renderer: all 12 tracks

These are native WebGL2 frames from the release candidate: eleven captured at actual fixed-step driving moments and one fixed comparison pose with active boost and AI rivals. Not screenshots of the concept image.

| K1 | K2 | K3 |
|---|---|---|
| ![K1 race](docs/screens/K1-race.webp) | ![K2 race](docs/screens/K2-race.webp) | ![K3 race](docs/screens/K3-race.webp) |

| Y1 | Y2 | Y3 |
|---|---|---|
| ![Y1 race](docs/screens/Y1-race.webp) | ![Y2 race](docs/screens/Y2-race.webp) | ![Y3 race](docs/screens/Y3-race.webp) |

| A1 | A2 | A3 |
|---|---|---|
| ![A1 race](docs/screens/A1-race.webp) | ![A2 race](docs/screens/A2-race.webp) | ![A3 race](docs/screens/A3-race.webp) |

| B1 | B2 | B3 |
|---|---|---|
| ![B1 race](docs/screens/B1-race.webp) | ![B2 race](docs/screens/B2-race.webp) | ![B3 race](docs/screens/B3-race.webp) |

[Actual inverted driving frame](docs/screens/K1-inversion.webp) · [Irradiance enabled](docs/screens/K1-with-bounce.webp) · [Irradiance disabled](docs/screens/K1-without-bounce.webp). The native rendering test uses a desktop software WebGL implementation; not a phone frame-rate benchmark.

### Compatibility renderer
The Canvas fallback now uses a compact mirrored scene pass masked to visible asphalt, so glossy road highlights, nearby scenery and boost reflections remain visible even without WebGL2. Compare [actual compatibility frame](docs/screens/K1-canvas-gloss.webp) with [mirror disabled](docs/screens/K1-canvas-no-mirror.webp), [boost](docs/screens/K1-canvas-boost.webp), and [WebGL2 start grid](docs/screens/K1-webgl-gloss.webp). Graphics settings report the active renderer.
