# Design decisions

- Name changed from STUDSTORM to **Legomania** at the user's direction.
- Maintain original toy-brick art, including procedural stickers and original driver characters; no downloaded assets. The title does not indicate endorsement.
- Custom car and driver geometry is cosmetic only: an unchanged chassis, wheels, collisions and physics preserve competitive fairness across all configurations.
- Grid courses compile to continuous sampled surfaces and explicit gaps; render and physics share the same geometry, heading and local frame.
- Deterministic physics advances at 120Hz and the bot supplies the same InputFrames as a player. Ghost splits and medal times derive from the actual simulation, not hardcoded finish times.
- Daily challenges are deterministic from UTC dates and only offered following validation and bot certification.
- Browser-local IndexedDB saves with session fallback. No backend, account, monetization, or network leaderboard.
- Software rendering fallback is designed for environments without WebGL2, avoiding an unusable black screen. GPU/mobile performance is not inferred from CPU tests.
