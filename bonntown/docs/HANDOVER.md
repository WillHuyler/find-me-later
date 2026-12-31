# Adding Bonntown to the Find Me Later arcade

For the "Build Find Me Later game" thread. Bonntown lives entirely in this folder and touches no shared arcade file. Nothing here has been published or pushed.

## Files
- `dist/bonntown.js`: the whole game in one script (about 400 KB, plus two small CC0 sky files it loads from the same CDN as Three.js). It defines `window.BT`.
- `dist/index.html`: the same game as a standalone page, for testing on a phone.
- `dist/assets/kids/*.glb` (52 files, about 36 MB, loaded only as needed): the realistic people and `anims.glb`, their shared animations. Same folder rule as the people files below: they are found next to the page, or under `BT_ASSET_BASE`.
- `dist/assets/people/adventurer.glb`, `hooded_adventurer.glb`, `worker.glb` (about 1.7 MB together): the CC0 Quaternius people. The game looks for them in `assets/people/` next to the page. When the arcade loads `bonntown.js` from another folder, set `window.BT_ASSET_BASE = 'bonntown/dist/'` (with the trailing slash) before calling `BT.start`, or pass `{ assetBase: ... }` in the options. If the files can't be found, the game still runs with its code-built figures.
- `src/`: source parts, built by `build.sh` (concatenates `src/*.js` in order and syntax-checks).

## How to start and stop it
```js
// share the arcade's Three.js copy (same 0.162.0 module ccLibs() already loads)
window.BT_THREE = () => ccLibs().then((libs) => libs[0]);
BT.start(document.body, { onExit: () => { /* back to the picker */ } });  // returns a Promise
BT.stop();  // frees the scene, GPU memory, listeners and audio; removes its own full-screen layer
```
- Bonntown draws in its own `position:fixed; inset:0` layer (z-index 9000), so it never depends on the arcade's stage height.
- With `onExit` set, the pause menu shows "Save and exit to the arcade".
- `BT.start(host, { skipTitle: true })` skips the title screen (for Continue Playing).

## Saves
- Bonntown keeps its own record in `localStorage` under `bonntown.save.v1`, with a backup at `bonntown.save.v1.bak`. It never reads or writes `fml.adventures.v2`, so Will, Kat and the family's progress can't be touched.
- For the arcade's stats, read `JSON.parse(localStorage.getItem('bonntown.save.v1'))`: `honeycombs` (object of found ids, out of 30), `eggs` (secrets), `missions`, `friends`, `playSeconds`, `home.items` (pieces placed on Your Lot).

## What the arcade needs to add (not done here, on purpose)
1. A registry entry, e.g. id `bonntown`, title "Bonntown", studio "Orange Beach Games", credit "Created by Chloe", start = the call above.
2. Pick a game / games list: a card with cover art (a title-screen capture is in `screens/title.png`).
3. The adventure map: a destination pin (suggest the Orange Beach region).
4. Forever Arcade, Favorites and Continue Playing: use the same registry entry; Continue can call `BT.start(host, { skipTitle: true })`.
5. Remove Bonntown from any "coming soon" list once it's in the picker.

## Known limits to tell the user
- Only Downtown 2026 is built, with Your Lot for building a home. The other nine districts show on the map as "later".
- Graphics are code-built (no artist models) because the free CC0 asset sites are blocked here.
- Tested in a phone-sized Chromium with software graphics and real touch events, not yet on a real iPhone or iPad.
