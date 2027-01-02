# Credits and licenses

Everything the game ships with, where it comes from, and its license. Add a line here for every new font, model, texture, sound or track.

## Code libraries (bundled in `vendor/`, rebuilt with `vendor/build-vendor.sh`)

| What | Version | Source | License | File |
|---|---|---|---|---|
| three.js (3D engine), with its RoomEnvironment add-on | 0.187.0, pinned (0.188.0 turned the lake water grey) | npm `three` | MIT | `vendor/three.module.min.js`, license in `vendor/LICENSE-three.txt` |
| cannon-es (physics) | 0.20.0 | npm `cannon-es` | MIT | `vendor/cannon-es.min.js`, license in `vendor/LICENSE-cannon-es.txt` |

## Fonts

| What | Source | License | File |
|---|---|---|---|
| Fredoka, weights 500, 600 and 700, Latin | npm `@fontsource/fredoka` (The Fredoka Project Authors) | SIL Open Font License 1.1 | `vendor/fonts/`, license in `vendor/fonts/OFL-Fredoka.txt` |

## Characters, scenes and textures

All characters (the shared cast in `src/part91.js`), rooms, props and textures are made in code by the game itself. No outside models or images are used.

## Music and sound

All music and sound effects are made by the game itself with the browser's Web Audio (`src/part2.js`, `src/part92.js`, Molly's Wonderland themes and place sounds in `src/part98.js`, and the solitaire card sounds, table music, fireplace and rain in `src/part99.js`). No recordings, samples or outside tracks are used.

## Card art

The solitaire card faces, the twelve card art sets and their backs, the king, queen and jack pictures, the twelve rooms and everything on their tables, and the TriPeaks adventure's pictures are drawn by the game's own code (`src/part74.js`, `src/part100.js`, `src/part102.js`, `src/part103.js`). They are original to this game.

## Photos

`img/kat.jpg`, `img/will.jpg` and `img/us.jpg` are the owners' own photos.


## Printed-card look (Kat's Solitaire Collection, Dad's Favorite Table, Will & Kat Solitaire)

- Card faces, court cards, the ace of spades and the Union Hall card back are original artwork drawn in code (`src/part105.js`). No images or fonts were downloaded.
- The Union Hall back is an original design in the spirit of old labour-council giveaway decks. It does not use any real union's name, logo or label.
- The Legacy Collection back, the Macmillan Union Hall back (clasped hands and M · M initials) and the Macmillan Legacy Room (desk, lighting, dust, card box, frames, prints and other props) are original, drawn in code. They use no AFL-CIO name, logo or artwork, and make no historical claims.

## Bonntown

Bonntown (created by Chloe) keeps its own asset and music register in `bonntown/docs/LICENSES.md`. The arcade only adds a launcher for it (`src/part106.js`).
