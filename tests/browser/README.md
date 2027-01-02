# Browser checks

Real-browser checks that tap and drag like a finger on a phone-sized screen (Playwright, touch input).

Serve the game first: `python3 -m http.server 8765` from the repository root, then:

- `node molly-wardrobe.js 390 844` (and `844 390` for landscape): the boutique turntable keeps all 13 characters upright, turn and face-me buttons, drag and pinch, nothing over the face, item pictures and the worn-item tick.
- `node molly-explore.js 390 844`: every land has named places and friend name tags, the arrow points to a friend, the map lists every friend, and Go walks there and opens the chat. `AREAS=village,otter` limits the lands.
- `node molly-outfit-gallery.js`: renders every character in every outfit into `out/gallery_outfits.png` to look at by eye.
- `node molly-bake.js`: the bakery: tap the jars, stir, bake, pipe frosting with a finger, toppings and the celebration.
- `node molly-runway.js 390 844`: the Royal Fashion Show: five themed runways, walk, six poses, the finale and the judges.
- `node molly-daycare.js`: Baby Otter Daycare: every baby fed, bathed, played with and tucked in.
- `node molly-palace.js 390 844`: the Mermaid Palace: swim to all twelve pearls, meet both dolphins, decorate the throne room, and it is all still there after leaving.
- `node molly-hotel.js 390 844` (and `844 390`): the Flamingo Hotel: bell, four check-ins, six wishes, room styles, the pool party and the sticker.
- `node molly-express.js 390 844`: the Friendship Express: pick a land, catch star balloons, toot to friends, rainbow tunnels, arrive and step off.
- `node molly-dreamhouse.js 390 844` (and `844 390`): Molly's Dream House: drag from the tray, drag to move, Undo, Turn, and saving.
- `node molly-sound.js`: each part of Wonderland plays its own theme and place sound, music really makes sound, the four volume sliders and Quiet play.
- `node molly-repro.js`: the original problems, for comparing before and after.

Environment: `PW_PLAYWRIGHT` (path to playwright), `PW_CHROMIUM_DIR` (folder holding @sparticuz/chromium), `FML_URL`. three and cannon-es are served from the devDependencies.
- `node all-games-open.js`: opens every game in the arcade from its picker and its first level, and fails on any error or blank screen.
- `node cosmic-maze.js 390 844`: Kat's Cosmic Maze: the menu and its six modes, the story opening, swiping to collect orbs, the camera button, abilities, cooperative escape and leaving.
- `node solitaire.js 390 844`: Kat's Solitaire Collection: the 3D table shows, the table list is readable, an old save keeps its wins and gains the new settings, cards move by tap and drag, a wrong drop slides back, Undo and Redo, the settings apply at once, safe cards go up by themselves, no card is lost, Dad's Favorite Table (no clock, the plaque words, soft piano, fireplace, unlimited undo) and leaving.
- `node tripeaks-adventure.js 390 844`: the TriPeaks adventure: a solver proves all 20 hands in chapter one can be won, the chapter screen, Trust Me, winning hand 1 by tapping the solver's line for three stars and a sunset piece, the 1662 peek, the No moves left message and Undo from it.
- `node holy-cow-screen-and-sound.js 390 844`: Holy Cow gives the hoof the screen with the menu behind ☰, the sound sheet has six sliders, brushing cleans in a few passes, the music steps back under the brush, and leaving restores the menu bar and stops the music.
- `node holy-cow-modes.js 390 844`: Mystery Hoof hides the problem until you name it from four choices; Highland Cow Haven lists six friends with the first open; Before and After stays up and turns with a finger until Back to the pasture.
- `node solitaire-all-games.js 390 844 160`: every table in Kat's Solitaire Collection (25 games and Dad's) deals the right number of cards, shows them, and keeps every card, none lost or doubled, through random legal moves and undos.
- `node solitaire-rooms-and-cards.js 390 844`: the 12 rooms, the 12 card art sets, the angled view, dark and high-contrast cards and drag distance all change without resetting the hand; face-up cards are named for screen readers and face-down ones stay hidden; the master volume is in the sound settings.
- `node solitaire-adventure.js 390 844`: proves all 240 adventure hands can be won with the in-game solvers (set SKIPPROOF=1 to skip that part, which takes a few minutes), checks the chapter list, chapters opening after 10 hands, the 12 pictures and the memory album, and wins a heart-layout TriPeaks hand, a Golf hand and a Pyramid hand by tapping the cards. `node ../campsolve.js lay heart 20 100` (or `golf x`, `pyr x`) searches for new winnable hands.
- `node solitaire-modes.js 390 844`: Will vs. Kat gives both players the same deal and names the winner by cards home; We Got Us passes the turn after each move; Take a 90 shows no moves, clock or score; this week's hand keeps one deal all week and picks up where you left off; the only-winnable-deals setting deals a proved Golf hand; Dad's Favorite Table shows in Puzzle Palace, the Arcade and on the map.
- `node solitaire-play-to-win.js`: Will & Kat Solitaire on the shared table played to a saved win through Finish, Hint, the out-of-moves card, turning the phone sideways and back, and the download size of the table pictures and props (under 5 MB).
- `node ../winpools.js check [game]`: replays every deal in the proven-winnable lists (1,630 in 16 games) to a win; `find <game> <count> <seconds>` looks for more.
- `node solitaire-old-save.js`: makes a save on the live game (serve main on port 8766, or set MAIN_URL), opens this version with it, and checks wins, adventure stars and a half-played hand carry over.

- `solitaire.js` also checks that cards use the printed-card look and that an old save moves once to the Union Hall back.
- `legacy-room.js` opens The Legacy Card Room and checks the Macmillan Legacy Room, the Legacy deck and Continue.
- `node cafe-look.js out 1,15,8`: Kat-amisu Café: takes a picture of each listed shift at phone size, prints draw calls and triangles per frame, and fails on any page error or if opening the café downloads 5 MB or more. Uses the normal `playwright` package.
- `node cafe-files.js`: Kat-amisu Café: checks that every texture, the window view and every prop in `assets/cafe/` loads, that level 15 stays under 200 draw calls, and that with all those files blocked each part keeps its drawn look and an order can still be cooked and served.
- `node deck-museum.js 390 844` (and `844 390`): the Union Deck Museum: opens from the solitaire list, swiping walks, tapping a wall picture opens its story, every deck has a story and working-looking links, the tour visits all 15 stops, seen decks are remembered, a museum deck can be played, leaving cleans up, the plain list works without 3D, and opening it stays under 5 MB and 200 draw calls. Uses the normal `playwright` package. Add `LINKS=1` to print every link.
- `node cafe-play.js 1,7,8,15,40`: Kat-amisu Café: plays each listed shift through to a win and its results screen, then leaves, with no page errors.
