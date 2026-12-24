# V7 World Tour circuit guide

The racing line is the same continuous piece of road the car drives on. Every circuit returns to its starting grid and contains a real vertical loop; some also include corkscrews, jumps or a wall ride. **Syrup Speedway is a figure-eight:** the first sector passes under the same road you drive across later, 24 metres higher. Each route has three named trackside landmarks.

| Course and route map | Length | Gates | Driven laps (seconds) | Distinguishing feature |
|---|---:|---:|---|---|
| [K1 · Syrup Speedway](maps/K1.svg) | 8.07 km | 7 | 120.0 / 117.5 / 117.5 | The Syrup Eight: pass under the four-storey syrup viaduct, climb onto the same crossing, and dive around the toaster terrace. |
| [K2 · Jam Jar Junction](maps/K2.svg) | 8.00 km | 6 | 124.5 / 121.9 / 121.9 | Cut the jar chicane, traverse the high preserve deck, and sweep left past the marmalade press before the violet helix. |
| [K3 · Toaster Rocket GP](maps/K3.svg) | 8.29 km | 7 | 127.8 / 125.2 / 125.2 | Two opposite ignition loops, the sunken mallet bowl and a sweeping exit from the long rocket runway. |
| [Y1 · Sandcastle Ribbon](maps/Y1.svg) | 8.02 km | 6 | 121.5 / 119.0 / 119.0 | Take the outside bank around the turreted moat, invert over the dune loop, then launch past the spring garden. |
| [Y2 · Timberline Bowl](maps/Y2.svg) | 8.26 km | 6 | 126.6 / 124.1 / 124.1 | Two opposed timber helices bookend a high sawmill catwalk. The asymmetric log-yard esses open late. |
| [Y3 · Dinosaur Quarry](maps/Y3.svg) | 8.16 km | 7 | 126.4 / 123.9 / 123.9 | Descend from the fossil shelf through a wide outside quarry bowl; the cannon crosses the pit before the long rock spiral. |
| [A1 · Moonfan Observatory](maps/A1.svg) | 8.02 km | 7 | 121.6 / 119.0 / 119.0 | Roll inside the moonfan, climb past the telescope dome, and invert around the high-lit orbital transfer loop. |
| [A2 · Cannonball Constellation](maps/A2.svg) | 8.36 km | 6 | 127.0 / 124.5 / 124.5 | Twin moons flank a brass cannon, with a right-hand orbital dogleg as the orrery rotates into view. |
| [A3 · Orbital Switchyard](maps/A3.svg) | 8.36 km | 6 | 128.8 / 126.3 / 126.3 | A three-tier satellite yard descends through the comet loop, then zigzags along the relay gantry. |
| [B1 · Bubble Boardwalk](maps/B1.svg) | 7.90 km | 6 | 120.5 / 118.0 / 118.0 | A full blue-water inversion above the promenade, a shallow soap bend and a broad outside pier sweep. |
| [B2 · Rubber Duck Regatta](maps/B2.svg) | 8.29 km | 7 | 125.6 / 123.1 / 123.1 | A raised duck marina drops into a real channel jump. A late-apex switch past the buoy arena opens the return. |
| [B3 · The Big Drain](maps/B3.svg) | 8.35 km | 6 | 128.0 / 125.5 / 125.6 | A counter-rotating whirlpool, a double-apex pump gallery and an exposed final drain-cannon sprint. |

## What was measured

- The 120 Hz author driver completed all 36 laps in **117.521–128.782 seconds per lap**, crossing every ordered gate and all 87 expected physically inverted road passages, with no crashes. The first lap starts from rest; the next two start at speed. No timer or route-length multiplier.
- A separate beginner model held full throttle with default assistance, looking 0.52 seconds ahead and updating its digital steering 5 times/s with 75 ms input delay. It completed all 36 laps and the same inversions with no crashes. This is scripted evidence, not a human usability or phone FPS test.
- 180 AI entrants finished three full laps in physics-only five-rival certification fields at Easy, Sport and Expert (540 AI laps); all gates validated. Observed 0 AI crash events total, including any recoveries. See the [full timing log](route-trials-v7.json).
- The [live arcade audit](route-arcade-grid-v7.json) additionally ran all 36 six-car races, with actual power-ups, breakable props and car-to-car contact enabled exactly as on the Rivals screen. All 216 entrants finished 648 full laps, with 0 crashes and no missed gates. They activated 7,637 items and broke 121 crates. Easier AI intentionally drives slower than the time-trial author: individual exhibition laps ranged from 115.7 to 168.5 s.

## Build a route without breaking it

Load any venue in **Track Workshop**: each of its 401–423 pieces is editable. Select a straight and use **Stamp into straight road** to fit two opposing vertical loops, a corkscrew, a boosted jump, a raised deck or a double apex. The insert returns to the original position, heading and height. The validator refuses a stamp that would intersect another section. All inserts can be undone.

A V3 record keeps its unlock credit only if its stored route, layout fingerprint and lap count match the archived shipped version. It is never shown as a best time or ghost on a redesigned track. Existing legacy sprint unlocks are preserved separately.

## Reproduce

```sh
npm ci
npm test -- tests/route-tour.test.ts tests/circuit-geometry.test.ts tests/circuit-sim.test.ts tests/rivals.test.ts
node scripts/measure-routes.mjs --all-fields --json docs/route-trials-v7.json
./node_modules/.bin/esbuild docs/tools/export-circuits.ts --bundle --platform=node --outfile=/tmp/legomania-circuits.cjs
node /tmp/legomania-circuits.cjs > docs/circuit-catalogue.json
node scripts/measure-arcade-grid.mjs --json docs/route-arcade-grid-v7.json
node scripts/route-atlas.mjs
```

The [catalogue](circuit-catalogue.json) contains true world-space polylines, seam errors, corner heights, route hashes, checkpoints, on-road stunts and scenery stations. Maps simplify the plan to 1.5 m, and their height graph samples the road 161 times. A projected crossing alone does not prove clearance; the geometry test checks both road elevations, orientations and ribbon intersections.
