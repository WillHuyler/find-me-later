# Bonntown license register

Bonntown costs $0. Nothing was bought, subscribed to or signed up for.

## Shipped with the game

| Item | Source | License | Notes |
|---|---|---|---|
| Three.js 0.162.0 (3D engine) | Loaded at runtime from cdn.jsdelivr.net, the same file and version the Find Me Later arcade already uses | MIT | Not copied into the game files. The arcade can pass in its own copy through `window.BT_THREE`. |
| 3D people: the 40 characters and the townsfolk | Quaternius (https://quaternius.com) models "Adventurer", "Hooded Adventurer" and "Worker", taken from the npm package @netforge/asset-library-files 0.2.0 (files lowpoly/adventurer.glb, lowpoly/hooded_adventurer.glb, lowpoly/worker.glb). Unpacked offline with gltf-transform, swords and backpacks removed, only 7 animations each kept. Shipped as `assets/people/*.glb`. | CC0 1.0 (Quaternius; the package's NOTICE records the Poly Pizza model pages as Public Domain CC0). The npm package itself is MIT. | Colours, heads and outfits are mixed in code. If the files can't load, the game falls back to its own code-built figures. |
| Other 3D models (8 vehicles, the starter house and all 24 build pieces, buildings, palms, Ferris wheel, lighthouse, dachshund, dolphins, gulls) | Built in code in `src/` | Original work for Orange Beach Games | No model files exist. |
| All textures (building fronts, roads, sand, grass, planks, water ripples, signs, clock face, album covers) | Painted in code at load time (`src/20-assets.js`, `src/40-world.js`, `src/70-honeydew.js`) | Original work | No image files exist. |
| The Honeydew radio: 10 Honeynewt System albums, 40 songs | Composed live by code from a seed (`src/70-honeydew.js`) | Original work | Every album, artist and song name is made up. No recordings, no lyrics, no real artists' songs, no sound-alike voices. |
| Sound effects and ambience | Synthesised in code with the Web Audio API | Original work | No sound files exist. |
| Shop names, character names, story and dialogue | Written for Bonntown | Original work | Vehicle brands (Trailhound, Ridgeback, Aurelia, Sundance, Saltflat, Pelican) are made up, with no real logos, badges or grilles. |
| Fonts | The device's own system fonts | n/a | No font files are downloaded. |
| Sky photos for lighting and reflections: "city" (day) and "night" HDRIs | Poly Haven, packed as small modules by the npm package @pmndrs/assets 1.7.0, loaded at runtime from cdn.jsdelivr.net | CC0 (Poly Haven); the @pmndrs/assets package is CC0 | Not copied into the game files. If they can't load, the game lights itself from its own painted sky. |
| glTF model loader (three.js GLTFLoader, SkeletonUtils, BufferGeometryUtils.toTrianglesDrawMode) | Copied from the three 0.162.0 npm package into `src/06-vendor-gltf.js` by `vendor/make-vendor-gltf.py` | MIT (three.js authors) | Same license text as below. |
| EXR image decoder (three.js EXRLoader) and fflate | Copied from the three 0.162.0 npm package into `src/05-vendor-exr.js` by `vendor/make-vendor.py` | MIT (three.js authors; fflate by Arjun Barrett) | License text in `vendor/LICENSE-three-MIT.txt`. |

External links inside the game: one "Your own music" section opens https://music.apple.com/ or https://open.spotify.com/ in a new tab. The game sends nothing to those sites and asks for no sign-in.

## Used only for testing (not shipped)

| Item | License |
|---|---|
| Playwright (browser automation) | Apache-2.0 |
| @sparticuz/chromium 131 (headless Chromium with SwiftShader software graphics) | MIT package; Chromium is BSD-3-Clause |
| three 0.162.0 from the npm registry (local copy for offline tests) | MIT |
| @gltf-transform/core, extensions, functions and meshoptimizer (offline unpacking of the people files, not shipped) | MIT |

## Not used

The free CC0 asset sites (Kenney, Quaternius, Poly Haven, OpenGameArt, Poly Pizza, MakeHuman) are blocked from this build machine. The only third-party art is the three CC0 Quaternius people and the two CC0 sky photos above, which came through the npm registry. If they are allowed later, each file they supply gets a row here before it ships.
