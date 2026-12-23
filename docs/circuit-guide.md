# Brick Festival circuit guide

Every Festival campaign race starts, laps and finishes at the **same physical gate**. The standard race is three laps. A vertical loop is a separate feature: the car actually climbs the road, drives upside down and comes back to level, not just through a decorative hoop.

![Festival art direction](festival-art-direction.webp)

## The twelve venues

Times below are **simulated driving times**, not timers attached to the game or phone FPS measurements. The deterministic author driver uses normal steering, throttle and brakes at a fixed 120 Hz. Lap one starts from rest; laps two and three are flying laps. Every listed lap crossed all ordered checkpoints without a crash.

| Venue | Distance/lap (km) | Gates/lap | 3 measured lap times (seconds) | Rideable magnets, in race order |
| --- | ---: | ---: | --- | --- |
| K1 · Syrup Speedway | 7.83 | 6 | 118.2 / 115.7 / 115.7 | loop, wallride, corkscrew |
| K2 · Jam Jar Junction | 7.70 | 6 | 120.1 / 117.6 / 117.6 | corkscrew, corkscrew, wallride |
| K3 · Toaster Rocket GP | 8.16 | 7 | 125.8 / 123.3 / 123.3 | loop, wallride, loop, corkscrew |
| Y1 · Sandcastle Ribbon | 7.79 | 6 | 118.0 / 115.5 / 115.5 | corkscrew, wallride |
| Y2 · Timberline Bowl | 7.82 | 6 | 120.0 / 117.5 / 117.5 | loop, wallride, loop, corkscrew |
| Y3 · Dinosaur Quarry | 8.01 | 7 | 124.0 / 121.5 / 121.5 | wallride, corkscrew, loop |
| A1 · Moonfan Observatory | 7.72 | 7 | 116.9 / 114.4 / 114.4 | corkscrew, wallride, corkscrew |
| A2 · Cannonball Constellation | 7.97 | 6 | 121.2 / 118.7 / 118.7 | loop, loop, corkscrew |
| A3 · Orbital Switchyard | 8.05 | 6 | 124.0 / 121.5 / 121.5 | wallride, corkscrew, loop, corkscrew |
| B1 · Bubble Boardwalk | 7.65 | 6 | 116.8 / 114.3 / 114.3 | corkscrew, wallride |
| B2 · Rubber Duck Regatta | 8.11 | 7 | 122.8 / 120.3 / 120.3 | loop, wallride, corkscrew |
| B3 · The Big Drain | 8.15 | 6 | 125.0 / 122.5 / 122.5 | loop, wallride, corkscrew, loop |

The existing drivetrain reaches about 70 m/s before boost, so real two-minute laps need **7.65–8.16 km** of road at this pace. The twelve measured routes run from **114.283 to 125.846 seconds per lap**, without artificially reducing the computer driver's top speed, padding the clock or teleporting at the seam.

## How the geometry works

- The source is twelve different, authored footprints in [tracks.ts](../src/data/tracks.ts). On an integer tile grid, each bend's construction lines are filleted using its own radius. A sweeping bank might use 112 m while a technical junction uses 32 m. Transfer straights repay a vertical loop's signed sideways exit on the following perpendicular leg. The final leg must land exactly at the start; it is never stretched or filled in.
- The 16 m road is sampled by arc length in a shared forward/right/up frame. The same surface and width drive the ribbon, car, camera and checkpoint placement, including through each inversion. Terrain terraces rise and fall in 6 m steps; jump gaps are explicitly not ground. Each festival loop has a 32 m lateral separation between approach and return.
- Six or seven ordered checkpoints protect each lap. There is a long, level opening grid and a clear final straight. Only a physical match at the same position, direction and bank can count as closure. The compiler rejects open circuit blueprints, no-checkpoint submissions, insufficient run-up and road overlaps. In addition to centreline clearance, a signed-width triangle intersection check handles composite roads and banked decks; it ignores neighbouring strips while checking the distant arms of the same stunt.
- Legacy `ST … FN` workshop sprints keep their old semantics. Adding an FN tile is not sufficient to turn one into a circuit. Authored blueprint suffixes select a radius in tiles (e.g. `BL:5`), a mirrored full roll (`CORK:-1`) or sideways helical lane shift (`LOOP:-2`). The daily circuit remixes a complete venue with stable UTC-seeded hazard and roll variation.

## Maps and reproducibility

The [machine-readable catalogue](circuit-catalogue.json) includes the actual plan-view polylines, milestone coordinates, bounds, altitude-sensitive stunt properties, lap timing, gate and landing totals. Each polyline uses world X/Z in metres, simplified within 1.5 m. A plan view can't distinguish a loop's upper and lower deck heights; the driving geometry does.

Run `npm test -- tests/track.test.ts tests/circuit-geometry.test.ts` to repeat geometry checks. To write a fresh catalogue using this checkout’s simulator:

```sh
./node_modules/.bin/esbuild docs/tools/export-circuits.ts --bundle --platform=node --outfile=/tmp/legomania-circuits.cjs
node /tmp/legomania-circuits.cjs > docs/circuit-catalogue.json
```
