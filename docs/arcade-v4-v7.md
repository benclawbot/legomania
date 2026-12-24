# Contact-enabled arcade exhibition slice (V7)

This slice starts from public V3 commit `369cb017fe325fd717ab59a1a7c147066ad7b2d6`.
It is an original rebuild, not a recovered local V4 workspace.

**Race Rivals** now opts into an interactive 120 Hz exhibition mode. The
ranked solo time-trial solver, old recorded frames, checkpoints, route grammar,
time records, ghosts, and standard no-contact RivalRace API are unchanged
unless a caller explicitly requests arcade behavior. No features award
artificial distance, finish times or a hidden catch-up speed multiplier.

- Steering + brake engages a quicker drift, with a small measured release
  boost and less lost forward speed. The ordinary brake remains a normal
  brake outside a drift.
- Use a short physical hop (Space, controller A or HOP). The solver launches
  and lands on the actual ribbon, and refuses an optional hop if it would
  skip a checkpoint or conflict with an inverted/stunt section.
- Pick up visible lane-based turbo, shield and brick-trap boxes. Hold one
  at a time; use it with F, controller X or the labeled mobile button.
  Turbo feeds the existing boost acceleration, Shield absorbs contact for
  4.75 seconds, and Trap leaves a visible short-lived obstacle behind.
- Cars can bump and trade momentum or move into an adjacent lane. Stunt and
  airborne sections stay passable; contact never teleports a car past a gate.
- Roadside brick crates break on contact, reward a brick count and give a
  small physical boost for every third smash. Pickups and crates respawn
  after time, and traps expire. Returning/restarting resets every object.
- The existing effects bank supplies feedback. No new audio was generated
  or fetched.

The renderer-facing `arcadeObjects()` structure carries the same station and
lateral coordinates used for collection and collision, with inactive objects
omitted from view. The game supplies a compact held-item, brick and shield
HUD and explicit keyboard/gamepad/mobile controls. The existing key remapper
includes the two optional bindings. No touch controls appear in ranked TT.

Validation: `vitest run tests/arcade.test.ts` covers actual pickup effects,
shield protection, momentum transfer, hop clearance, crate rewards, drift
charge and twelve complete contact-enabled circuits, each raced with four and
six cars. A further test checks multi-lap standings and reset across all four
worlds. These are deterministic game-physics checks, not a claim of physical
mobile graphics performance or a human playtest.
