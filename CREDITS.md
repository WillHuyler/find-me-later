# Credits and licenses

Everything the game ships with, where it comes from, and its license. Add a line here for every new font, model, texture, sound or track.

## Code libraries (bundled in `vendor/`, rebuilt with `vendor/build-vendor.sh`)

| What | Version | Source | License | File |
|---|---|---|---|---|
| three.js (3D engine), with its RoomEnvironment add-on | 0.187.0, pinned (0.188.0 turned the lake water grey) | npm `three` | MIT | `vendor/three.module.min.js`, license in `vendor/LICENSE-three.txt` |
| three.js GLTFLoader and MeshoptDecoder add-ons | 0.187.0, same as above | npm `three` (`examples/jsm`) | MIT | `vendor/three-extras.min.js`, loaded only when the café opens; license in `vendor/LICENSE-three.txt` |
| cannon-es (physics) | 0.20.0 | npm `cannon-es` | MIT | `vendor/cannon-es.min.js`, license in `vendor/LICENSE-cannon-es.txt` |

## Fonts

| What | Source | License | File |
|---|---|---|---|
| Fredoka, weights 500, 600 and 700, Latin | npm `@fontsource/fredoka` (The Fredoka Project Authors) | SIL Open Font License 1.1 | `vendor/fonts/`, license in `vendor/fonts/OFL-Fredoka.txt` |

## Characters, scenes and textures

All characters (the shared cast in `src/part91.js`), rooms, props and textures are made in code by the game itself. Apart from the Poly Haven files listed below, no outside models or images are used.

## Kat-amisu Café: Poly Haven files (in `assets/cafe/`)

All from [Poly Haven](https://polyhaven.com), license [CC0](https://polyhaven.com/license) (public domain, commercial use allowed, no credit required). Downloaded January 2, 2027. Each was changed as listed. How to load them: `assets/cafe/README.md`.

| What | Made by | Source | License | Files | Changes |
|---|---|---|---|---|---|
| Pretville Street | Dimitrios Savva, Jarod Guest | https://polyhaven.com/a/pretville_street | CC0 | `sky/street-window.webp`, `sky/street-light.hdr` | Cropped to a flat view; light map shrunk, sun capped |
| Herringbone Parquet | Jenelle van Heerden, Sergej Majboroda | https://polyhaven.com/a/herringbone_parquet | CC0 | `textures/floor-parquet-*.webp` | Shrunk |
| Painted Plaster Wall | Amal Kumar | https://polyhaven.com/a/painted_plaster_wall | CC0 | `textures/wall-plaster-*.webp` | Shrunk, color lightened |
| Long White Tiles | Jenelle van Heerden, Sergej Majboroda | https://polyhaven.com/a/long_white_tiles | CC0 | `textures/wall-tile-*.webp` | Shrunk, color lightened |
| Marble 01 | Rob Tuytel | https://polyhaven.com/a/marble_01 | CC0 | `textures/counter-marble-*.webp` | Shrunk, color lightened |
| Wooden Panels | Dimitrios Savva | https://polyhaven.com/a/wooden_panels | CC0 | `textures/counter-wood-*.webp` | Shrunk, color lightened and made less red |
| Round Wooden Table 01 | Ulan Cabanilla | https://polyhaven.com/a/round_wooden_table_01 | CC0 | `props/table-round.glb` | Simplified, textures shrunk, compressed |
| Painted Wooden Chair 01 | Kuutti Siitonen | https://polyhaven.com/a/painted_wooden_chair_01 | CC0 | `props/chair.glb` | Textures shrunk, compressed |
| Potted Plant 02 | Rico Cilliers | https://polyhaven.com/a/potted_plant_02 | CC0 | `props/plant-large.glb` | Simplified, textures shrunk, compressed |
| Potted Plant 04 | James Ray Cock | https://polyhaven.com/a/potted_plant_04 | CC0 | `props/plant-small.glb` | Simplified, textures shrunk, compressed |
| Croissant | Greg Zaal, Dario Barresi | https://polyhaven.com/a/croissant | CC0 | `props/croissant.glb` | Simplified, textures shrunk, compressed |
| Carrot Cake | Greg Zaal, James Ray Cock | https://polyhaven.com/a/carrot_cake | CC0 | `props/cake-carrot.glb` | Simplified, textures shrunk, compressed |
| Strawberry Chocolate Cake | Kuutti Siitonen | https://polyhaven.com/a/strawberry_chocolate_cake | CC0 | `props/cake-strawberry.glb` | Simplified, textures shrunk, compressed |
| Tea Set 01 | James Ray Cock, Rico Cilliers, Jurita Burger | https://polyhaven.com/a/tea_set_01 | CC0 | `props/tea-cup-and-pot.glb` | Simplified, textures shrunk, compressed, one cup and the teapot kept |
| Standing Chalkboard 01 | ParzivalCG | https://polyhaven.com/a/standing_chalkboard_01 | CC0 | `props/chalkboard-stand.glb` | Simplified, textures shrunk, compressed |

## Card tables: Poly Haven files (in `assets/cards/`)

Used by Kat's Solitaire Collection, Dad's Favorite Table and Will & Kat Solitaire. All from [Poly Haven](https://polyhaven.com), license [CC0](https://polyhaven.com/license) (public domain, commercial use allowed, no credit required). Downloaded January 2, 2027. Models were simplified and compressed, with small WebP textures. Pictures were shrunk, and the "detail" ones turned into a neutral grain that takes each room's own color. The tea cup on some tables is the café's `assets/cafe/props/tea-cup-and-pot.glb`, listed above.

| File | Source | Artist | License |
|---|---|---|---|
| `props/spectacles.glb` | [Round Spectacles](https://polyhaven.com/a/round_spectacles) | Sean Buckley | CC0 |
| `props/pocket-watch.glb` | [Pocket Watch](https://polyhaven.com/a/pocket_watch) | PierreB3D | CC0 |
| `props/shell.glb` | [Lambis Shell](https://polyhaven.com/a/lambis_shell) | Kuutti Siitonen | CC0 |
| `props/lantern.glb` | [Lantern 01](https://polyhaven.com/a/Lantern_01) | Rajil Jose Macatangay | CC0 |
| `props/compass.glb` | [Seadogs Compass](https://polyhaven.com/a/seadogs_compass) | Benny Weimer | CC0 |
| `props/goblet.glb` | [Brass Goblets](https://polyhaven.com/a/brass_goblets) | Tina | CC0 |
| `props/pillows.glb` | [Throw Pillows 01](https://polyhaven.com/a/throw_pillows_01) | Serhii Khromov | CC0 |
| `textures/felt-detail.webp, felt-normal.webp` | [Polar Fleece](https://polyhaven.com/a/polar_fleece) | colormass, Rico Cilliers | CC0 |
| `textures/velvet-detail.webp, velvet-normal.webp` | [Velour Velvet](https://polyhaven.com/a/velour_velvet) | colormass, Rico Cilliers | CC0 |
| `textures/leather-detail.webp, leather-normal.webp` | [Brown Leather](https://polyhaven.com/a/brown_leather) | Rob Tuytel | CC0 |
| `textures/wood-dark-color.webp` | [Walnut Veneer 02](https://polyhaven.com/a/walnut_veneer_02) | Jenelle van Heerden | CC0 |
| `textures/wood-grain-detail.webp` | [Wood Table 001](https://polyhaven.com/a/wood_table_001) | Dimitrios Savva, Rico Cilliers | CC0 |

## Music and sound

All music and sound effects are made by the game itself with the browser's Web Audio (`src/part2.js`, `src/part92.js`, Molly's Wonderland themes and place sounds in `src/part98.js`, and the solitaire card sounds, table music, fireplace and rain in `src/part99.js`). No recordings, samples or outside tracks are used.

## Card art

The solitaire card faces, the twelve card art sets and their backs, the king, queen and jack pictures, the rooms, and the TriPeaks adventure's pictures are drawn by the game's own code (`src/part74.js`, `src/part100.js`, `src/part102.js`, `src/part103.js`). They are original to this game. The real wood, cloth and leather grain and some of the things on the tables are the Poly Haven files listed above.

## Photos

`img/kat.jpg`, `img/will.jpg` and `img/us.jpg` are the owners' own photos.


## Printed-card look (Kat's Solitaire Collection, Dad's Favorite Table, Will & Kat Solitaire)

- Card faces, court cards, the ace of spades and the Union Hall card back are original artwork drawn in code (`src/part105.js`). No images or fonts were downloaded.
- The Union Hall back is an original design in the spirit of old labour-council giveaway decks. It does not use any real union's name, logo or label.
- The Legacy Collection back, the Macmillan Union Hall back (clasped hands and M · M initials) and the Macmillan Legacy Room (desk, lighting, dust, card box, frames, prints and other props) are original, drawn in code; its wood and felt grain come from the Poly Haven files listed above. They use no AFL-CIO name, logo or artwork, and make no historical claims.

## Bonntown

Bonntown (created by Chloe) keeps its own asset and music register in `bonntown/docs/LICENSES.md`. The arcade only adds a launcher for it (`src/part106.js`).

## Union Deck Museum (in Kat's Solitaire Collection)

- The 14 deck pictures, the "next deck" picture, the signs, plates and wall text are original drawings made in code (`src/part107.js`). They are not copies of real cards. They name the unions so people know whose deck is described, and use no union's logo or artwork.
- The history comes from library and museum records and the unions' own history pages, found through web search on January 2, 2027. Decks known only from sellers' listings are marked that way in the museum. Each deck links to where to learn more.
- The hall also uses these café files, credited above: Herringbone Parquet, Painted Plaster Wall and Potted Plant 02.

Poly Haven files in `assets/museum/`, license [CC0](https://polyhaven.com/license), downloaded January 2, 2027:

| What | Made by | Source | License | Files | Changes |
|---|---|---|---|---|---|
| Dark Wood | Dario Barresi, Dimitrios Savva, Rico Cilliers | https://polyhaven.com/a/dark_wood | CC0 | `textures/wood-*.webp` | Shrunk |
| Ballroom | Sergej Majboroda | https://polyhaven.com/a/ballroom | CC0 | `textures/hall-light.webp` | Shrunk, used only for reflections |
| Fancy Picture Frame 01 | Rob Tuytel, Rico Cilliers | https://polyhaven.com/a/fancy_picture_frame_01 | CC0 | `props/frame.glb` | Painting removed, textures shrunk, compressed |
| Chandelier 01 | Kirill Sannikov | https://polyhaven.com/a/Chandelier_01 | CC0 | `props/chandelier.glb` | Simplified, textures shrunk, compressed |
| Ottoman 01 | Caspian Fortune | https://polyhaven.com/a/Ottoman_01 | CC0 | `props/ottoman.glb` | Simplified, textures shrunk, compressed |
| Vintage Grandfather Clock 01 | Yann Kervran, James Ray Cock | https://polyhaven.com/a/vintage_grandfather_clock_01 | CC0 | `props/clock.glb` | Simplified, textures shrunk, compressed |
