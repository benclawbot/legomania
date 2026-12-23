# Design decisions

- Name changed from STUDSTORM to **Legomania** at the user's direction.
- Maintain original toy-brick art, including procedural stickers and original driver characters; original generated visual assets; externally sourced CC0 sound effects are credited separately. The title does not indicate endorsement.
- Custom car and driver geometry is cosmetic only: an unchanged chassis, wheels, collisions and physics preserve competitive fairness across all configurations.
- Grid courses compile to continuous sampled surfaces and explicit gaps; render and physics share the same geometry, heading and local frame.
- Deterministic physics advances at 120Hz and the bot supplies the same InputFrames as a player. Ghost splits and medal times derive from the actual simulation, not hardcoded finish times.
- Daily challenges are deterministic from UTC dates and only offered following validation and bot certification.
- Browser-local IndexedDB saves with session fallback. No backend, account, monetization, or network leaderboard.
- Software rendering fallback is designed for environments without WebGL2, avoiding an unusable black screen. GPU/mobile performance is not inferred from CPU tests.

## V3 user revision
- Make the world more visibly constructed from colorful original plastic toy bricks, not generic solid-colored blocks. Keep public game and original assets.
- Add deterministic and disableable player assist as a recorded input attribute, rather than replacing the legacy solver or deleting established records.
- Rival mode is separate from medal time trials. AI opponents follow the same fixed-tick track and input simulation; distinguish race results from ghosts.

## Brick Festival v3
- Twelve measured full circuits replace original campaign sprints; archived sprint records are preserved, not compared to circuits.
- Closed routes use one shared start/finish seam, ordered checkpoints, real physical magnetic loops and elapsed timing, not a distance/time multiplier.
- The reference art is labeled concept art; game renders use actual geometry. Static directional irradiance samples real authored geometry; local dynamic boost lighting and contact AO are distinct from GI.
- All 12 stage themes and a menu theme are original 16-bit-style compositions; retro CC0 effects have source and license provenance in docs/audio/.
