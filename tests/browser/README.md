# Browser checks

Real-browser checks that tap and drag like a finger on a phone-sized screen (Playwright, touch input).

Serve the game first: `python3 -m http.server 8765` from the repository root, then:

- `node molly-wardrobe.js 390 844` (and `844 390` for landscape): the boutique turntable keeps all 13 characters upright, turn and face-me buttons, drag and pinch, nothing over the face, item pictures and the worn-item tick.
- `node molly-explore.js 390 844`: every land has named places and friend name tags, the arrow points to a friend, the map lists every friend, and Go walks there and opens the chat. `AREAS=village,otter` limits the lands.
- `node molly-outfit-gallery.js`: renders every character in every outfit into `out/gallery_outfits.png` to look at by eye.
- `node molly-repro.js`: the original problems, for comparing before and after.

Environment: `PW_PLAYWRIGHT` (path to playwright), `PW_CHROMIUM_DIR` (folder holding @sparticuz/chromium), `FML_URL`. three and cannon-es are served from the devDependencies.
