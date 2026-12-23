# Brick Festival release addendum

The original sprint specification below is retained as architectural history. The current campaign uses twelve physically closed circuits, with measured author laps of 114–126 seconds, default three laps and selectable one/five laps, true vertical stunt surfaces, actual AI rivals, route/lap-keyed records, LM2 closed course workshop templates, vivid modular festival architecture, baked directional one-bounce diffuse irradiance plus local boost lighting, and individually composed 16-bit racing themes. Legacy LM1 sprints remain explicitly supported in the workshop only. The current requirements and measured evidence are described in [closed circuit design](docs/closed-circuit-design.md), [course guide](docs/circuit-guide.md), [audio credits](docs/audio/README.md), and [handling tests](docs/handling-v3.md). Physical mobile performance remains unverified.

---

# Legomania: build-ready game spec

Dec 23, 2026 · revised title and original artwork clarification

## Build brief

Legomania is an original toy-brick stunt racer: instant restarts, ghosts, medals, loops, cannons and cars that burst into bricks and snap back together. It takes its genre from arcade time-attack racers and uses original toy-brick characters, models and art; Legomania is the user-selected working title, with no claimed affiliation or endorsement.

Paste this to GPT-6.2 Astra Max with this document attached:

```text
Build Legomania exactly as specified in the attached document. Deliver a complete, playable repository, not a prototype or a plan.
Rules:
1. Follow the build order in the last section. Do not start a milestone until the previous gate passes.
2. No placeholders, TODOs or stub screens. Every menu item works.
3. Original generated geometry, textures, artwork and music. Brick Festival v3 additionally uses individually credited, verified CC0 retro sound effects at the owner’s request (see docs/audio/README.md).
4. Where the spec is silent, pick the more fun option and record it in DECISIONS.md.
5. Run the tests, then play every track with the bot and take screenshots. Fix what looks or feels wrong before reporting.
6. Report what passes, what fails and what you changed. Never claim an untested feature works.
```

### Pillars, in priority order

1. **Feel:** the car responds within one frame and is fun on an empty straight.
2. **One more try:** restart takes under 0.3 s and needs one key.
3. **Spectacle:** something wild happens at least every 5 seconds.
4. **Fairness:** same inputs give the same run. No randomness in physics.
5. **Toy world:** everything looks like glossy plastic you want to touch.

## Tech stack and architecture

The game is a static web app that runs in desktop Chrome, Edge, Firefox and Android Chrome in landscape, with no backend.

| Area | Choice |
| --- | --- |
| Language | TypeScript, strict mode |
| Build | Vite; `npm run build` outputs a static `dist/` |
| Rendering | three.js with WebGL2, InstancedMesh for bricks |
| Physics | Custom, fixed 120 Hz step, no physics library |
| UI | HTML and CSS overlay, no framework |
| Audio | WebAudio synthesis |
| Storage | IndexedDB, with an in-memory fallback |
| Tests | Vitest for simulation, Playwright for smoke tests |

```text
src/
  core/     loop, events, seeded RNG, math
  sim/      car, suspension, collisions, block effects (no three.js imports)
  track/    block catalogue, parser, validator, mesh builder
  render/   scene, materials, camera, particles, animations
  input/    keyboard, gamepad, touch, tilt
  audio/    engine synth, effects, music
  game/     states, timing, medals, ghosts, modes
  editor/   placement, undo, test drive, share codes
  ui/       menus, HUD
  data/     worlds, tracks, tuning.json
```

- `sim/` runs headless in Node, so the bot and tests can drive every track.
- Rendering interpolates between the last two physics states.
- Only `sim/` and `game/` may change game state. Render and audio react to events.
- All tuning numbers live in `data/tuning.json`, editable live from a debug panel (F3).
- Performance targets: 60 fps on a mid-range laptop, 30 fps or better on a mid-range Android phone.
- Budget per frame: 300 draw calls, 500,000 triangles. An automatic quality setting lowers shadows, particles and stud detail.

## Car physics and controls

The handling is arcade: fast, sticky, forgiving in the air and deep in the drifts. These are starting values; tune by play, keeping the targets in the last section.

| Parameter | Value |
| --- | --- |
| Mass | 1000 kg |
| Size (length, width, height) | 4.0, 2.2, 1.4 m |
| Gravity | 30 m/s² |
| Wheels | 4 raycasts, rest length 0.45 m |
| Spring and damper per wheel | 30,000 N/m and 3,300 Ns/m |
| Acceleration | 18 × (1 − (v / 70)²) m/s² |
| Top speed | 70 m/s (252 km/h); 100 m/s while boosted |
| Braking | 30 m/s² |
| Yaw rate at full steer | 2.4 rad/s at low speed, 1.1 rad/s at top speed |
| Lateral grip | removes 90% of sideways velocity per 0.1 s |
| Air pitch and roll | 2.5 rad/s² |

- **Drift:** tap brake while steering above 20 m/s. Grip drops to 35% per 0.1 s. Steering controls the angle.
- **Drift charge:** hold 0.6 s, 1.2 s or 2.0 s for blue, orange or rainbow sparks. Releasing adds 6, 12 or 20 m/s over 0.8 s.
- **Air brake:** pressing brake airborne stops all rotation, for clean landings.
- **Perfect landing:** all wheels within 10° of the surface gives +5 m/s and a stud burst.
- **Magnet roads:** on loops, walls and corkscrews above 27 m/s, gravity points into the road. Below that, the car falls.
- **Curves:** flat curves need braking or drift above 38 m/s. Banked curves hold up to 70 m/s.
- **Crash:** an impact above 25 m/s into the surface normal, or a roof landing, bursts the car. Respawn at the last checkpoint.

| Action | Keyboard | Gamepad | Touch |
| --- | --- | --- | --- |
| Steer | Arrows or A, D | Left stick | Left and right zones, or tilt |
| Accelerate | Up or W | Right trigger | Auto (toggle) |
| Brake, drift, air brake | Down or S | Left trigger | Brake button |
| Restart run | Backspace or R | Y | Top-left button |
| Respawn at checkpoint | Enter | B | Checkpoint button |
| Camera (chase, hood, far) | C | Right stick click | Camera button |
| Pause | Esc | Start | Pause button |

Keys are remappable. Tilt steering calibrates at the countdown, with a sensitivity slider.

## Track blocks and wild elements

A track is a string of block codes on a 16 m grid, with height levels of 6 m. `S3` means three straights. The road is one tile wide.

| Code | Footprint | What it does | Animation |
| --- | --- | --- | --- |
| ST, FN | 1 tile | Start and finish | Minifig crowd, countdown bricks; confetti cannons |
| S | 1 | Straight | None |
| L, R | 90° arc: 2 forward, 2 sideways | Flat curve; next block starts 1 forward, 2 to the side | Tyre smoke and brick skid marks |
| BL, BR | Same as L, R | Banked curve | Flags whip as you pass |
| RU, RD | 1 | Up or down one level | None |
| J1, J2, J3 | Ramp, 1–3 gap tiles, landing | 15° jump; needs about 31, 44, 54 m/s | Slow spin of loose studs over the gap |
| CK | 1 | Checkpoint arch | Arch flexes and flashes split time |
| BOOST | 1 | +25 m/s for 1.5 s | Flowing chevrons, flame trail |
| SPRING | 1 | 24 m/s upward launch | Coil squashes, then fires with a boing |
| LOOP | 3 forward, 2 wide; exits 1 tile right | Vertical loop | Studs on the rails light in sequence |
| CORK, WALL | 4 | Corkscrew; wall ride | Speed lines, camera rolls with the car |
| CAN | Barrel, 7 gap tiles, net | Fires the car to the net | Fuse burns, barrel swells, smoke ring |
| FAN | 1 | Pushes sideways | Spinning blades, streaming ribbons |
| SOAP | 1 | Grip drops to 10% | Bubbles cling to the wheels |
| JAM | 1 | Top speed 35 m/s | Red splats and stretchy strands |
| LOG | 1 | Rolling log sweeps across | Bark bricks shed |
| HAMMER | 1 | Swinging hammer knocks you sideways | Wind-up, stars on impact |
| CHOMP | 1 | Toy dinosaur head bites down every 3 s | Eyes track you before it bites |
| DUCK | 1 | Giant rubber duck slides across | Squeaks and wobbles |
| TOAST | 1 | Toaster launches toast as a ramp | Lever clicks, toast pops |
| BRK | 1 | Brick wall you smash through at 20 m/s or more | 200 bricks scatter with physics |

- Magnet roads (LOOP, CORK, WALL) apply gravity only into the road, so they never slow the car.
- Air assist: after a jump, spring or cannon, gently trim speed so the car lands on the straight that follows.
- Moving hazards run on fixed cycles timed from the start, so ghosts and replays match exactly.
- Road edges have low brick kerbs. Falling off respawns at the last checkpoint.
- The validator rejects overlaps, open ends, a missing start or finish, and jumps with too little run-up.

## Worlds, tracks, medals and modes

The campaign has 4 worlds and 12 tracks. The layouts below are checked for overlaps on the grid; tune them after test drives.

| World | Track | Layout |
| --- | --- | --- |
| Kitchen Chaos | K1 Breakfast Sprint | `ST S4 CK S2 R S3 L S3 J1 S3 CK BR S3 BOOST LOOP S3 FN` |
| Kitchen Chaos | K2 Jam Session | `ST S4 BL S3 JAM JAM S2 CK BOOST J2 S3 BR S3 BRK S2 CK RU RU S3 RD RD BOOST CORK S3 FN` |
| Kitchen Chaos | K3 Toaster Rocket | `ST S3 TOAST S4 BR S3 HAMMER S3 CK BOOST LOOP S4 BL S3 BOOST J3 S3 CK BL S2 WALL S3 FN` |
| Toy Yard | Y1 Sandpit Hop | `ST S4 RU S2 J1 S3 L S4 CK SPRING S5 R S3 RD S3 FN` |
| Toy Yard | Y2 Timber | `ST S4 CK LOG LOG S3 BL S3 BOOST WALL S3 BL S3 CK SPRING S5 BOOST LOOP S3 FN` |
| Toy Yard | Y3 Dino Snack | `ST S3 RU RU RU S3 BR S3 CK CAN S3 BR S2 CHOMP S3 BOOST J2 S3 CK RD RD RD S3 FN` |
| Attic Space | A1 Moon Fans | `ST S4 BOOST J2 S3 CK BL S3 FAN FAN S3 BL S3 CK BOOST CORK S3 FN` |
| Attic Space | A2 Human Cannonball | `ST S5 LOOP S3 CK BR S3 CAN S3 BR S3 CK BOOST LOOP S3 BOOST J3 S3 FN` |
| Attic Space | A3 Orbit Attic | `ST S4 BOOST WALL S2 CORK S3 BL S3 CK CAN S3 BL S3 FAN S2 CK BOOST J3 S3 BOOST LOOP S3 FN` |
| Bath Splash | B1 Slippery Start | `ST S4 SOAP SOAP S3 BR S3 CK BOOST J2 S3 BL S3 DUCK S3 CK RU S2 RD S3 FN` |
| Bath Splash | B2 Duck Alley | `ST S4 SOAP BL S3 BOOST LOOP S3 CK CAN S3 BL S3 DUCK S2 DUCK S3 CK BOOST J2 S3 FN` |
| Bath Splash | B3 The Big Drain | `ST S4 BOOST CORK S3 BR S3 SOAP SOAP S2 CK RU RU BOOST J3 S3 BR S3 CK CAN S3 BOOST LOOP S4 WALL S3 FN` |

- **Medals:** the bot’s best time is the author medal. Gold is author × 1.06, silver × 1.15, bronze × 1.30. Regenerate them after any physics change.
- **Unlocks:** medals on 2 tracks open the next world. Medals also unlock car bodies, paints, trails and horns.
- **Time Attack:** race your best ghost and the next medal ghost, with green or red splits at each checkpoint.
- **Party:** 2–4 players take turns on one device; each gets 90 seconds, best time wins.
- **Daily Chaos:** a track generated from the date’s seed, validated and finished by the bot before it is offered.
- **Editor:** build and share your own tracks.

## Art, animation and juice

The look is a giant child’s playroom seen from toy height: saturated glossy plastic, chunky studs, warm sunlight and soft shadows.

| World | Colours | Scenery | Living details |
| --- | --- | --- | --- |
| Kitchen Chaos | Tomato, butter, mint | Cereal boxes, mugs, fridge | Steam, dripping syrup, a cat paw swiping far off |
| Toy Yard | Grass, sky, orange | Sandpit, swing, garden hose | Butterflies, a stomping dinosaur |
| Attic Space | Indigo, magenta, cyan | Boxes, lamp moon, hanging planets | Blinking rockets, drifting dust |
| Bath Splash | Aqua, white, duck yellow | Tiles, taps, foam islands | Bobbing boats, popping bubbles |

- **Materials:** MeshPhysicalMaterial with clearcoat, a generated environment map, ACES tone mapping and light bloom. Bevel every brick edge.
- **Cars:** 40–80 bricks, a grinning minifig-style driver of original design, 6 bodies.

| Moment | Animation and feedback |
| --- | --- |
| Countdown | Giant bricks slam down 3, 2, 1, GO; camera swoops in |
| Idle and driving | Body bounces and leans; driver turns into corners, hair flaps |
| Boost | Field of view widens from 70° to 90°, speed lines, flame bricks |
| Big air | Driver raises both arms; time does not slow |
| Trick | Flips and spins pop up score words; cosmetic only |
| Landing | Squash and stretch for 150 ms, dust ring, camera kick |
| Perfect landing | Gold stud fountain and chime |
| Crash | Car bursts into its bricks; they snap back at the checkpoint in 0.4 s |
| Checkpoint | Arch fireworks, split time punches in |
| Finish | Slow-motion flyby, confetti, crowd wave, driver dance |
| New medal | Medal drops, bounces and shatters the screen into studs |
| Menus | Buttons are bricks that click in; screens wipe with a brick wall |

- The clock stops the instant the car crosses the line; slow motion is visual only.
- Pressing restart skips any animation immediately.
- Settings include reduced motion (no shake, flashes or FOV change) and a colour-blind-safe ghost outline.

## UI, audio, editor and saves

A player reaches the first race within two clicks of opening the game.

- **Screens:** title with a car doing laps, world map, track card (medals, best time, ghost toggle), race, results, garage, editor, settings.
- **HUD:** timer to 0.001 s, speed, split delta, checkpoint count, drift charge ring. Nothing covers the road.
- **Results:** time, medal, gap to the next medal, Retry focused by default.

### Audio

- Engine: two oscillators plus noise, pitch following speed through 5 virtual gears.
- Effects: brick clacks, drift squeal, boost roar, boing, squeak, crash clatter, medal fanfare.
- Music: a generated loop per world at 130–160 BPM, with a drum layer that joins above 50 m/s.
- Separate music and effects sliders. Audio starts on the first tap or key.

### Editor

- Snap placement of every block, with rotate, delete, undo and redo of 100 steps, and an orbit camera.
- The next free connection is highlighted. Errors show on the offending block.
- Test drive from any block with one key, then return to the same view.
- A track can be shared only after its creator finishes it. That time becomes its author medal.
- Share code: the block string, compressed, base64url, with a version number. Import rejects bad input with a clear message.

### Saves and replays

- Ghosts store per-tick inputs plus a position sample 10 times a second.
- Saves carry a schema version and migrate forward.
- If storage fails, the game keeps running and says progress will not be kept.

## Build order and acceptance tests

Build in this order and pass each gate before moving on.

| Milestone | Build | Gate |
| --- | --- | --- |
| 1. Feel | Car on a flat test pad, drift, air control, restart, camera | 0 to 50 m/s in 3–4 s; drift holds; restart under 0.3 s |
| 2. Track | Parser, validator, every static block, checkpoints, timer | All 12 layouts parse; K1 is drivable start to finish |
| 3. Bot | Centreline follower that brakes and drifts for curves | Bot finishes K1 ten times with identical times |
| 4. Wild | Moving hazards, cannon, springs, crashes | Bot finishes all 12 tracks |
| 5. Game | Medals, ghosts, unlocks, saves, menus | Full campaign playable after a page reload |
| 6. Juice | Worlds, every animation, particles, audio | Every row of the animation table is visible in play |
| 7. Extras | Editor, share codes, Party, Daily Chaos, touch, tilt, gamepad | Build, finish, share and import a track |
| 8. Polish | Performance, accessibility, README | Performance targets met and reported with measurements |

### Done means

- [ ] `npm ci && npm test && npm run build` passes on a clean checkout.
- [ ] The same input log gives the same finish time across 100 headless runs.
- [ ] Playwright completes K1 in a real browser with no console errors.
- [ ] Screenshots of all 4 worlds are in `docs/screens/`.
- [ ] No network requests after the page loads.
- [ ] A new player can finish K1 in 3 attempts or fewer (human check).
- [ ] README covers run, build, controls and how to add a block.

## Expanded garage: modular car and character editor (user revision)

In addition to the six complete car bodies and cosmetic unlocks, the garage includes a brick construction mode for both vehicle and driver.

- Switch between Car and Driver; choose multiple editable templates for each, or start from a minimal frame.
- Add, select, move, rotate in 90° increments, recolor, duplicate and remove individual original procedural bricks: standard brick, plate, slope, wedge, rounded piece, tile and stud. Choose supported dimensions and snap to the construction grid.
- Orbit or rotate the preview, zoom, and inspect any side. The editor works on touch and desktop; show the part list and exact position when selected. Undo and redo at least 100 edits; reset only the current build.
- Retain a functional chassis, tires and driving rig. Cosmetic bricks must not change collision dimensions, physics, medals or fairness; the custom driver remains on the vehicle. Limit parts and dimensions to keep performance predictable.
- Save vehicle and driver together, persist the original custom geometry locally, restore on reload, and render the actual chosen shapes/positions/colors in races. No remote uploads or external assets.
- Acceptance: start with a template, add a differently shaped brick, change its color, rotate and move it, undo/redo, save, reload, and observe the edited brick on the race car; repeat for driver. Standard bodies remain available and a factory reset restores them.

- The brick editor also includes selectable original graphic stickers/decals (bolt, star, flame, checkered flag, race number, rocket, duck and skull) per part. Chosen stickers must be visible on the saved model in races. Provide a coherent original Legomania wordmark and world badges; avoid third-party logos.

## V3 revision: vibrant brick world, forgiving driving, AI rivals

User requested: more vivid colors; easier to stay on track and control; recognizable toy-brick environments; option to race other cars from the main menu.

- Increase the recognizable construction-brick identity of all four worlds: saturated plastic palettes, real studded elements and layered brick structures, legible road edges and colorful landmarks. Keep all art original and geometry procedural.
- Default player steering assistance should help maintain the line and recover at road edges without auto-driving the entire track; allow it to be disabled in Settings. Preserve manual skill expression, gravity, stunts and drifts. Maintain deterministic input replays and existing saves/medals.
- The main menu exposes Race Rivals, with track and difficulty choices, live solid AI opponent cars using the same fixed-tick simulation, live position and ranked results. Keep Time Attack and personal best records separate. Opponent choices must not hide the race entry or cause impossible collisions at narrow stunts.
- Test: compare old/new digital driver handling, complete all 12 campaign tracks with deterministic bot, verify rival finishing order and restart, confirm all four world render paths and retain the existing garage, track editor, and customization.
