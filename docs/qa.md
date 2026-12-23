# Verification checkpoint

All times are simulation output, not prerecorded values.

## Browser walkthrough (managed Chromium, software Canvas perspective fallback)
- First menu and World Tour open; inputs, countdown, pause, reset/instant retry, camera views, configurable key mapping, daily course, and party handoff exercised via actual UI.
- K1 author-medal race: 15.535s, two checkpoints, 738m; all 12 campaign courses driven to finish through the QA bench's actual fixed-step bot and game-controller finish path. QA campaign achieved 12/12 medals and survived a reload. No app-origin JavaScript errors were observed; browser extension diagnostic errors are unrelated.
- Track editor: authored ST–S–CK–S–FN (80m), completed with real keyboard input in 3.124s, shared and reimported exact layout/time. Partial checkpoint run in 1.404s does not certify an author time; invalid version rejected without overwriting draft.
- Brick Lab: loaded Rocket GT, added wedge, rotated 90°, moved x=0.5, set rocket sticker and color, undo/redo; loaded Space Ranger driver, set star sticker; saved, returned to garage, reloaded and observed the customized car and character/decorations in the actual game. 
- Instant retry switched straight to active driving, observed timer 0:00.225 on refreshed UI.
- QA browser is managed desktop Chrome without WebGL2. Physical Android speaker, touch, tilt sensor, actual GPU frame rates and first-time human playability have not been measured.

## Simulation results

See `simulation-metrics.json` for measurements. 100 K1 deterministic input-log replays, 12 complete bot races (0 crashes), keyboard-quantized K1 16.206s. 0–50 m/s in 3.4833s; average headless simulation restart 0.0017ms. These are not end-to-end application performance measurements.

## Audio

Native WebAudio/PCM verification: four worlds × 44.1, 48 and 96 kHz = 12 stereo renders, peak 0.43–0.55, no clipping/nonfinite samples, distinct world PCM, mute = exact digital silence. See tests/audio-measurements.json.

## Known verification limitations

The authored Playwright suite is checked in for repeatable CI; this environment's browser is controlled via managed browser tools rather than a local Playwright browser installation. Physical Android, desktop GPU FPS and first-time human acceptance gates remain open. Do not interpret software-render fallback draw counts as GPU draw calls.

Final source additionally includes exact 120Hz checkpoint event timestamps in personal and author ghosts, avoiding rounding differences in identical replays. Subsequent device-local QA verified a real custom car with seated driver, working decals, and no painter-order occlusion after adding a perspective-correct depth buffer. All 71 unit/simulation/editor/audio/render tests passed, plus the actual managed-browser walkthrough. Four separate in-engine native Canvas captures are in docs/screens.

Public smoke test: real keyboard acceleration reached 180 km/h and the first checkpoint in 4.275s. That live check exposed reversed corner chevrons; the follow-up corrected both left/right (flat and banked) arrows, now covered by a 72nd geometry regression test.

## Brick Festival V3 release checks (24 Dec 2026)
- 140/140 automated tests in 16 suites, strict TypeScript and production Vite build passed.
- Twelve sampled, validated physical closed circuits: 36 author laps (114.283–125.846 s each); all 36 assisted digital-input laps complete, zero crashes. 180 rival races / 540 AI laps complete without crash or DNF; independent 1/3/5-lap clocks and full-lap timing preserved.
- 42 seeded future daily courses completed without crashes. Track workshop supports all twelve editable full-size templates, 640 closed-route pieces, LM2 format plus unchanged legacy LM1 compatibility; exact closed seam validated.
- Managed browser tested actual rival flow, three-lap solo, separate one/five-lap PBs and ghosts across reloads, 401-piece template load/undo, 489 m rookie one-lap creator certification and LM2 import. Menu inspected at desktop, 390×844 and 844×390, including keyboard focus/navigation. Game source is unchanged by test-only QA actions.
- Native ES3/WebGL2 and Canvas fallback: all twelve tracks rendered. Actual twelve varied game captures include magnetic stunt traversal, airborne jumps and camera modes; GI toggle comparison is same-scene; fixed optical camera clearance across loop/corkscrew/wallride. See RENDERING.md and native-render-metrics.json.
- Native audio: 13 original sample-based console-style scores, 16 isolated event SFX, 12 mixed-rate tests; no clipping and exact digital silence when muted/paused. See audio/README.md for source/license details.
- Legacy saves stay intact under the old key; new circuit records use versioned compact pose/input storage. All 36 simulated record variants round-tripped losslessly.
- Physical phone performance, physical controller orientation/tilt and physical speaker output were not verified. Concept hero artwork is intentionally labeled; actual screenshots are not the concept image.

### Final compatibility-renderer fix
The owner identified that the managed Chromium grid frame was missing the polished road appearance. The final build adds a depth-masked second mirrored scene pass to Canvas, material texture/shadow cues and softer wide boost tails. Both real WebGL2 and Canvas now show distinctive glossy road reflections, with reflection disabled on inverted ribbon surfaces. All 12 native GPU and 12 Canvas regression scenes and 13 rendering tests passed; normal managed browser grid retested with clear gantry/barrier/car reflections and no app failure. Physical Android FPS remains unverified.
