# Rendering the Brick Festival

The banner is art direction. The [circuit gallery](../README.md#actual-game-renderer-all-12-tracks) is rendered with the actual game code. The planar-reflection pass, bounced lighting, plumes, cars and scenery all run on the device; the game does not stream scenery pictures.

## One circuit, two renderers

Both backends consume the same physical three-dimensional ribbon, sampled bank and up vector, original stage pieces, moving hazards, car builds and steering camera. The GPU interpolates the real cross-section normals across triangles. That removes sawtooth lighting on the corkscrew and the underside of a vertical loop without smoothing away the road's real shape. The chase camera samples ahead across the physical lap seam. The Canvas fallback still drives upside down, honors depth, draws real buildings and decals, and animates the plume from each nozzle.

* **WebGL2:** procedurally bevelled and instanced toy pieces; separate clearcoat, rubber, and metal materials; high-dynamic-range studio lighting prefiltered once for glossy highlights; local and directional shadows; a hue-preserving output curve. High quality uses a capped render resolution, approximately 60 m spatial chunks, frustum/distance culling and eviction of old GPU buffers. Scene geometry and the GI field only build when changing track.
* **Canvas:** perspective and inverse-Z software rasterization including texture depth; the same static directional light field, simplified per-surface shading, a bounded screen resolution and geometric boost shells and sparks. No hardware shader or planar-mirror dependency. This is an intentional visual downgrade, not a different course or traffic simulation.
* **High-quality road reflection:** a small projected render of nearby *actual scenery*, obliquely clipped to the local road. The projection is reused between refreshes, limited to a nearby approximately planar patch, roughened and weighted towards the brightest highlights. It is disabled on magnetic stunts, steep banks, while no close road exists, and in low quality. That prevents spill across another deck or a projection underneath an inverted car. Sunlight, real fixture lights and the live local boost lights also contribute highlights. This is not a full-scene ray-traced mirror.
* **Boost:** the pair of broad white-hot / cyan nozzles follows the actual body quaternion at local (±0.63, 0.602, −2.295) m, including upside down. One instanced GPU draw combines animated crossed shells, filaments, nozzle flares and advecting sparks for all visible boosted vehicles; the road near an exhaust is a receiver of its finite light. A stopped/inactive jet is not rendered. Real opponents use their own boost state. Reduced motion slows the effect. User-built bricks, drivers and stickers remain on the original chassis.

## Real first-bounce global illumination

At stage load, the engine voxelizes substantial real coloured components and samples the real road triangles (including the elevated ribbon). A sparse set of 26 deterministic spherical directions at every probe finds the first surface or the physical baseplate. Its linear albedo, orientation and visibility to the directional sun determine the outgoing energy. Six separately cosine-integrated RGB lobes encode the direction from which that bounced light reaches a receiver. Open sky is handled separately, not treated as a coloured reflecting object.

The six lobes share a 3×2 atlas of 3D volumes. WebGL samples them trilinearly using the actual world position and surface normal. Repainting a wall changes the resulting colour bleed; adding an opaque roof changes the transfer. No ray tracing or scene-wide rebake happens during driving. The field approximates static geometry, uses one bounce, and omits moving occluders and higher-order bounces. It is not ambient occlusion relabelled as GI.

| Reproducible release check | Result |
|---|---|
| All 12 real WebGL2 scenes, 1120×630, fixed race camera | 16,236–16,560 probes/circuit; 389,664–397,440 bytes; 422,136–430,560 bounce rays; 72–134 ms bake on the QA computer |
| Fixed-pose GI toggle | Visible colour differences on 22.4–49.8% of pixels across the 12 samples, with unchanged camera, geometry, paint, key and exposure |
| Player jet only, independently boosted opponents unchanged | 5.8–6.2% changed pixels; moving only its clock changes ≥2.47% of the image including the other live jets |
| All 12 no-WebGL scenes, 480×270 | 3 active jet pairs in every comparison, 21,204–24,967 submitted software triangles at these views |
| K1 low quality, native software GL, 720×405 | 92 GPU draw calls, 147,426 triangles at this test pose; no planar reflection. Median 28.3 ms over the final 18 moving frames, including GL completion |

The native GL runner used **Mesa llvmpipe** on the development computer. Its frame times include synchronization and are **not** performance results from a discrete GPU or physical phone. There is no claim that every device sustains 60 fps. The high-quality capture had 30–45 visible chunks out of the whole circuit. Counts change with pose, quality and the intermittent reflection update. Pixel-change counts use a summed absolute RGB threshold greater than 6/765.

**Evidence:** [native frames and timings](native-render-metrics.json) · [low quality](native-render-low-metrics.json) · [Canvas](canvas-render-metrics.json) · [inversion](screens/K1-inversion.webp) · [same view with GI](screens/K1-with-bounce.webp) / [without GI](screens/K1-without-bounce.webp).

## Reproduce

```sh
npm ci
npm test
# Optional, isolated offscreen capture dependencies, not shipped in the client:
npm --prefix /tmp/festivalqa install @napi-rs/canvas webgl-node
VIS_QA_DEPENDENCIES=/tmp/festivalqa W=1120 H=630 node tests/render-native.mjs /tmp/festival-frames K1,K2,K3,Y1,Y2,Y3,A1,A2,A3,B1,B2,B3
# Set SOFT=1 for no-WebGL, LOW=1 to verify low settings, or VIEWS=1 to
# drive the deterministic 120 Hz author through hazards for additional playable camera views.
```

The QA tool captures the world before HUD/compositor overlays and fails on shader compile errors, missing animated jets, invisible bounce changes or a planar reflection at a loop crown.
