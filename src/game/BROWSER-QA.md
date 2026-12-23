# Race UI and modes: managed browser validation

Dec 23, 2026. Tested the player URL and separate in-memory QA profile on the same live Vite application. QA driving feeds the real fixed-step controller; no clocks, checkpoints or medals are assigned. Normal player tests used actual UI controls and keyboard input.

| Scenario | Observed outcome |
|---|---|
| First session / campaign | One click from Start racing to a K1 countdown. Kitchen's 3 tracks available; other worlds locked. K1 displayed 738 m and 2 checkpoints, author 15.535 / gold 16.467 / silver 17.865 / bronze 20.195 s. |
| Controls | Held W produced 24 km/h. Switched camera, paused countdown at zero, remapped Accelerate to Z and restored default Up. Esc twice during a run paused at 9.958 s then returned to the race HUD. |
| Recording a PB | A delayed start followed by the real bot crossed 2/2 checkpoints in 17.643 s; the UI awarded silver, showed 1.176 s to gold and enabled the personal-best ghost checkbox. |
| Ghost combinations | With both enabled, the mid-route HUD at 369/738 m selected the PB split (−2.101 s in the initial build). With only the medal ghost enabled it selected the named medal target; with both disabled it showed no split. Testing revealed a 0.007 s discrepancy for duplicate bot runs, fixed by recording exact 120 Hz checkpoint event times. Older ghosts use their 10 Hz pose samples as a fallback. |
| Hotseat | A four-person session accepted an edited name, moved to driver 2 after a voluntary turn end and showed no false winner when everyone had no finish. Two drivers then completed Jam Session in 15.255 s each; both best times were preserved and the scoreboard announced a tie. A party finish did not create a K2 campaign PB/medal. Tied rows now share the same displayed rank. |
| Daily | The UTC 2026-12-23 route measured 882 m, offered 2 checkpoints, and finished in 17.882 s for the author medal. The daily PB did not raise the campaign medal count. The daily result now links to its own course and main menu instead of offering a duplicate “next track” action. |

Canvas perspective fallback was active on this managed device. These checks do not establish real-phone, physical gamepad/tilt, GPU, FPS, or new-human-driver pass rates. The sampled browser error log had no game errors.
