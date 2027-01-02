# Bonntown license register

Bonntown costs $0. Nothing was bought, subscribed to or signed up for.

## Shipped with the game

| Item | Source | License | Notes |
|---|---|---|---|
| Three.js 0.162.0 (3D engine) | Loaded at runtime from cdn.jsdelivr.net, the same file and version the Find Me Later arcade already uses | MIT | Not copied into the game files. The arcade can pass in its own copy through `window.BT_THREE`. |
| Older 3D people (a fallback, used only if the realistic people can't load) | Quaternius (https://quaternius.com) models "Adventurer", "Hooded Adventurer" and "Worker", taken from the npm package @netforge/asset-library-files 0.2.0 (files lowpoly/adventurer.glb, lowpoly/hooded_adventurer.glb, lowpoly/worker.glb). Unpacked offline with gltf-transform, swords and backpacks removed, only 7 animations each kept. Shipped as `assets/people/*.glb`. | CC0 1.0 (Quaternius; the package's NOTICE records the Poly Pizza model pages as Public Domain CC0). The npm package itself is MIT. | Colours, heads and outfits are mixed in code. If the files can't load, the game falls back to its own code-built figures. |
| Realistic 3D people: the 40 characters, the 3 friends and 8 townspeople, and their 20 shared animations | Built offline with ara3d 0.34.0 (npm package `ara3d`, MIT, by Joshua Olatunde) from its character data package ara3d-data 1.4.0 (npm), both from the npm registry; the ara3d usage counter was turned off (`ARA3D_TELEMETRY=0`), so nothing was sent anywhere. Shrunk with gltf-transform (512 px WebP textures, meshopt or quantized geometry). Shipped as `assets/kids/*.glb`: `anims.glb` `b_agent.glb` `b_architect.glb` `b_artist.glb` `b_blacksmith.glb` `b_captain.glb` `b_detective.glb` `b_engineer.glb` `b_entre.glb` `b_explorer.glb` `b_farmer.glb` `b_historian.glb` `b_inventor.glb` `b_journalist.glb` `b_mechanic.glb` `b_messenger.glb` `b_racer.glb` `b_ranger.glb` `b_rescuer.glb` `b_scientist.glb` `b_timetraveler.glb` `f_marigold.glb` `f_theo.glb` `f_wren.glb` `g_agent.glb` `g_architect.glb` `g_artist.glb` `g_detective.glb` `g_engineer.glb` `g_entre.glb` `g_explorer.glb` `g_fashion.glb` `g_historian.glb` `g_inventor.glb` `g_journalist.glb` `g_mayor.glb` `g_pirate.glb` `g_princess.glb` `g_racer.glb` `g_ranger.glb` `g_rescuer.glb` `g_rider.glb` `g_scientist.glb` `g_spy.glb` `t_business.glb` `t_chef.glb` `t_dad.glb` `t_elder.glb` `t_gardener.glb` `t_jogger.glb` `t_photog.glb` `t_tourist.glb` | Bodies, faces, skins, eyes, hair and clothes: MakeHuman data released as CC0 1.0 by Data Collection AB, Joel Palmius and Jonas Hauquier, and CC0 community packs by Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront and wdg. Animations: retargeted from the CMU Graphics Lab Motion Capture Database (free to use, including in commercial products; not to be resold on their own). ara3d's terms say characters it exports may be used commercially without attribution. | Acknowledgement asked for by CMU: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." Every character is a made-up 12-year-old (the townspeople are made-up adults) in a kid-friendly outfit; no real person. |
| Other 3D models (8 vehicles, the starter house and all 24 build pieces, buildings, palms, Ferris wheel, lighthouse, dachshund, dolphins, gulls) | Built in code in `src/` | Original work for Orange Beach Games | No model files exist. |
| All textures (building fronts, roads, sand, grass, planks, water ripples, signs, clock face, album covers) | Painted in code at load time (`src/20-assets.js`, `src/40-world.js`, `src/70-honeydew.js`) | Original work | No image files exist. |
| The Honeydew radio: 10 Honeynewt System albums, 40 songs | Composed live by code from a seed (`src/70-honeydew.js`) | Original work | Every album, artist and song name is made up. No recordings, no lyrics, no real artists' songs, no sound-alike voices. |
| Sound effects and ambience | Synthesised in code with the Web Audio API | Original work | No sound files exist. |
| Shop names, character names, story and dialogue | Written for Bonntown | Original work | Vehicle brands (Trailhound, Ridgeback, Aurelia, Sundance, Saltflat, Pelican) are made up, with no real logos, badges or grilles. |
| Fonts | The device's own system fonts | n/a | No font files are downloaded. |
| Sky photos for lighting and reflections: "city" (day) and "night" HDRIs | Poly Haven, packed as small modules by the npm package @pmndrs/assets 1.7.0, loaded at runtime from cdn.jsdelivr.net | CC0 (Poly Haven); the @pmndrs/assets package is CC0 | Not copied into the game files. If they can't load, the game lights itself from its own painted sky. |
| glTF model loader (three.js GLTFLoader, SkeletonUtils, BufferGeometryUtils.toTrianglesDrawMode) | Copied from the three 0.162.0 npm package into `src/06-vendor-gltf.js` by `vendor/make-vendor-gltf.py` | MIT (three.js authors) | Same license text as below. |
| Meshopt decoder (meshoptimizer's MeshoptDecoder) | Copied unchanged from the three 0.162.0 npm package (examples/jsm/libs/meshopt_decoder.module.js) into `src/07-vendor-meshopt.js` | MIT (Arseny Kapoulkine) | Unpacks the compressed people files. |
| EXR image decoder (three.js EXRLoader) and fflate | Copied from the three 0.162.0 npm package into `src/05-vendor-exr.js` by `vendor/make-vendor.py` | MIT (three.js authors; fflate by Arjun Barrett) | License text in `vendor/LICENSE-three-MIT.txt`. |

External links inside the game: one "Your own music" section opens https://music.apple.com/ or https://open.spotify.com/ in a new tab. The game sends nothing to those sites and asks for no sign-in.


### Poly Haven props and textures (`assets/polyhaven/`)

From [Poly Haven](https://polyhaven.com), license [CC0](https://polyhaven.com/license) (public domain, commercial use allowed, no credit required; credited here anyway). Downloaded January 2, 2027 and shrunk for the Kat-amisu Café, then reused in Bonntown unchanged. Used for the café patio, boutique, beach house, Pet Rescue and the Town Fair bake stall. If a file fails to load, the game keeps its drawn look.

| What | Made by | Source | License | Files | Changes |
|---|---|---|---|---|---|
| Herringbone Parquet | Jenelle van Heerden, Sergej Majboroda | https://polyhaven.com/a/herringbone_parquet | CC0 | `floor-parquet-color.webp`, `floor-parquet-normal.webp`, `floor-parquet-arm.webp` in `assets/polyhaven/textures/` | Shrunk |
| Painted Plaster Wall | Amal Kumar | https://polyhaven.com/a/painted_plaster_wall | CC0 | `wall-plaster-color.webp`, `wall-plaster-normal.webp`, `wall-plaster-arm.webp` in `assets/polyhaven/textures/` | Shrunk, color lightened |
| Long White Tiles | Jenelle van Heerden, Sergej Majboroda | https://polyhaven.com/a/long_white_tiles | CC0 | `wall-tile-color.webp`, `wall-tile-normal.webp`, `wall-tile-arm.webp` in `assets/polyhaven/textures/` | Shrunk, color lightened |
| Marble 01 | Rob Tuytel | https://polyhaven.com/a/marble_01 | CC0 | `counter-marble-color.webp`, `counter-marble-normal.webp`, `counter-marble-arm.webp` in `assets/polyhaven/textures/` | Shrunk, color lightened |
| Wooden Panels | Dimitrios Savva | https://polyhaven.com/a/wooden_panels | CC0 | `counter-wood-color.webp`, `counter-wood-normal.webp`, `counter-wood-arm.webp` in `assets/polyhaven/textures/` | Shrunk, color lightened and made less red |
| Round Wooden Table 01 | Ulan Cabanilla | https://polyhaven.com/a/round_wooden_table_01 | CC0 | `assets/polyhaven/props/table-round.glb` | Simplified, textures shrunk, compressed |
| Painted Wooden Chair 01 | Kuutti Siitonen | https://polyhaven.com/a/painted_wooden_chair_01 | CC0 | `assets/polyhaven/props/chair.glb` | Textures shrunk, compressed |
| Potted Plant 02 | Rico Cilliers | https://polyhaven.com/a/potted_plant_02 | CC0 | `assets/polyhaven/props/plant-large.glb` | Simplified, textures shrunk, compressed |
| Potted Plant 04 | James Ray Cock | https://polyhaven.com/a/potted_plant_04 | CC0 | `assets/polyhaven/props/plant-small.glb` | Simplified, textures shrunk, compressed |
| Croissant | Greg Zaal, Dario Barresi | https://polyhaven.com/a/croissant | CC0 | `assets/polyhaven/props/croissant.glb` | Simplified, textures shrunk, compressed |
| Carrot Cake | Greg Zaal, James Ray Cock | https://polyhaven.com/a/carrot_cake | CC0 | `assets/polyhaven/props/cake-carrot.glb` | Simplified, textures shrunk, compressed |
| Strawberry Chocolate Cake | Kuutti Siitonen | https://polyhaven.com/a/strawberry_chocolate_cake | CC0 | `assets/polyhaven/props/cake-strawberry.glb` | Simplified, textures shrunk, compressed |
| Tea Set 01 | James Ray Cock, Rico Cilliers, Jurita Burger | https://polyhaven.com/a/tea_set_01 | CC0 | `assets/polyhaven/props/tea-cup-and-pot.glb` | Simplified, textures shrunk, compressed, one cup and the teapot kept |
| Standing Chalkboard 01 | ParzivalCG | https://polyhaven.com/a/standing_chalkboard_01 | CC0 | `assets/polyhaven/props/chalkboard-stand.glb` | Simplified, textures shrunk, compressed |


## Used only for testing (not shipped)

| Item | License |
|---|---|
| Playwright (browser automation) | Apache-2.0 |
| @sparticuz/chromium 131 (headless Chromium with SwiftShader software graphics) | MIT package; Chromium is BSD-3-Clause |
| three 0.162.0 from the npm registry (local copy for offline tests) | MIT |
| @gltf-transform/core, extensions, functions, cli and meshoptimizer, and sharp (offline packing of the people files, not shipped) | MIT; sharp is Apache-2.0 |
| ara3d 0.34.0 and ara3d-data 1.4.0 (offline character building, run with its usage counter off; not shipped) | MIT code; CC0 data; CMU motion-capture terms as above |

## Not used

The free CC0 asset sites (Kenney, Quaternius, Poly Haven, OpenGameArt, Poly Pizza, MakeHuman) are blocked from this build machine. The only third-party art is the ara3d people (CC0 MakeHuman data, CMU motion capture), the three CC0 Quaternius people and the two CC0 sky photos above, all of which came through the npm registry. If they are allowed later, each file they supply gets a row here before it ships.
