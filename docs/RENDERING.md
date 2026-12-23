# The miniature motor club renderer

Everything in these worlds is generated from source. The pictures below are frames from Legomania, not concept art. The software-path world views were rendered from the same track parser, car simulation, bot controls, camera, and Renderer entry point as the game, using native Skia Canvas at a locked 120 Hz simulation tick. Each is a standard race camera with no promotional decorations. The separate kitchen-browser.jpg is a full browser screenshot including the HUD.

| Kitchen · Breakfast Sprint | Yard · Sandpit Hop |
|---|---|
| ![Kitchen, just before checkpoint](screens/kitchen.jpg) | ![Garden race in flight](screens/yard.jpg) |
| **Attic · Moon Fans** | **Bath · Slippery Start** |
| ![Jump past a toy rocket and planets](screens/attic.jpg) | ![A rubber duck on the bath straight](screens/bath.jpg) |

## Two backends, one race

* WebGL2 / Three.js: studded instanced meshes, bevelled bodies, procedurally generated PMREM studio reflections, clearcoat, ACES output, a separate sky, contact shadows and optional PCF shadows. Close track anatomy comes from the actual sampled physics ribbon, including holes, bank, inverted loops and corkscrews. Static geometry is divided into reusable spatial chunks.
* No WebGL2: the real same 3D world, cars and cameras are projected directly to Canvas. Opaque surfaces use per-pixel inverse-Z occlusion; textured decals and signs use perspective-correct UVs, so floor tiles cannot cross in front of a car or reverse the artwork. The fallback uses a pixel budget for mobile and lowers distant shape complexity. The garage uses a separate inspection turntable rather than spinning through a start gate.
* Four world-specific palettes and handmade procedural model families; none uses downloaded art. Kitchen: screen-printed cereal packages, mugs with steam, fridge, jam jars and whisks. Yard: sandbox, dinosaur, trees, garden hose, swing and butterflies. Attic: cartons, rockets, desk-lamp moon and ringed planets. Bath: boats, soap, bubble foam, chrome-look taps and rubber ducks.
* The car chassis is separate from decorative body bricks; suspension, lean, drift marks, visual wheel hubs, decals and articulated driver are composed from reusable geometry. The custom driver rests on the uppermost supporting brick under its seat. Changing its bricks or its driver's bricks doesn't change race physics.
* Renderer diagnostics distinguish **WebGL2 draws/triangles** from **Canvas software faces/triangles**; the latter are not GPU draw calls. Managed Chromium verified the fallback race and custom garage. The real-device GPU path and physical Android frame rate have not been measured.
