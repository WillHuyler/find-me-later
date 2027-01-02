# Kat-amisu Café: Poly Haven files

Scene files for the 3D café. 26 files, 1.67 MB in all. Sources and licenses are in `/CREDITS.md`. `set3dCafeDress` in `src/part55.js` loads them when the café opens. Not used yet: `street-light.hdr`, `plant-small.glb`, `cake-strawberry.glb` and `chalkboard-stand.glb`.

All were test-loaded together in three.js 0.187.0 in desktop Chromium with software graphics, except `wall-tile`, which was checked in an earlier run of the same test. They have not been tried on a real iPhone.

## What has to be added to `vendor/build-vendor.sh`

    export { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
    export { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
    export { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';   // only for street-light.hdr

Together they add about 76 KB, uncompressed. The `.webp` files need no new loader.

## Sky

| File | For | How to load |
|---|---|---|
| `sky/street-window.webp` | The view through the window (1024 x 579, the shape of the 4.6 x 2.6 window) | `TextureLoader`, sRGB, `MeshBasicMaterial({map, toneMapped:false, fog:false})` in place of `glow`. The left half is what shows on a phone, so the shops and car sit there |
| `sky/street-light.hdr` | Optional daylight and reflections (256 x 128) | `HDRLoader`, `EquirectangularReflectionMapping`, `PMREMGenerator`. Apply it after `set3dBuild` sets its own environment. The sun is capped, so keep the key light. On its own at full strength it tints shaded floor green, so use it low or keep the room's own environment |

## Textures

Each set is `-color` (sRGB), `-normal` (OpenGL style, no flip needed) and `-arm` (use one texture for both `aoMap` and `roughnessMap`; leave `metalness` at 0). Set `RepeatWrapping`. They all tile.

| Set | For | Tile size | Repeat on today's shapes |
|---|---|---|---|
| `floor-parquet` | Floor, 16 x 12 | 3.4 m | 4.7 x 3.5 |
| `wall-plaster` | Back wall, 16 x 7. Pale on purpose: tint it with `color`, for example `#ffe2c0` | 2 m | 8 x 3.5 |
| `wall-tile` | Optional tiles for a lower wall or behind the counter | 1.27 m | 1 per 1.27 m |
| `counter-marble` | Counter top, 7 x 1.4 | 1.5 m | 4.7 x 0.93 |
| `counter-wood` | Counter front, 7 x 1 | 2.1 m | 3.5 x 0.5 |

## Props

`new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)`. Units are metres, y is up, and each stands on y = 0. Load each once, then clone or instance it.

| File | For | Triangles | Draw calls | Real size (w x h x d) |
|---|---|---|---|---|
| `table-round.glb` | The three tables. Scale 0.75 puts the top at 0.75 m | 3,024 | 1 | 1.40 x 1.01 x 1.40 |
| `chair.glb` | The six chairs | 724 | 1 | 0.43 x 0.96 x 0.54 |
| `plant-large.glb` | Floor plants | 6,977 | 2 | 0.70 x 0.84 x 0.66 |
| `plant-small.glb` | Counter or table plant | 4,022 | 1 | 0.17 x 0.27 x 0.18 |
| `croissant.glb` | Counter or pastry case | 1,230 | 1 | 0.20 x 0.06 x 0.08 |
| `cake-carrot.glb` | Counter or pastry case | 3,992 | 1 | 0.23 x 0.10 x 0.23 |
| `cake-strawberry.glb` | Counter or pastry case | 8,074 | 1 | 0.24 x 0.08 x 0.24 |
| `tea-cup-and-pot.glb` | Two separate nodes, `cup` (with saucer) and `teapot`. Both sit at the origin, so take each with `getObjectByName` | 3,520 | 1 each | about 0.16 wide each |
| `chalkboard-stand.glb` | Blank standing menu board | 1,426 | 2 | 0.92 x 1.51 x 0.76 |

Level 15 is already at 353 draw calls against a target of under 200, so use `InstancedMesh` for tables, chairs and cups. Shadows draw each prop a second time; turn `castShadow` off for small ones.
