# Legomania Festival — arcade soundtrack and SFX

## Original N64-era arcade soundtrack (revised after listening feedback)
Thirteen separately authored, looping 16-bar scores use a late-1990s console-style **sampled instrument bank**, not 8-bit bleeps. The compositions have individual chords, rewritten melodic phrasing, tempo, groove, section/bridge variation and instrument assignments. Digital electric-guitar, sampled bass and acoustic drum-kit attacks, real piano, brass, strings and flute are combined with original multi-operator FM, tonewheel organ, warmed ensemble pads and sub-bass. A full kick/snare/hi-hat groove is present at all speeds; faster races add extra recorded cymbals and syncopated snare/kick fills. Each score has long stereo string/pad harmonies, fuller melodic phrases and controlled N64-style stereo room; speed affects drum layers rather than simply pitching up the song. `src/audio/score.ts` is the editable score. The menu theme plays only in the menu. Race soundtrack selection uses the course ID; editor/daily routes fall back to their world theme.

### Actual recorded instrument bank (not pre-existing songs)
15 selected individual recorded instrument hits are embedded as local 32kHz 16-bit PCM, made from creator-maintained CC0 libraries. These are actual acoustic/electric recordings, not raw oscillators dressed up as instruments; there are **no imported melodies or existing game soundtracks**. Each file is listed at its exact upstream commit, with source/output SHA-256, original note and actual measured pitch basis in `src/audio/music-provenance.json`; `create-music-bank.py` rebuilds the bank. All samples are lazy-decoded after the first audio-unlock gesture and shared among the 13 tracks.
- [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums) — Versilian Studios & Karoryfer Samples; Austin McMahon, performer. CC0. Eight single hits: close kick, close snare, closed/open hi-hat, high/low tom, crash, ride.
- [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) — Versilian Studios / Sam Gossner and credited sample contributors, CC0; three individual trumpet, flute, violin-section notes.
- [Versilian Community Sample Library](https://github.com/sgossner/VCSL) — Versilian Studios and contributors, CC0; Kawai grand piano note.
- [Electric Bass Guitar YR](https://github.com/freepats/electric-bass-YR) — Andrea Biasior (Yamaha RBX bass guitar), edits Roberto / FreePats, CC0; finger and pick attacks.
- [Emilyguitar](https://github.com/sfzinstruments/karoryfer.emilyguitar) — Karoryfer Samples (D. Smolken), CC0; real electric-guitar sample shaped through original soft saturation and cabinet-like filtering.
Original upstream CC0 notices are preserved here. None of those projects' source code, character artwork, UI or songs is bundled.

| Course ID | Song | BPM | Arrangement |
|---|---|---:|---|
| K1 | Breakfast Grand Prix | 148 | sampled brass, picked bass, electric guitar |
| K2 | Strawberry Shift | 145 | tonewheel funk, picked bass and guitar |
| K3 | Toast to the Limit | 158 | electric guitar lead/ FM bridge and piano rock |
| Y1 | Sandbox Skyline | 138 | sampled piano and electric-key arpeggios |
| Y2 | Timber Turbo | 153 | jungle-like groove and bright brass |
| Y3 | Jurassic Dragster | 159 | galloping minor-key FM/guitar |
| A1 | Lunar Slipstream | 152 | recorded flute, FM bell, airy pads |
| A2 | Rocket Relay | 155 | melodic brass anthem with pads |
| A3 | Terminal Velocity | 160 | urgent modal FM and motoric organ |
| B1 | Soapstream Samba | 141 | swung flute and organ |
| B2 | Duck Parade | 149 | sampled piano and ska-like brass offbeats |
| B3 | Drainstorm Finale | 156 | minor-key arcade finale |
| Menu | Pit Lane Party | 124 | piano and organ pit-menu theme |

## External sound effects
Selected published sound-effect designs and their author-rendered samples are by **Sandra (sindriax)** from [blip8 sounds](https://sindriax.itch.io/blip8-sounds), licensed **[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)**. The [author repository](https://github.com/sindriax/blip8-sounds) also explicitly licenses the sound generator and its outputs CC0. The license excludes character and brand art, which is not used. See the original [license at the pinned commit](https://github.com/sindriax/blip8-sounds/blob/a88f04fa69575eab80f16b8f61cf69a567d7f1e2/LICENSE) and the copied license text alongside this README.

Direct Kenney downloads were blocked by HTTP 403 in the build environment. We switched to this directly verified CC0 creator pack; no unverified mirror or preview assets were used.

The 181 original WAVs were rendered locally using the downloaded, reviewed [author generator at commit a88f04f](https://github.com/sindriax/blip8-sounds/blob/a88f04fa69575eab80f16b8f61cf69a567d7f1e2/generate.py) and its pure Python library blip8 0.1.0 (MIT-licensed build-time synthesis library, not shipped). The wheel, generator and license were hashed. Only 19 selected source WAVs were processed; two additional continuous loop buffers are original audio design. `src/audio/create-sfx-bank.py`, `src/audio/sfx-provenance.json` and `src/audio/sfx-data.ts` preserve exact derivation, source paths, original WAV hashes, sample count, resulting PCM hashes and local runtime payload. In addition to the SFX, the separately credited CC0 one-shot instrument bank above is used; no third-party composed music is part of the game. No external requests from the audio engine are needed; all 21 PCM effects are embedded in the game bundle.

### Selection and actions
- jump and spring: clear upward retro pitch curves (`player/jump_classic.wav`, `player/jump_high.wav`)
- landing: downward triangle thumps, with hollow plastic clacks and velocity-scaled body resonance (`player/land_2.wav`, `player/land_3.wav`, `footsteps/step_wood_1.wav`, `footsteps/step_metal_2.wav`)
- collision/brick/cannon: separate impact voices, layered crumbly retro debris and plastic clacks (`player/hurt_hard.wav`, `explosions/explosion_mid.wav`, `explosions/explosion_small_crunched.wav`, `character/big_impact.wav`)
- boost and drift charge: whoosh and rising power-up (`player/dash_2.wav`, `pickups/powerup_major_fast.wav`)
- checkpoint/lap/perfect: distinct short pings and sparkle (`pickups/coin_fat.wav`, `ui/confirm_high.wav`, `pickups/gem_2.wav`)
- menu/ready/go: short arcade feedback (`ui/blip_mid_short.wav`, `alerts/countdown_tick.wav`, `alerts/countdown_go.wav`)
- toy hazard: bubbly chirp (`water/bubble_2.wav`)

## Mix and reliability
Source PCM was resampled with anti-alias filtering to 22.05 kHz mono, DC trimmed, gently softened, normalized and faded to avoid discontinuities. Car body and tire layers are continuously running, crossfaded-loop samples whose pitch and amplitude follow speed/slip/suspension. They are never recreated at frame rate. Two existing phase-continuous motor oscillators remain; road noise and boost air have independent smooth controls. Chassis contact is triggered by abrupt lateral velocity near an outer kerb or suspension jolt with a rate limit. Wheel rubbing and body sounds fade airborne. Sampled strings, piano, electric instruments and drums are layered with longer per-voice gates, independent gain from SFX, stereo filtered room convolution, bounded scheduling lookahead, master compression and a final soft-knee peak safety ceiling. Landing, collision and body thumps layer real kick/tom recordings under the original CC0 game-effect cues. No microphone, Bluetooth, telephone routing, audio-capture stream or third-party network is used.

## Tests
`npm test -- --run tests/audio-input.test.ts` exercises all 13 scores, 21 decoded bank entries, distinct assets and seam checks; `tests/audio-native.mjs` optionally verifies actual Web Audio nodes against native OfflineAudioContext. It renders twelve mixed 44.1/48/96 kHz tests, all 13 soundtrack cues, 16 isolated simulation event effects, >50 m/s drum layer, zero-volume digital silence, pause fade, duplicate event deduplication and a complete song loop. Native DSP uses separate dev-only node-web-audio-api 2.3.0. Results in `tests/audio-measurements.json`. Physical Android output / actual handset loudspeakers remain unverified.
