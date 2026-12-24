# Legomania V7 integrated release gates

V7 continues the public V3 experience. The original request is to substantially close the identified fun and visual gaps with the 2K Drive gameplay reference. This is an original browser game, not an assertion of AAA parity or a licensed recreation.

| Gate | Acceptance condition | Evidence before publish |
| --- | --- | --- |
| V3 preservation | All 12 route selections, daily/solo/party, editor, custom builds, old saves and menu controls work | Legacy unit tests; real browser entry and controls; records keyed to exact layout |
| V4 race | Responsive drift charge/boost, hop, rear/body contacts, pickups (turbo, shield, traps) and smashable visible objects | Real simulation and renderer; 4/6 driver finished races; no new ranked solo rewards |
| V5 route | 12 closed, differentiable long loops, continuous bank/inversion and grade separation; ~2 minutes per lap | Full geometry, actual novice/author/rival driving, all route images; edited closed circuits valid |
| V5 visual | Vivid glossy bricks, car/environment reflections, ground contact, detail, recognizable landmarks, boost effects | Native/actual renderer comparison in multiple environments and both render paths as available |
| V6 adventure | Connected explorable world, territory-appropriate surface/vehicle mode, pickups/challenges/progress | Reach and complete actual gate/demolition/water/jump challenges, keyboard/touch/gamepad paths |
| V7 career | Five cups, true points from finished race, saved round/cup, unlocks; no duplicated rewards | Multiple real cup round results, reload, persistence, old records unchanged |
| V7 workshop | Editable car/character templates, adjustable bricks, color and decal variants, saved reusable build | Actual editor flows, mobile controls and validation |
| V7 network | Same-origin invite rooms, scoped seat tokens, synchronized starts, remote state, casual finishes, bounded TTL and shared collectibles | Independent HTTP clients/server adapter, integrated two browser clients if available and actual hosted D1 smoke |
| Packaging | Clean compile, tested exact build, D1 migration/Worker bundle valid; GitHub and Site synced | Reproducible build and exact public asset checks |
| Mobile | Responsive portrait/landscape, fullscreen where browser permits, existing sound on, easy controls | Actual browser checks; no handset FPS claim without a physical measurement |

Status: rebuilding from exact public V3 following a cloud workspace reset. No V7 work is deployed yet. Record results as they are observed, not predicted.

## Integrated results

- The rebuilt base was exact public V3 (369cb017). The original unit suite passed 140 tests before changes. Integrated V7 source was rebuilt after each merge, and durable source checkpoints were retained.
- Circuit geometry and preserved archives: 36 actual author laps (117.521–128.782 s), 36 assisted beginner laps and 540 non-contact AI laps with all checkpoints and no crashes. Separate contact-enabled full exhibition matrix: 36 three-lap races, 216 entrants, 648 completed laps, no DNF. Distinguish the two solver modes; no actual human lap or phone speed claim.
- Native Mesa/WebGL2 and Canvas compatibility checks on every updated route, measured live road-reflection and GI toggle effects, car exhaust and arcade object visibility (reports in [GPU](v7/render-gpu.json) and [Canvas](v7/render-canvas.json)). [Actual native renders](v7/render-comparison.jpg) show improvements, not an AAA quality or physical-phone performance guarantee.
- Actual managed Chrome software-rendered QA: title, championships, all three Syrup Cup rounds through real 120 Hz solver using the visible QA controls, settled score (45 points, 125 XP), Backyard Cup unlock. Free drive entry, map, fast travel to Harbour Sweep, actual boat form and pause/return verified. Open-world tests also cover every activity, all prisms and a continuous cross-district drive in all forms.
- Two actual browser clients in a local Worker/SQLite room joined by code, readied, saw the shared start and rendered each other's car. The accelerated QA finish was correctly rejected as faster than the server's elapsed time; a retry/status indication was added. Independent production-client and HTTP tests run real accepted finishes, scoped token boundaries, shared collectibles and TTL. Hosted D1 smoke will be performed separately after deployment.
- Existing audio assets and music were retained; no new audio was composed or generated for this release.
