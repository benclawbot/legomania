# Session, campaign and local records

`bootGame(root)` in `index.ts` owns presentation, pausing, input routing, runs, finish adjudication and disposal. The integration simulates at 120 Hz; the renderer receives interpolated poses and all events since its preceding frame. Physics time freezes at the crossing instant and stays frozen in the results screen. A restart from race, pause or results goes directly to zero without rebuilding the course or replaying the countdown. Hidden pages pause rather than banking simulation time.

**Guidance.** K1 is one click from the main menu. A small roadbook under the course name explains controls while stopped and calls upcoming bends, stunts and hazards. Desktop uses arrows/WASD. Android touch can use auto-throttle, steering zones or calibrated tilt. The options panel includes input remapping, graphics, sound, reduced motion and colorblind outlines.

**Progress.** The versioned `legomania-v2` IndexedDB stores settings, garage selections, per-layout personal-best input logs, 10 Hz ghost trajectories and earned medals. A session-only fallback warns once when persistent storage is unavailable. A changed layout does not inherit records or medals from an older layout. A slower/equal run never replaces an existing ghost; duplicate medals do not unlock worlds. The next campaign world needs two distinct medal finishes in the previous world. Finishes without a medal may still be personal bests. Party, editor, tuning practice and the attract-mode driver do not award campaign progress.

**Ghosts.** The PB is a locally recorded run, not a verified online record; there is no server or authentication. The next-medal **pace ghost** is the same course's bot trajectory time-scaled to the exact medal threshold, not a claimed physically replayed bot input log at that pace. The two ghosts have independent toggles. Checkpoint comparisons prefer the enabled personal best, otherwise the selected pace target.

**Party.** Two to four people pass one device. Each gets 90 seconds of simulated driving time across attempts. Menus, countdowns, voluntary handoff and finish screens don't consume this budget. At a tied best millisecond, the scoreboard declares a tie. A non-finisher cannot beat a finisher.

**Daily.** A UTC date seeds a fresh route. Course validation and real bot certification both run before the daily course is offered.

**Editor.** Partial tests start at the selected block but cannot certify a share or earn an author time. A full course completion passes the physical finish time to the editor on return. If imported or certified creator time exists, it is used for the editor’s medal comparison. Tune-panel test times cannot certify.

**QA.** Open with `?qa=1` only for testing. The user-facing source includes a deliberate deterministic test driver in this mode, never in ordinary play. The mode is memory-only, or use `?qa=1&persist=1` for a separate QA IndexedDB namespace. `window.__legomania.state()` returns snapshot + render diagnostics. `.step(n)` sends the same bot InputFrame stream into ordinary production ticks and callbacks. `.runBot('K1')` selects a campaign course and completes it through those same race/finish/persistence paths; it does not assign a time or teleport the car. `.flush()` waits for saves. Pure unit coverage: `src/game/progress.test.ts`.

The isolated QA URL also offers a collapsible, accessible **QA bench**. Choose one of the twelve tracks (or the current daily, party or editor test) and use **Drive bot to finish** or **Advance to mid-route**. The latter holds the camera after the bot actually reaches half of the route; **Release to drive** returns to real-time input. The QA report shows the physical finish clock, ordered checkpoints, route distance, local QA PB and medal, draw backend and triangle counts. No bench, unlock bypass, or QA profile data is available on a normal player URL.

Observed real browser scenarios, outcomes and remaining hardware limits: [BROWSER-QA.md](./BROWSER-QA.md).
