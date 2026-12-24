# Track Workshop

Enter **Track editor** from the title screen. A closed rookie circuit is ready to drive; **New** starts a clean, undoable blueprint.

- Start from any of the twelve full-size campaign templates or the rookie circuit. All geometry is editable, and undo restores the prior blueprint.
- Choose a piece by tapping it on the board or in the ordered strip. The mint socket shows where the next piece attaches. The ordered catalogue includes every track code.
- Drag or orbit to inspect the three-dimensional path; pinch/scroll to zoom, Shift-drag to pan. **Fit** restores the initial camera.
- **Stamp into straight road** adds a corkscrew, a twin vertical loop, a boosted jump, a raised deck, or a banked double apex on an uninterrupted 4–13-tile run of straights. The replacement returns to exactly the same port: adjacent road, other sectors, checkpoints and the finish never move. Unsafe clearances are rejected without touching the draft. Undo restores the original.
- **Flip** changes direction of paired turns or vertical ramps. **Bend entry** rotates the selected piece *and its successors* while inserting a genuine connecting 90° bend. **Rotate 90°** rotates the fully connected track without inserting road. A course with broken connectors or inadequate jump approach stays undriveable until repaired.
- Delete a piece, Ctrl/Cmd-Z to undo, Ctrl/Cmd-Shift-Z or Ctrl/Cmd-Y to redo. There are 100 history steps. Select previous/next with [ or ], and press R to rotate the blueprint.
- T tests from the selected piece. Shift-T tests from the start. Return from pause/results to the same workspace and camera. Only an untuned completed run *from the start* permits sharing.
- **Share / Import → Get share code** stores a one-lap author time and a versioned, compressed piece dictionary (including radius/handedness) in an offline base64url code starting with LM2 for closed circuits or LM1 for historical sprints. Paste a code and press **Load course** to validate and import it; import is undoable. A tiny copy checksum diagnoses truncation or copy errors, not ownership. Shared times are creator-reported, not a network leaderboard. Re-sharing from this device requires completing a full run here.
- Drafts use a local versioned snapshot; a failed save leaves the current session usable, with an on-screen warning. A full or disabled clipboard falls back to manual copy.
- Editor limits: 640 pieces in a closed circuit, 192 in legacy sprint mode, 40 Unicode code points for titles, one start gate, one finish gate. The block/path validator uses the same geometry as the game and reports individual block errors.

The blueprint renderer is a self-contained canvas projection of the actual track samples; no image assets, workers, or external services are used. To validate its pure model, format and simulator integration, run `npm test -- tests/editor.test.ts`.
