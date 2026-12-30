# Molly's Magical Wonderland: quality check and fixes

Date: December 30, 2026. Version under test: the build published with this report (replaces live version 1798600642-c58b).

## How it was tested

- **Browser:** real Chromium (version 158) with WebGL 2 (software graphics), emulating an iPhone screen of 402 x 742 at 2x with touch input.
- **Input:** every action used real touch events. Taps went through the touchscreen; drags, the joystick, stirring and brushing used touch-move events. Scripts never called the game's functions to press buttons or move the character. Before each tap the script checks that nothing covers the spot. If a layer is in the way, the tap fails and names the blocking layer.
- **Real time:** the game ran at normal speed, with no test shortcuts.
- **Saving:** save data was carried from one browser session to a fresh one to test closing and reopening.
- **Repeatable:** the scripts are in qa/ next to this report (qa_dress.js, qa_make.js, qa_explore.js, qa_save.js, qa_mem.js, qa_before.js). Run them with node; pw.js sets up the browser.
- **Not tested here:** this is not an iPhone, so the Claude iPhone app, Safari's own touch handling, sound and spoken help, and phone speed all still need a real iPhone (see the end of this report).

## Final results (last full run, after all fixes)

| Area | Checks | Result |
|---|---|---|
| Home screen and layout | 4 | Pass |
| Boutique: 13 characters, every tab and item | 605 taps | Pass, every tap changed the 3D character |
| Boutique: save outfit, My outfits, wear it in the lands | 3 | Pass |
| Runway | 3 | Pass |
| Tea party | 4 | Pass |
| Bakery | 6 | Pass |
| My house (place, turn, color, remove, walls, walk) | 7 | Pass |
| World builder (place, name) | 3 | Pass |
| Pet care (feed, bath, fetch, brush and hug) | 5 | Pass |
| Stickers | 1 | Pass |
| Creative Director (badge, notebook, renaming), spoken help switch | 4 | Pass |
| 7 lands by joystick: open, fill the screen, move | 14 | Pass |
| 21 adventures, played by joystick and touch | 21 | Pass (21 of 21 finished) |
| Close and reopen: stickers, outfits, house, island, pet, notes, names, settings | 9 | Pass |
| 12 quick screen changes in a row | 1 | Pass |
| 30 screen changes: memory | 1 | Pass (memory stays at 12 to 18 MB, no climb) |
| Turning the phone sideways and back | 1 | Pass |
| Leaving the app and coming back | 1 | Pass |
| Console and shader errors, across every run | 4 runs | None |
| Other games: picker, map and older test suites | 6 suites | Pass, nothing missing from the picker or map |

The one check marked fail in the boutique run, "opening credits show Molly", failed only because the credits close on their own after 3.6 seconds, before the script looked. The credits ("Created and imagined by Molly", "Creative Director: Molly") are shown and were checked in the route from the List of games.

## Defects found and fixed

| # | Defect (before) | Severity | How it was found | Fix | Verified |
|---|---|---|---|---|---|
| 1 | The play area was squeezed by the arcade's button bar: 518 px on an iPhone, down to 196 px on a short screen. On iPhone Safari the bar can push it near zero. | Critical | Measured the stage height on the live version | The game now takes the whole screen and hides the arcade bar while it's open; 668 px | Every screen check, sideways and back |
| 2 | Taps on 3D objects (tea cups, bakery jars, pet, house floor) did nothing. An invisible arcade layer ignored all touches. | Critical | Tapped a cup on the live version: no tea | The game's 3D layer now takes touches | Tea, bakery, house, builder, pet all pass |
| 3 | The whole page scrolled up when a list was scrolled, leaving an empty purple gap and pushing buttons off screen | High | Layout check after scrolling the wardrobe | Page scrolling locked while the game is open; lists scroll only inside themselves | "nothing shifted" checks |
| 4 | The Dance, Jump and Talk buttons in the lands were covered by the camera-turning area | High | Covered-check on the live version: "covered by mwzone" | Buttons now sit above it | 21 adventures by touch |
| 5 | The bakery's jars and oven were partly off screen | High | Before screenshot | Bakery re-laid out for portrait phones | Bakery passes |
| 6 | Boutique tabs ran off the right edge of the screen | High | Covered-check | Tabs wrap onto two rows | 605 taps |
| 7 | Home screen tiles covered the character and the title | Medium | Screenshot | Home screen redrawn: character on top, tiles below | Home checks |
| 8 | Shader warnings from sheen, clearcoat and glass materials, and lamp lights in furniture | Medium | Console | Simpler phone-friendly materials; furniture lights removed | No console errors |
| 9 | Building all thumbnails at once froze the boutique for a moment | Medium | Timing | Thumbnails now draw one per frame | No freezes in 12 or 30 quick changes |
| 10 | A friend's chat bubble stayed on screen after walking away, and the friend kept the button | Medium | Flower-planting adventure stalled at 2 of 5 | Bubble closes when you walk off; Plant wins inside a flower ring | Plant passes, 21 of 21 |
| 11 | Pet care was a placeholder | Medium | Activity check | Real pet care: feed, bath, fetch, brush by stroking, hug | Pet passes |
| 12 | The "so happy" pet celebration came back on every visit | Low | Reopen check | Shows only when the pet goes from not happy to happy; needs ease off slowly while away | Reopen check |
| 13 | Error screen had no way out | Low | Code review | Added "Back to the arcade" | Not triggered in testing |

## Open items

| # | Item | Severity | Notes |
|---|---|---|---|
| 1 | Not yet played on a real iPhone, in the Claude app or in Safari | Release gate | Required before calling it ready |
| 2 | Sound and spoken help not heard | Medium | No audio here; the switch works |
| 3 | Speed on a phone not measured | Medium | This machine draws with software graphics, so its speed means nothing for an iPhone |
| 4 | Swipe-to-see-more in the boutique lists may not be obvious to a young player | Low | Needs Molly's playtest |
| 5 | The arcade's "game link" message can briefly cover the top buttons on first open | Low | Comes from the arcade, not this game; fades in a few seconds |
| 6 | The credits close on their own after 3.6 seconds | Info | Tap also closes them |

## Short iPhone test (about 10 minutes)

1. Open the game from the List of games on your iPhone in the Claude app. Molly's credits show, then the home screen fills the whole screen with no button bar at the bottom.
2. Dress up: tap a few characters, outfits, colors and hats. Each tap changes the character straight away. Tap Save outfit, change something, then open My outfits and tap the saved one.
3. Tea party: tap each cup, then the cupcake plate.
4. Bakery: tap the four jars, swirl a finger round the bowl, tap the oven, add toppings.
5. My pet: tap Feed, Bath and Play, then stroke the pet with a finger.
6. Explore, Friendship Village: walk with the thumb pad, find a friend, say hello, tap Dance and Jump.
7. Close the Claude app fully, open it again, go back to the game. Stickers, outfits and the pet are still there.
8. Tell me anything that didn't respond, looked squashed, or felt slow, and whether you heard the sounds.
