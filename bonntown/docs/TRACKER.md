# Bonntown development tracker

Orange Beach Games presents Bonntown. Created by Chloe, Founder and Creative Director.
Updated Dec 31, 2026 (evening). Statuses are honest: "Done" means built and tested in the phone-sized test browser, not on a real iPhone.

## Rollout stages (from Chloe's spec)

| # | Stage | Status | Notes |
|---|---|---|---|
| 1 | Core movement, camera, stable rendering | Done (test browser) | Touch stick and camera drag, run, jump, swim, umbrella glide for long falls, third-person camera that avoids walls, adaptive graphics, full-screen stage that can't collapse, WebGL context-loss recovery, backgrounding pause, clean start and stop. |
| 2 | One polished, playable district | First version done | Downtown 2026 on the Gulf: street grid, beach, boardwalk, pier with the Sunset Wheel, lighthouse jetty, Liberty Green and the Meeting Hall, Honeynewt Tower with a glass elevator, stunt plaza, Bonntown Motors, the boutique you can walk into. Needs Chloe's feedback and real-device play before it's called polished. |
| 3 | Character creator and wardrobe | First version done | All 40 starting characters (20 girls, 20 boys), each with a look, personality line and perk. Creator: name, skin, 13 hairstyles, hair and eye colors, 10 tops, 4 bottoms, shoes, 14 hats, 13 extras, all shown on the body live. Boutique wardrobe. Unique per-character animations are not done: all characters share one animation set. |
| 4 | Vehicles and exploration | First version done | 8 made-up vehicles: Trailhound Scout (open-top off-roader), Ridgeback 4x4 (retro two-door), Aurelia Grand (luxury sedan), Aurelia Summit (luxury SUV), Sundance Roadster, Dune Darter buggy, Pelican Wagon, Gull Cart. Steering, braking, turbo, suspension sway, ramps and airtime, off-roaders keep speed on sand. Traffic and townsfolk. Map with waypoints, minimap, day and night, rain. Horses: not yet. |
| 5 | Houses and creative tools | First version done | Your Lot (beach-side block, west end) with a starter beach house. Build mode: 24 pieces (floors, walls, window and door walls, roofs, stairs, 10 furniture pieces, 8 garden pieces including a pool, trampoline and swing), 12 paint colours, turn, paint, remove, undo, zoom, saved in the save file and rebuilt on load (up to 300 pieces). Roofs hide while you're indoors. Not yet: owning more than one home, Millionaire Row, interiors on a second floor, outfit design studio, obstacle-course maker. |
| 6 | Revolutionary missions and history | First version done | The sealed letter and cipher, then the Liberty Letters: 7 chapters (the old oak, the hidden hatch, the tunnel pages, the signal lanterns, past the Town Watch, the orrery gears, how the clocks collided). Every chapter card keeps real history apart from the made-up story, and the pause menu has a Liberty Letters journal. Played through with taps in the test browser (22 of 22 checks). Not yet: horse riding between settlements, more mysteries in other districts. |
| 7 | Remaining districts and characters | Not started | 9 districts to go. They show on the map as "later". |
| 8 | Optional family multiplayer | Not started | Needs a secure private service; nothing set up. |
| 9 | Full regression testing | Started | 148 automated touch test cases (see QA.md): latest full run 143 passed, 3 more passed on recheck, and two Settings taps (P07, P08) fail only late in long runs. Plus a 22-check Liberty Letters play-through and a 12-check bug retest, all passing. The spec asks for 200+. |
| 10 | Final mobile acceptance | Not started | Needs real iPhone and iPad play, and Chloe. |

## Realism update (Dec 30, at the user's request)
- Real sky lighting: CC0 Poly Haven sky photos light every surface and give reflections, with a night sky after dark.
- Cars: glossy clear-coat paint, rounded bodies, mirror chrome and reflective glass.
- Buildings: brick and window depth (normal maps), shiny glass and dull walls (roughness maps), soft shadow at each building's base.
- Roads have a grainy surface and turn shiny when it rains; the sea is darker and reflects the sky.
- Palms have leafy fronds and ringed trunks; trees are rounder and smooth.
- Characters have longer legs and arms and smaller heads, closer to real proportions. They are still built from simple shapes, not artist-made models.
- All shaders are prepared during loading so the first steps don't stutter.

## Human-like characters and driving (Dec 30, from the user's feedback)
- Characters rebuilt as human figures, about 6.8 heads tall: sculpted chest and hips, one-piece arms and legs that bend at elbows and knees (skinned meshes), hands with thumbs, shaped shoes, a head with a jaw, nose, lips, eyelids and smaller realistic eyes. Still code-built, so they look like smooth mannequins rather than artist-made people.
- Driving: arcade steering that turns tightly at low speed and calmly at high speed, Steer left and Steer right buttons, a dead zone and soft curve on the stick, the stick no longer brakes by accident, top speeds lowered to about 70% for a city of short blocks (turbo still adds 35%).
- Car controls rearranged so nothing overlaps on a phone: steer buttons bottom left, pedals bottom right, turbo, horn and get-out in a row above the pedals, speed above the steer buttons, radio line moved up.

## Bug fixes from the independent review (Dec 31, Apex Production plan, section 1)
All six reported bugs are fixed and retested by touch (see BUGS.md): the drive goal no longer resets when you get out, drivers' feet stay above the car floor, Play as starts the game, the bottom buttons rise above a host page's overlay (with a Button height setting), map names never overlap, and a steady 30 fps no longer lowers the graphics. Also fixed: tapping a far-off car walks over and gets in, even when traffic crosses the path.

## The Liberty Letters (Dec 31, the user chose missions next)
- Starts after the sealed-letter cipher: ask Keeper Wren "Where was the old oak?"
- Chapter 1: read the plaque on the old oak's stump on Liberty Green.
- Chapter 2 and 3: a hidden hatch beside the Meeting Hall leads to a lantern-lit tunnel (a small maze seen from above). Find 3 torn pages, then climb out at the harbor.
- Chapter 4: light three signal lanterns in order (Sunny Side Café, Bonntown Motors, the lighthouse), on foot or by car.
- Chapter 5: sneak past three Town Watchmen with lantern beams on Liberty Green, using hedges as cover. Being seen just sends you back to the gate. Relaxed difficulty shortens their beams.
- Chapter 6: find four golden gears (top of Honeynewt Tower, the pier end, Your Lot, the stunt plaza), then fit them into the orrery from smallest to biggest.
- Chapter 7: the orrery shows how 1776 and 2026 collided (made-up story) and unlocks the Time traveler's cape.
- Real history used: the Liberty Tree, Committees of Correspondence, the Old North Church lanterns and the ride of Paul Revere and William Dawes, colonial night watchmen, David Rittenhouse's orreries, and the Declaration of Independence. The tunnel, the oak, the lanterns, the Town Watch and the collision are labelled as made up.
- Fixed along the way: Keeper Wren was standing in the sea beside the lighthouse, so nobody could talk to her. She now stands on the lighthouse base.

## Finger controls and artist-made people (Dec 31, from the user's feedback)
- Finger controls are the default: tap a spot to walk there, hold a finger on the screen and the character follows it, tap a car to walk over and get in, tap a friend to go and say hi. In a car, hold a finger where you want to go and lift it to stop. Two fingers turn the camera. The joystick and pedals stay available under Settings, Controls ("Stick and buttons"), and the steer buttons and pedals still work in finger mode.
- All 40 characters and the townsfolk now use three CC0 artist-made models by Quaternius (Adventurer, Hooded Adventurer, Worker), with real walk, run, idle, wave and sitting animations. Girls get a different head and hair, 1776 characters get period clothes, and skin, hair, top and trouser colours come from each character's look. Hats sit on the head bone. Each person is one piece for the phone to draw.
- These are stylised low-poly people, not photoreal humans. More realistic people need artist-made models from sites this build machine can't reach (see Blockers).
- Drivers now sit in the seat instead of standing up through the car.
- How to play explains the finger controls.

## Premium graphics, first pass (Dec 31, Apex Production plan, section 2)
| Item | Status | Notes |
|---|---|---|
| Realistic people | Done (test browser) | All 40 characters are lifelike, rigged 12-year-olds built with ara3d from CC0 MakeHuman data, each with their own face, skin, hair and kid-friendly outfit. Townspeople (8 adults) and the 3 friends are realistic too. 20 motion-capture animations (CMU) shared by everyone: idle, walk, run, jump, sit, swim, tread water, wave, dance and more. About 0.7 MB per character; only the ones on screen load. The older figures stay as a fallback. |
| Wardrobe on realistic people | Partly done | Outfit, trousers, shoe and hair colors recolor the real clothes; hats and glasses fit the new heads; extras can be taken off. Outfit shapes and hairstyles stay each character's own for now, and eye color can't change on these models yet. |
| Sea and shore | Done (test browser) | Two layers of ripples drifting apart, turquoise shallows fading to deep blue, foam along the shore, darker water at night with moonlit ripples. |
| Cars, buildings and textures | Not started | The free model sites (polyhaven.com, ambientcg.com, quaternius.com, poly.pizza, kenney.nl) are blocked here; the reachable kits are toy-style, so they weren't used. |
| Real iPhone performance | Not measured | Needs the user's iPhone. |

## A living 40-character world (Jan 1, Apex Production plan, section 3)
| Item | Status | Notes |
|---|---|---|
| A life for every character | Done | All 40 have a personality, a backstory, a favorite spot in town, two best friends among the other characters, their own move (looking around, taking photos, dancing, talking, pointing and more) and three things they say. Real history lines are marked "Real history"; the rest is the made-up Bonntown story. |
| Character picker | Done | Shows each character's story, favorite spot and best friends, and whether their adventure is done. |
| Kids around town | Done (test browser) | Your two best friends and six more characters wait at their favorite spots, a different mix for each character you play. They face you when you come close; tap them or use Talk to chat, ask about them, and earn hearts. |
| Your own adventure | Done (test browser) | Each character's short adventure: visit your favorite spot, then find both best friends. Saved per character, so each of the 40 is a different adventure. |
| Skills | Done earlier | Each character's perk (super jump, quick feet, speed demon and so on). |
| Homes | Partly | Favorite spots are set; a home you can walk into exists only on your own beach lot. |
| Deeper activities per character (their own jobs and missions) | Not started | Next candidates: photography for the journalists, pet rescue for the rescuers, café shifts for the entrepreneurs. |

## Districts and the time portal (Jan 1, Apex Production plan, section 4)
| Item | Status | Notes |
|---|---|---|
| Roads out of Downtown | Done (test browser) | The barriers on the west road and the three north roads are gone. New roads reach Old Bonntown, Maple Lane, the Speedway and Freedom Harbor, and a dirt trail climbs Revolution Ridge. |
| Old Bonntown (1776) | Done (test browser) | Colonial brick and clapboard houses along a main street and a cross street, a cobbled square with a well, lanterns and a town-crier post, and the blacksmith's forge with glowing coals. The portal's twin stands in the square. |
| Maple Lane | Done (test browser) | Family homes with lawns, white picket fences and mailboxes, on two streets with trees. |
| Revolution Ridge | Done (test browser) | A gentle hill you can walk or drive up to a flat top, a forest, a log fort with a gate, a flag, a signal bell, and a lookout tower you climb by stairs. |
| Bonntown Speedway | Done (test browser) | A closed oval with red-and-white walls, a start line and gantry, and a grandstand. |
| Freedom Harbor | Done (test browser) | Warehouses along the shore road, three walkable docks, four bobbing sailboats and a tall ship. |
| The time portal | Done (test browser) | Step through on Liberty Green to arrive in Old Bonntown's square (1776), and step back through its twin to return to 2026. |
| Courier runs between 1776 and 2026 | Done (test browser) | Three runs, each with a story and a "Real history" note: honey from Honeydew Smoothies to the forge (through the portal), an almanac from the forge to the Meeting Hall, and a signal lantern from the ridge fort's bell to the tall ship. A beam of light marks each pickup, and each run earns a hat. |
| Ridge Trail and lookout | Done (test browser) | Touch five trail posts on the way up (earns the ranch hat); climbing the lookout is a secret. |
| Harbor treasure hunt | Done (test browser) | Five floating chests to swim to (earns diving goggles). |
| Speedway lap | Done (test browser) | Drive to the start line and tap Start a Speedway lap: three rings and the finish, with a best time and medal. |
| Maple Lane paper route | Done (test browser) | Pick up papers on the bench, then walk or drive past six mailboxes with red flags. Replayable. |
| Map | Done (test browser) | All five districts drawn with their names, roads, the oval and the docks. The old "(later)" labels are gone. |
| Earned wardrobe items | Done | Hats you earn in play now show how to unlock them. Your own character's items are always yours. |
| Residential homes you can walk into, boardwalk shops | Not yet | Maple Lane houses are outside only. |
| Fictional addresses, search and route guidance on the map | Not yet | Planned for section 6. |

## Activities (Jan 1, Apex Production plan, section 5)
| Item | Status | Notes |
|---|---|---|
| Café shifts | Done (test browser) | A chalkboard by Sunny Side Café starts a shift: five customers, each with an order to put together from the menu and serve. Right orders earn tips, a wrong tray just asks you to try again, and stars show how it went. New menu items arrive every 2 shifts (up to 7 items); 3 shifts earn Marigold's headband. A patience bar shows only on the harder difficulty. |
| Pet rescue | Done (test browser) | Six lost puppies wait around town (Old Bonntown, the ridge forest, a harbor dock, Maple Lane, the Speedway and Liberty Green). Pick one up and it trots after you to the new Bonntown Pet Rescue on Maple Lane. Rescued puppies play in the pen; adopt any of them to follow you everywhere. All six earn the flower clip. |
| Photography | Done (test browser) | A camera button in the top bar opens a photo frame with a shutter. Ten places and animals are on the photo list (the lighthouse, Honeynewt Tower, the portal, the forge, the fort flag, the tall ship, the Speedway start line, a dolphin, Biscuit and Marigold). Photos land in an album with the real picture you took. |
| Ridge Run | Done (test browser) | An obstacle course on Revolution Ridge: twelve posts to hop along, a balance beam and a bell on the finish platform, with a best time and medal. It earns the racing helmet. |
| Inventing | Done (test browser) | Twelve glowing parts around town (wood, springs, gears, brass, glass). The forge workbench builds a honeybee kite that flies above you, a spyglass that zooms the camera, and spring shoes for higher jumps, each switchable on and off. |
| The Town Fair | Done (test browser) | A community project on Liberty Green: café shifts put up the bandstand, rescued puppies the pet tent, photos the photo wall, courier runs the bunting and lanterns, and an invention the inventors' corner. When all five are up, the fair opens with fireworks at night. |
| Friendship adventures, historical mysteries, racing, honeycombs | Done earlier | From sections 3 and 4 and the Liberty Letters. |
| Highland Ranch animals (horses, highland cows) | Not yet | Puppies only for now. |

## What's in Downtown 2026 now
- Friends: Marigold Vale (café), Theo Park (stunt plaza), Keeper Wren (lighthouse), each with hearts up to 10 and their own errand.
- Missions: Marigold's mango smoothie, Wren's sealed letter and cipher, Theo's 1,500-point Stunt Show, the Downtown Dash checkpoint race (gold, silver, bronze; relaxed mode has no timers).
- 30 golden honeycombs, with unlocks at 10, 20 and 30.
- Secrets: Biscuit the rooftop dachshund, the time portal, dolphins at the pier, a night-time foghorn, a mid-air spin, best friends, all honeycombs.
- The Honeydew radio: Honeynewt System, 10 original albums (40 songs) composed in code, plus buttons that open the player's own Apple Music or Spotify.
- Child safety: no chat, no accounts, no ads, no purchases, no location, no network calls except loading the 3D engine, two CC0 sky photos and the game's own people files, its own save only, no violence (people hop out of the way of cars, no fall damage).

## Blockers and open questions
- Free CC0 art sites are blocked from the build machine. The three people models came through the npm registry. More realistic humans need MakeHuman's CC0 assets (files2.makehumancommunity.org, or GitHub through cdn.jsdelivr.net/gh); more Quaternius and Kenney variety needs quaternius.com, poly.pizza and kenney.nl.
- Real iPhone and iPad testing is needed for frame rate, touch feel and audio.
- Integration into the arcade's picker, map, Forever Arcade, Favorites and Continue Playing is for the build thread (see HANDOVER.md).
- Native iOS packaging: the code runs in a single full-screen layer with no service worker or network needs, which suits a Capacitor wrapper. That needs an Apple Developer membership and a Mac or cloud build service. Nothing has been submitted.

## Scorecard
No score is claimed yet. Chloe's 9.5/10 target needs her playing it on a real device first.

## Poly Haven graphics upgrade (Jan 2, 2027), branch bonntown/polyhaven

Same upgrade as the Kat-amisu Café (pull request 18): real Poly Haven models and textures from local files, drawn look kept if a file fails.

| Part | Status |
|---|---|
| Café patio: real round tables, chairs, tea set, plants, chalkboard menu | Done, tested |
| Boutique: parquet floor, plaster walls, wood and marble counter, plants | Done, tested |
| Beach house: parquet floor and plaster walls (builder paint too) | Done, tested |
| Pet Rescue plants, Town Fair bake stall (tables, chairs, cakes, croissants) | Done, tested |
| Fallback: every Poly Haven file blocked, drawn look stays, play works | Done, 12 of 12 checks |
| Draw calls: cars 50 to 20 parts, Ridge Run posts and fair flags instanced; downtown 376 to 331 | Done, measured in test browser |
| Outdoor textures (asphalt, brick, grass, cobble) | Not done: not in the café's Poly Haven set, and Poly Haven is blocked from the build computer |
| Realistic people still about 17 draw calls each | Not done: needs a texture atlas per character |
| Real iPhone test | Not done |
