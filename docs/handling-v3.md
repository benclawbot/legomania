# V3 driving assist candidate

**Local candidate, not a claim of publication or a physical-phone playtest.**

The default human input path (keyboard, touch arrows, tilt and gamepad) records
`assist:true` on each 120-Hz tick. Uncheck **Settings → Steering assist** for
Classic. Input replay is deterministic, even if the player changed the option
mid-run. Rivals run on regular unassisted physics. No races use a precomputed
position path to move the player's car.

- A short steering tap ramps in; release and countersteer react faster. Heading damping keeps a straight-line correction from continuing to wind up. Steering into bends makes it easier to hold a line. There is no force toward centre on a straight that is 2.8 m off-centre.
- Road edges look ahead 0.22 s at the car's actual lateral velocity and add limited inward yaw torque; they never place the car at a target position. Strong wrong-way steering or an untouched wheel on a tight corner can still send the car off the track.
- Held throttle progressively eases before corners, with a speed/braking-distance envelope; caps and boosts on an open straight are unchanged. Gap, magnet and cannon sections do not trigger braking for bends behind them. A jump still needs the right entry speed.
- Braking overrides gas. A deliberate turn plus sustained brake enters a drift after 150 ms, avoiding accidental drifting when correcting while braking. The existing trick controls, charge tiers and release boosts remain.
- A thumb dragged off both steering arrows releases steering; sliding back onto either arrow resumes it. The narrow layout uses larger thumb targets. Touch auto-throttle is still optional.
- Assisted off-ribbon falls cannot repeatedly “land” on the infinite mathematical plane beyond the finite road. Existing input recordings keep legacy equations.
- Assisted and Classic time trials use the same existing medal thresholds and local-best slot; the same replay flag is recorded with a new assisted best. V1/V2 results are not deleted or relabeled. This is a local arcade game, not separate competition leaderboards. Against the original published author, the safe full-throttle fixture below does **not** automatically earn author on ten of the twelve courses.

## Evidence

On the same local machine all 12 author ghosts from public baseline
`66cf8c4ada7539875a898c6e1e51c3d9d6a09e07` were regenerated with that commit's
source and with this candidate. All 12 complete serialized ghosts matched
byte-for-byte: every input, 10-Hz world sample, checkpoint split and finishing
time. The regression suite also checks previous author times and medal targets.

The novice fixture reads a point on the visible road ahead from the driver's
pose, outputs only left/straight/right with full gas, waits for each reaction
interval, and **never** asks the author AI for an input. Each course gets a
65 s limit including restarts. This is a controlled handling comparison, not
a measurement of real players.

| Sampling and response delay | Classic | Assisted |
| --- | --- | --- |
| 5 Hz / 75 ms | 9/12 finished; 61 crashes | 12/12; 0 crashes |
| 4 Hz / 100 ms | 8/12; 57 crashes | 12/12; 1 crash |
| 3⅓ Hz / 117 ms | 3/12; 155 crashes | 12/12; 0 crashes |

The 5-Hz driver finished Breakfast Sprint in 16.153 s (no finish within 65 s
on Classic). The original author ghost remains 15.535 s. At 55 m/s on a straight,
a 75 ms steer tap followed by release displaced the car 0.43 m over 650 ms
instead of 2.46 m. Holding both gas and full brake from 40 m/s stopped the
assisted car in 26.6 m, down from 54.1 m. Straight-line J2 launch, flight and
touchdown on the same inputs were unchanged. No physical touch, gyro or handset
performance claim is implied.

Run: `npm test -- --run tests/handling.test.ts tests/audio-input.test.ts tests/sim.test.ts`.

## Circuit race revision

The new campaign uses explicitly closed, validated ribbon geometry. Routes from
older sprints and imported editor files without the circuit flag retain their
original one-run rules. Closed routes use a configurable 1–5 lap target (3
default). Each fixed tick integrates actual speed and slip, then crosses ordered
physical checkpoint gates and the connected finish seam. A seam consumes the
step's residual distance without changing the car's momentum; the same road
exists before and after the line. A missing/outside-road gate crashes the car
instead of awarding distance or a lap. A valid seam is also a recovery
checkpoint. Recovery restores the last gate of the current lap without
discarding completed laps or resetting the race clock.

Closed-route ghost samples contain both the local station and total distance;
checkpoint ordinals remain cumulative. Bot cache keys include the lap count;
lap event times are interpolated within the fixed step and durations sum to
the exact finish. Author/medal times and PB identity for new routes cannot be
compared to previous sprint times. Sprint-physics compatibility is defended
by archived original layouts in `tests/legacy-sprint-tracks.ts`, not by
mistaking the rebuilt campaign for the original sprint.

The dedicated `tests/circuit-sim.test.ts` suite checks ordered physical gate
crossings, seam continuity, checkpoint recovery on a subsequent lap, 1/3/5-lap
ghost variants, deterministic replay and all authored routes.

### Final calibrated circuit measurements

All 12 campaign circuits completed 3 author laps (36 laps) and 3 laps with the
independent full-throttle 5-Hz digital driver (36 more), without crashes. First
author laps took 116.80–125.85 s; all lap durations 114.28–125.85 s. The
assisted novice fixture took 337.71–371.89 s per complete three-lap race. The
tests inspect the actual car frame: every loop/corkscrew reaches inversion,
every wall ride becomes side-on while grounded, and every authored jump or
cannon gap reaches airborne clearance above the ribbon. Maximum consecutive
world-space position displacement remains below 2 m, including seam crossings.
This is repeatable solver coverage, not a human or handset playtest.

## Mobile save-size QA

The longer tracks make the original object-per-tick save design costly. A
deliberately exhaustive test generated all 36 personal-best slots (every
campaign route at 1, 3 and 5 laps) with the same assisted, reaction-limited
digital driver. It recorded 1,526,516 actual input ticks and 127,261 pose
samples with no crashes. Original uncompressed state represented about 149.7
MB of JSON. After preserving full input/pose values in the new codec, the
stored representation contains 8,413 exact repeated-input runs, 15.27 MB of
binary pose data, and 0.79 MB of JSON-sized metadata (about 16.06 MB total,
89% smaller). These are representative payload sizes, not on-device quota
measurements. On the local Node benchmark the live heap after GC was 73.5 MB
rather than 196 MB; structured clone fell from ~1.73 s to 16–115 ms. Actual
browser and mobile performance will vary. All 36 reconstructed PBs retained
their independent lap-count keys and deep-equal input and pose values.

`replayInputs(ghost)` streams every exact fixed-step input (including
assistance, braking, steering, stunt and respawn flags) without unpacking
every archived run. The existing uncompressed `Ghost.inputs` and
`Ghost.samples` save format still migrates. The renderer receives its normal
numeric pose objects; Float64 packing is an IndexedDB storage detail only.
Bursts of settings writes are coalesced while still committing the newest
revision. The versioned player-v3 save key is separate from the legacy player key: older builds retain their unchanged sprint snapshot on rollback. The old and new slots diverge if edited independently after migration.

Focused regression: `npm test -- --run tests/progress-storage.test.ts
src/game/progress.test.ts`. The test harness exercises asynchronous
IndexedDB-style serialization and coalescing; it is not a physical-phone
IndexedDB benchmark.

Reproduce the exhaustive storage measurement from the repository root with:
`./node_modules/.bin/esbuild docs/tools/verify-save-corpus.mts --bundle --platform=node --format=esm --outfile=/tmp/legomania-save-corpus.mjs && node --expose-gc /tmp/legomania-save-corpus.mjs`.
