# Bonntown

A 3D open-world adventure for kids, where 1776 meets 2026. By Orange Beach Games. Created by Chloe, Founder and Creative Director.

## Build

Needs Node 22 and Python 3.

```sh
cd bonntown
npm ci          # pinned test tools and the three.js copy used by tests (package-lock.json)
sh build.sh     # writes dist/bonntown.js, dist/index.html and dist/assets/
node scripts/validate-assets.js
```

`dist/index.html` plays on its own when `dist/` is served over http(s). The arcade can load `dist/bonntown.js` and call `BT.start(host, { assetBase: 'bonntown/dist/' })`. See `docs/HANDOVER.md`.

## Tests

The tests drive a real phone-sized Chromium (390 x 844, touch) with software graphics, using real touch events.

```sh
npx playwright install chromium
node tests/smoke.js     # boots, plays, taps to walk (also runs in CI)
node tests/bugtest.js   # the six reported bugs, reproduced and checked
node tests/libtest.js   # the Liberty Letters story, played through with taps
node tests/qa.js        # the full 148-case regression run (about 40 minutes)
```

Results, known limits and what still needs a real iPhone are in `docs/QA.md`, `docs/BUGS.md` and `docs/TRACKER.md`. Every outside asset is listed in `docs/LICENSES.md`.

## Layout

- `src/`: the game, in numbered parts joined by `build.sh`.
- `vendor/`: the MIT three.js loaders copied in, and the scripts that wrap them.
- `assets/`: the CC0 people models (Quaternius), unpacked by `scripts/pack-people.mjs`.
- `dist/`: the built game, committed so the arcade and GitHub Pages can serve it as is.
- `tests/`, `scripts/`, `docs/`.
