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
