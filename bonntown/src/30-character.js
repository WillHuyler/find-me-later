/* ===== BONNTOWN characters: 40 original starting characters and a code-built,
   procedurally animated rig. Clothing is real geometry on the body, so every outfit
   change shows up on the character, not just in a menu. ===== */

BT.SKIN = ['#fde0cc', '#f6cdb0', '#e8b48e', '#cf9670', '#a8704a', '#82502f', '#5e3a22'];
BT.HAIRC = ['#1f1612', '#3b2419', '#6b4226', '#9a6236', '#c98c4c', '#e8c67a', '#f2e2b0', '#b8452a', '#e0663a', '#8a8f96', '#f4f4f4', '#ff8ac4', '#6a8cff', '#7a52c8'];
BT.EYEC = ['#3a2416', '#5a3a1e', '#2e6a9a', '#3d7a4a', '#6a6a6a', '#8a5a2a', '#4a3a8a'];
BT.HAIRS = [['short', 'Short'], ['spiky', 'Spiky'], ['curly', 'Curly'], ['bob', 'Bob'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['pigtails', 'Pigtails'], ['bun', 'Bun'], ['braid', 'Braid'], ['afro', 'Cloud puff'], ['wavy', 'Wavy'], ['buzz', 'Buzz cut'], ['tied', 'Tied back']];
BT.TOPS = [['tee', 'T-shirt'], ['hoodie', 'Hoodie'], ['jacket', 'Jacket'], ['dress', 'Dress'], ['coat', 'Colonial coat'], ['vest', 'Vest and shirt'], ['overalls', 'Overalls'], ['suit', 'Smart suit'], ['racer', 'Racing suit'], ['labcoat', 'Lab coat']];
BT.BOTTOMS = [['shorts', 'Shorts'], ['pants', 'Pants'], ['skirt', 'Skirt'], ['breeches', 'Breeches']];
BT.HATS = [['none', 'No hat'], ['tricorn', 'Tricorn hat'], ['cap', 'Cap'], ['tiara', 'Tiara'], ['helmet', 'Racing helmet'], ['beret', 'Beret'], ['ranch', 'Ranch hat'], ['captain', 'Captain hat'], ['goggles', 'Goggles'], ['beanie', 'Beanie'], ['tophat', 'Top hat'], ['headband', 'Headband'], ['flower', 'Flower clip'], ['hardhat', 'Hard hat']];
BT.ACCS = [['none', 'Nothing'], ['backpack', 'Backpack'], ['satchel', 'Messenger satchel'], ['cape', 'Cape'], ['scarf', 'Scarf'], ['glasses', 'Glasses'], ['shades', 'Sunglasses'], ['camera', 'Camera'], ['toolbelt', 'Tool belt'], ['badge', 'Badge'], ['sash', 'Sash'], ['bowtie', 'Bow tie'], ['necklace', 'Necklace']];
/* wardrobe items you earn in play (your own character's items are always yours) */
BT.LOCKS = { hat: { tricorn: 'Crack the sealed letter', tophat: 'Courier run: Honey for the forge', beret: 'Courier run: The almanac', captain: 'Courier run: Signal from the ridge', ranch: 'Climb the Ridge Trail', goggles: 'Find the harbor treasure', headband: 'Work 3 café shifts', flower: 'Rescue all 6 lost puppies', helmet: 'Finish the Ridge Run' }, acc: { cape: 'Find 20 honeycombs or finish the Liberty Letters' } };
BT.PALETTE = ['#e84a4a', '#ff8a3d', '#ffc83d', '#7ad04a', '#2fb88a', '#2fb6d8', '#3a7ae8', '#6a4ad8', '#c04ad8', '#ff6fae', '#ffffff', '#e8e0d0', '#c8a878', '#8a5a3a', '#4a4a52', '#1e2230', '#1d3a6e', '#2d5a3a', '#7a1e2e', '#f2d8e8'];
BT.PALETTE_EXTRA = ['#d4af37', '#c0c0c8', '#ff3df0', '#00e5c8', '#ff5a1f', '#9bff3d'];

BT.PERKS = {
  jump: { n: 'Super jump', d: 'Jumps 25% higher.' },
  sprint: { n: 'Quick feet', d: 'Runs 12% faster.' },
  drive: { n: 'Speed demon', d: 'Cars go 10% faster and grip better.' },
  swim: { n: 'Born sailor', d: 'Swims 40% faster.' },
  seek: { n: 'Sharp eyes', d: 'Honeycombs within 7 m fly to you, and the compass points to the nearest one.' },
  friend: { n: 'Warm heart', d: 'Every chat with a friend earns an extra heart.' },
  style: { n: 'Trendsetter', d: 'Unlocks six extra metallic and neon colors in the wardrobe.' },
  tinker: { n: 'Tinkerer', d: 'Car turbo recharges twice as fast.' }
};

/* compact preset builder: [id, name, role, gender, skin, hair, hairColor, eyes, top, topC, topC2, bottom, bottomC, shoes, hat, hatC, acc, accC, perk, line] */
const L = (a) => ({ id: a[0], name: a[1], role: a[2], g: a[3], perk: a[18], line: a[19],
  look: { body: a[3] === 'g' ? 'f' : 'm', model: a[0], skin: BT.SKIN[a[4]], hair: a[5], hairColor: BT.HAIRC[a[6]], eyes: BT.EYEC[a[7]], top: a[8], topColor: a[9], topColor2: a[10], bottom: a[11], bottomColor: a[12], shoes: a[13], hat: a[14], hatColor: a[15], acc: a[16], accColor: a[17] } });

BT.CHARS = [
  // ---- 20 girls ----
  L(['g_spy', 'Hattie Quill', 'The Revolutionary Spy', 'g', 1, 'braid', 1, 0, 'coat', '#2a3a5a', '#efe6d2', 'breeches', '#e8e0d0', '#2a1e18', 'tricorn', '#1e2230', 'satchel', '#8a5a3a', 'jump', 'Every secret has a door. I just have to find it.']),
  L(['g_fashion', 'Margo Bloom', 'The Fashion Designer', 'g', 3, 'bob', 0, 1, 'dress', '#ff6fae', '#ffffff', 'skirt', '#ff6fae', '#ffffff', 'beret', '#e84a4a', 'necklace', '#ffffff', 'style', 'Stripes and polka dots? Bold. I love it.']),
  L(['g_inventor', 'Pip Sprocket', 'The Inventor', 'g', 0, 'bun', 8, 3, 'overalls', '#3a7ae8', '#ffc83d', 'pants', '#3a7ae8', '#4a4a52', 'goggles', '#c8a878', 'toolbelt', '#8a5a3a', 'tinker', 'If it squeaks, I can make it sing.']),
  L(['g_rider', 'Juniper Hale', 'The Horse Rider', 'g', 2, 'ponytail', 4, 2, 'vest', '#2d5a3a', '#ffffff', 'pants', '#e8e0d0', '#3b2419', 'ranch', '#c8a878', 'none', '#000000', 'sprint', 'Hold on tight. We ride at sunrise.']),
  L(['g_princess', 'Princess Rosalind', 'The Princess', 'g', 4, 'long', 1, 0, 'dress', '#c04ad8', '#ffc83d', 'skirt', '#c04ad8', '#ffc83d', 'tiara', '#ffc83d', 'necklace', '#ffffff', 'friend', 'A true princess helps first and waves second.']),
  L(['g_detective', 'Ivy Marsh', 'The Detective', 'g', 1, 'wavy', 7, 2, 'jacket', '#c8a878', '#7a1e2e', 'pants', '#4a4a52', '#2a1e18', 'beret', '#7a1e2e', 'glasses', '#1e2230', 'seek', 'Footprints, a feather and one sticky doorknob. Interesting.']),
  L(['g_historian', 'Dr. Clara Penwick', 'The Historian', 'g', 5, 'bun', 0, 0, 'vest', '#7a1e2e', '#f2d8e8', 'skirt', '#2d5a3a', '#3b2419', 'none', '#000000', 'glasses', '#c8a878', 'seek', 'History is just the world\'s longest story. I read ahead.']),
  L(['g_architect', 'Nova Reyes', 'The Architect', 'g', 3, 'tied', 1, 1, 'suit', '#2fb6d8', '#ffffff', 'pants', '#1e2230', '#ffffff', 'hardhat', '#ffc83d', 'badge', '#ffc83d', 'tinker', 'Give me a blank lot and an afternoon.']),
  L(['g_explorer', 'Skye Tanaka', 'The Explorer', 'g', 0, 'pigtails', 0, 0, 'vest', '#c8a878', '#2fb88a', 'shorts', '#8a5a3a', '#4a4a52', 'ranch', '#8a5a3a', 'backpack', '#e84a4a', 'sprint', 'The map ends here? Perfect. That\'s where I start.']),
  L(['g_racer', 'Roxy Vance', 'The Race Car Driver', 'g', 2, 'ponytail', 8, 3, 'racer', '#e84a4a', '#ffffff', 'pants', '#e84a4a', '#1e2230', 'none', '#000000', 'shades', '#1e2230', 'drive', 'Green light means GO.']),
  L(['g_rescuer', 'Willa Fernsby', 'The Animal Rescuer', 'g', 6, 'afro', 1, 0, 'tee', '#2fb88a', '#ffffff', 'shorts', '#3a7ae8', '#ffffff', 'headband', '#ff6fae', 'backpack', '#2fb88a', 'friend', 'Every critter deserves a cozy home.']),
  L(['g_pirate', 'Captain Marina Gale', 'The Pirate Captain', 'g', 3, 'wavy', 7, 2, 'coat', '#7a1e2e', '#ffc83d', 'breeches', '#1e2230', '#2a1e18', 'captain', '#1e2230', 'sash', '#e84a4a', 'swim', 'Treasure is better shared. Mostly.']),
  L(['g_scientist', 'Dr. Lena Okafor', 'The Scientist', 'g', 5, 'curly', 0, 0, 'labcoat', '#ffffff', '#6a4ad8', 'pants', '#6a4ad8', '#4a4a52', 'none', '#000000', 'glasses', '#4a4a52', 'tinker', 'Hypothesis: today will be amazing.']),
  L(['g_entre', 'Bella Sterling', 'The Entrepreneur', 'g', 1, 'long', 5, 2, 'suit', '#1d3a6e', '#ffffff', 'skirt', '#1d3a6e', '#e84a4a', 'none', '#000000', 'necklace', '#ffc83d', 'friend', 'Lemonade stand today. Lemonade empire tomorrow.']),
  L(['g_journalist', 'Daisy Larkspur', 'The Journalist', 'g', 0, 'bob', 8, 3, 'jacket', '#ffc83d', '#1e2230', 'pants', '#1e2230', '#ffffff', 'beret', '#1e2230', 'camera', '#4a4a52', 'seek', 'Breaking news: Bonntown is the best town.']),
  L(['g_agent', 'Agent Zara Knox', 'The Secret Agent', 'g', 4, 'tied', 0, 1, 'suit', '#1e2230', '#4a4a52', 'pants', '#1e2230', '#1e2230', 'none', '#000000', 'shades', '#1e2230', 'jump', 'Mission accepted. Snacks required.']),
  L(['g_artist', 'Poppy Vermillion', 'The Artist', 'g', 2, 'bun', 11, 1, 'overalls', '#2fb6d8', '#ffffff', 'shorts', '#2fb6d8', '#ff6fae', 'beret', '#ff8a3d', 'scarf', '#ffc83d', 'style', 'This sunset needs a little more pink.']),
  L(['g_ranger', 'Aspen Wilder', 'The Wilderness Ranger', 'g', 1, 'braid', 4, 3, 'vest', '#2d5a3a', '#c8a878', 'pants', '#8a5a3a', '#3b2419', 'ranch', '#2d5a3a', 'backpack', '#2d5a3a', 'sprint', 'Leave only footprints. Take only photos.']),
  L(['g_engineer', 'Mira Voltaire', 'The Engineer', 'g', 3, 'ponytail', 0, 0, 'overalls', '#ff8a3d', '#4a4a52', 'pants', '#ff8a3d', '#4a4a52', 'hardhat', '#ff8a3d', 'toolbelt', '#4a4a52', 'tinker', 'Bridges, gears, circuits. Hand me the wrench.']),
  L(['g_mayor', 'Mayor Evelyn Hart', 'The Mayor', 'g', 5, 'wavy', 1, 0, 'suit', '#7a1e2e', '#ffc83d', 'skirt', '#7a1e2e', '#1e2230', 'none', '#000000', 'sash', '#ffc83d', 'friend', 'Good morning, Bonntown! Who needs help today?']),
  // ---- 20 boys ----
  L(['b_messenger', 'Eli Brightwater', 'The Revolutionary Messenger', 'b', 1, 'tied', 2, 0, 'coat', '#1d3a6e', '#efe6d2', 'breeches', '#e8e0d0', '#2a1e18', 'tricorn', '#1e2230', 'satchel', '#8a5a3a', 'sprint', 'Message for the Liberty Hall. Coming through!']),
  L(['b_mechanic', 'Gus Ramirez', 'The Mechanic', 'b', 3, 'short', 0, 0, 'overalls', '#3a7ae8', '#ffffff', 'pants', '#3a7ae8', '#4a4a52', 'cap', '#e84a4a', 'toolbelt', '#4a4a52', 'drive', 'Purrs like a kitten now. A really fast kitten.']),
  L(['b_explorer', 'Kai Whitlock', 'The Explorer', 'b', 2, 'wavy', 5, 2, 'vest', '#c8a878', '#ffffff', 'shorts', '#8a5a3a', '#4a4a52', 'ranch', '#c8a878', 'backpack', '#2d5a3a', 'sprint', 'There\'s always one more hill.']),
  L(['b_captain', 'Captain Owen Drake', 'The Ship Captain', 'b', 4, 'short', 1, 0, 'coat', '#1e2230', '#ffc83d', 'pants', '#ffffff', '#1e2230', 'captain', '#ffffff', 'none', '#000000', 'swim', 'Fair winds and calm seas, crew.']),
  L(['b_detective', 'Felix Holloway', 'The Detective', 'b', 0, 'curly', 7, 2, 'jacket', '#8a5a3a', '#c8a878', 'pants', '#4a4a52', '#2a1e18', 'cap', '#c8a878', 'glasses', '#1e2230', 'seek', 'The clues always add up. Eventually.']),
  L(['b_inventor', 'Max Tinkerton', 'The Inventor', 'b', 1, 'spiky', 5, 3, 'labcoat', '#ffffff', '#ff8a3d', 'pants', '#4a4a52', '#ff8a3d', 'goggles', '#4a4a52', 'toolbelt', '#8a5a3a', 'tinker', 'It\'s not broken. It\'s pre-invented.']),
  L(['b_architect', 'Leo Castellano', 'The Architect', 'b', 3, 'short', 1, 0, 'suit', '#4a4a52', '#2fb6d8', 'pants', '#4a4a52', '#1e2230', 'hardhat', '#ffffff', 'badge', '#2fb6d8', 'tinker', 'Tall, strong and a little bit fancy.']),
  L(['b_historian', 'Theo Ashby', 'The Historian', 'b', 5, 'short', 0, 0, 'vest', '#2d5a3a', '#ffffff', 'pants', '#c8a878', '#3b2419', 'none', '#000000', 'bowtie', '#7a1e2e', 'seek', 'Fun fact: every old building has a story.']),
  L(['b_racer', 'Dash Moreno', 'The Race Car Driver', 'b', 2, 'spiky', 0, 1, 'racer', '#3a7ae8', '#ffc83d', 'pants', '#3a7ae8', '#1e2230', 'helmet', '#ffc83d', 'none', '#000000', 'drive', 'Corners are just straights with style.']),
  L(['b_farmer', 'Wyatt Greenfield', 'The Farmer', 'b', 0, 'wavy', 4, 2, 'overalls', '#3a7ae8', '#e84a4a', 'pants', '#3a7ae8', '#3b2419', 'ranch', '#c8a878', 'scarf', '#e84a4a', 'sprint', 'Up with the rooster, down with the sun.']),
  L(['b_agent', 'Agent Rex Calloway', 'The Secret Agent', 'b', 6, 'buzz', 0, 0, 'suit', '#1e2230', '#ffffff', 'pants', '#1e2230', '#1e2230', 'none', '#000000', 'shades', '#1e2230', 'jump', 'The name\'s Calloway. Rex Calloway.']),
  L(['b_rescuer', 'Benji Oakes', 'The Animal Rescuer', 'b', 1, 'curly', 3, 3, 'hoodie', '#2fb88a', '#ffffff', 'shorts', '#c8a878', '#ffffff', 'cap', '#2fb88a', 'backpack', '#ffc83d', 'friend', 'Shh. The puppy\'s napping.']),
  L(['b_scientist', 'Dr. Arjun Patel', 'The Scientist', 'b', 4, 'short', 0, 0, 'labcoat', '#ffffff', '#2fb6d8', 'pants', '#1d3a6e', '#4a4a52', 'none', '#000000', 'glasses', '#4a4a52', 'tinker', 'Safety goggles on. Science time.']),
  L(['b_entre', 'Miles Ashford', 'The Entrepreneur', 'b', 2, 'short', 2, 2, 'suit', '#1d3a6e', '#ffffff', 'pants', '#1d3a6e', '#2a1e18', 'none', '#000000', 'bowtie', '#e84a4a', 'friend', 'Big ideas, small office, huge smile.']),
  L(['b_blacksmith', 'Jonah Forge', 'The Blacksmith', 'b', 5, 'tied', 0, 0, 'vest', '#4a4a52', '#efe6d2', 'breeches', '#8a5a3a', '#2a1e18', 'none', '#000000', 'toolbelt', '#2a1e18', 'tinker', 'Clang, clang, clang. That\'s the sound of a good horseshoe.']),
  L(['b_journalist', 'Ollie Penhaligon', 'The Journalist', 'b', 0, 'wavy', 8, 2, 'jacket', '#7a1e2e', '#ffffff', 'pants', '#4a4a52', '#ffffff', 'cap', '#1e2230', 'camera', '#1e2230', 'seek', 'Hold that pose. Front page!']),
  L(['b_ranger', 'Cody Birchwood', 'The Wilderness Ranger', 'b', 2, 'short', 3, 3, 'vest', '#2d5a3a', '#c8a878', 'pants', '#2d5a3a', '#3b2419', 'ranch', '#2d5a3a', 'backpack', '#8a5a3a', 'sprint', 'Bear tracks. Big ones. Let\'s go the other way.']),
  L(['b_artist', 'Rafa Solano', 'The Artist', 'b', 3, 'curly', 0, 1, 'tee', '#ffc83d', '#e84a4a', 'shorts', '#3a7ae8', '#ff6fae', 'beanie', '#e84a4a', 'scarf', '#2fb6d8', 'style', 'Paint, spray, draw. Every wall is a canvas. With permission.']),
  L(['b_engineer', 'Sam Okoro', 'The Engineer', 'b', 6, 'buzz', 0, 0, 'overalls', '#ff8a3d', '#ffffff', 'pants', '#ff8a3d', '#4a4a52', 'hardhat', '#ffc83d', 'toolbelt', '#4a4a52', 'tinker', 'Measure twice, build once.']),
  L(['b_timetraveler', 'Atlas Everhart', 'The Time Traveler', 'b', 1, 'spiky', 10, 6, 'coat', '#6a4ad8', '#2fb6d8', 'pants', '#1e2230', '#2fb6d8', 'goggles', '#2fb6d8', 'cape', '#6a4ad8', 'seek', 'I\'ve been to 1776. The snacks were terrible.'])
];
BT.charById = (id) => BT.CHARS.find((c) => c.id === id) || BT.CHARS[0];

/* ---------- geometry for one character ---------- */
const _v = () => new THREE.Vector3();
function part(list, geo, x, y, z, rx, ry, rz, sx, sy, sz, color) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx || 1, sy || 1, sz || 1));
  geo.applyMatrix4(m);
  const n = geo.attributes.position.count, col = new Float32Array(n * 3), c = new THREE.Color(color);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  list.push(geo);
}
const SPH = (r, w, h, ps, pl, ts, tl) => new THREE.SphereGeometry(r, w || 16, h || 12, ps || 0, pl === undefined ? Math.PI * 2 : pl, ts || 0, tl === undefined ? Math.PI : tl);
const CAP = (r, l, s) => new THREE.CapsuleGeometry(r, l, 4, s || 12);
const CYL = (a, b, h, s, hs, open, ts, tl) => new THREE.CylinderGeometry(a, b, h, s || 14, hs || 1, !!open, ts || 0, tl === undefined ? Math.PI * 2 : tl);
const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const RBOX = (w, h, d) => BT.roundBox(w, h, d, Math.min(w, h, d) * 0.35, 2);


/* smooth lathe-turned shapes for a human body: profile is [[y, r], ...] from top to bottom */
const LATHE = (prof, seg, sx, sz) => {
  const pts = prof.map(([y, r]) => new THREE.Vector2(Math.max(0.0005, r), y));
  const g = new THREE.LatheGeometry(pts, seg || 14); g.scale(sx || 1, 1, sz || 1); g.computeVertexNormals(); return g;
};
/* a limb from its top (y=0) down to -len, radius r0 at the top and r1 at the bottom, with a muscle belly */
const LIMB = (r0, r1, len, belly, seg) => {
  const prof = []; const n = 9;
  for (let i = 0; i <= n; i++) { const t = i / n; const r = r0 + (r1 - r0) * t + Math.sin(Math.min(1, t * 1.6) * Math.PI) * (belly || 0); prof.push([-t * len, r]); }
  for (const a of [0.35, 0.75, 1.15, 1.5]) prof.unshift([Math.sin(a) * r0 * 0.85, Math.cos(a) * r0 + 0.0005]); // round top
  for (const a of [0.35, 0.75, 1.15, 1.5]) prof.push([-len - Math.sin(a) * r1 * 0.85, Math.cos(a) * r1 + 0.0005]); // round bottom
  return LATHE(prof, seg || 12);
};
/* limb profile: points [t, r], t 0..1 along the upper bone and 1..2 along the lower; lowerScale is lower length / upper length */
const limbProfile = (pts, len, lowerScale) => {
  const ls = lowerScale || 1, Y = (t) => -(t <= 1 ? t * len : len + (t - 1) * len * ls);
  const prof = pts.map(([t, r]) => [Y(t), r]); const r0 = pts[0][1], r1 = pts[pts.length - 1][1], yE = Y(pts[pts.length - 1][0]);
  for (const a of [0.35, 0.75, 1.15, 1.5]) prof.unshift([Math.sin(a) * r0 * 0.85, Math.cos(a) * r0 + 0.0005]);
  for (const a of [0.35, 0.75, 1.15, 1.5]) prof.push([yE - Math.sin(a) * r1 * 0.85, Math.cos(a) * r1 + 0.0005]);
  return prof;
};
/* a head-shaped skull: a sphere with a narrower jaw, a chin, flatter sides and a rounder back */
const SKULL = (r, seg) => {
  const g = new THREE.SphereGeometry(r, seg || 26, Math.round((seg || 26) * 0.8)); const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const ny = v.y / r, nz = v.z / r;
    let x = v.x * 0.9, y = v.y * 1.1, z = v.z;
    if (ny < 0) { const j = Math.pow(-ny, 1.4); x *= 1 - 0.3 * j; if (nz > -0.2) z += r * 0.06 * j * (nz + 0.2); }
    if (nz < 0) z *= 1.08;
    if (nz > 0.55) z = r * 0.55 + (z - r * 0.55) * 0.72; // flatter face
    if (ny > 0.15 && ny < 0.45 && nz > 0.6) z += r * 0.025; // brow
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); return g;
};

BT.buildCharacter = function (look, opts) {
  if (look && look.model && !(opts && opts.toon) && BT.ARA.ready) { if (BT.araHas(look)) { try { return BT.buildAra(look, opts); } catch (e) { BT.logError('realistic person', e); } } else BT.araLoad(look.model); }
  if (BT.people && BT.people.ready && !(opts && opts.toon)) { try { return BT.buildHuman(look, opts); } catch (e) { BT.logError('people', e); } }
  return BT.buildToon(look, opts);
};
BT.buildToon = function (look, opts) {
  opts = opts || {};
  const lod = opts.lod || 1; // 0.5 = simple NPC
  const seg = lod < 1 ? 8 : 14;
  const root = new THREE.Group();
  root.name = 'character';
  const rig = { root, look };
  const toon = !!opts.toon;
  // human proportions (about 6.8 heads tall for a teen); the toon option keeps the old cartoon figure
  const D = toon ? { thigh: 0.3, shin: 0.3, foot: 0.06, torso: 0.42, upper: 0.24, fore: 0.22, head: 1, sh: 0.2 } : { thigh: 0.4, shin: 0.38, foot: 0.065, torso: 0.5, upper: 0.27, fore: 0.245, head: 0.6, sh: 0.185 };
  rig.D = D;
  const hips = new THREE.Group(); hips.position.y = D.thigh + D.shin + D.foot; root.add(hips);
  const spine = new THREE.Group(); hips.add(spine);
  const head = new THREE.Group(); head.position.y = D.torso + (toon ? 0.07 : 0.045); spine.add(head); head.scale.setScalar(D.head);
  const J0 = () => (toon ? new THREE.Group() : new THREE.Bone()); // human limbs are bones, so arms and legs bend smoothly
  const armL = J0(); armL.position.set(D.sh, D.torso - 0.075, 0); spine.add(armL);
  const armR = J0(); armR.position.set(-D.sh, D.torso - 0.075, 0); spine.add(armR);
  const foreL = J0(); foreL.position.y = -D.upper; armL.add(foreL);
  const foreR = J0(); foreR.position.y = -D.upper; armR.add(foreR);
  const handL = new THREE.Group(); handL.position.y = -D.fore; foreL.add(handL);
  const handR = new THREE.Group(); handR.position.y = -D.fore; foreR.add(handR);
  const legL = J0(); legL.position.set(0.09, 0, 0); hips.add(legL);
  const legR = J0(); legR.position.set(-0.09, 0, 0); hips.add(legR);
  const shinL = J0(); shinL.position.y = -D.thigh; legL.add(shinL);
  const shinR = J0(); shinR.position.y = -D.thigh; legR.add(shinR);
  Object.assign(rig, { hips, spine, head, armL, armR, legL, legR, foreL, foreR, handL, handR, shinL, shinR });

  const sk = look.skin, tc = look.topColor, tc2 = look.topColor2 || '#ffffff', bc = look.bottomColor, hc = look.hairColor;
  const lists = { spine: [], head: [], armL: [], armR: [], legL: [], legR: [], foreL: [], foreR: [], shinL: [], shinR: [], eyes: [], mouth: [], oh: [], tail: [], cape: [] };

  /* torso */
  const T = lists.spine;
  const longTop = look.top === 'coat' || look.top === 'labcoat';
  const tz = toon ? 1 : D.torso / 0.42; // the torso is built at the cartoon height, then stretched to human height
  const lseg = lod < 1 ? 10 : 18;
  if (toon) {
    part(T, CYL(0.15, 0.135, 0.36, seg), 0, 0.2, 0, 0, 0, 0, 1, 1, 0.74, tc);
    part(T, SPH(0.15, seg, 8), 0, 0.37, 0, 0, 0, 0, 1, 0.45, 0.74, look.top === 'overalls' ? tc2 : tc);
  } else {
    // chest, waist and shoulders shaped like a person, wider at the shoulders than the hips
    const chest = LATHE([[0.445, 0.06], [0.43, 0.12], [0.405, 0.152], [0.34, 0.158], [0.27, 0.15], [0.19, 0.132], [0.11, 0.125], [0.06, 0.13]], lseg, 1.12, 0.62);
    part(T, chest, 0, 0, 0, 0, 0, 0, 1, 1, 1, look.top === 'overalls' ? tc2 : tc);
    if (look.top === 'overalls') part(T, LATHE([[0.3, 0.152], [0.19, 0.134], [0.11, 0.127], [0.06, 0.132]], lseg, 1.12, 0.63), 0, 0, 0, 0, 0, 0, 1, 1, 1, tc);
  }
  // hips and seat
  const hipC = look.bottom === 'skirt' || look.top === 'dress' ? (look.top === 'dress' ? tc : bc) : bc;
  if (toon) part(T, SPH(0.14, seg, 8), 0, 0.03, 0, 0, 0, 0, 1, 0.5, 0.76, hipC);
  else part(T, LATHE([[0.09, 0.13], [0.04, 0.138], [-0.02, 0.14], [-0.07, 0.12], [-0.1, 0.06], [-0.105, 0.001]], lseg, 1.12, 0.66), 0, 0, 0, 0, 0, 0, 1, 1, 1, hipC);
  part(T, CYL(toon ? 0.055 : 0.05, toon ? 0.06 : 0.06, toon ? 0.08 : 0.07, 12), 0, toon ? 0.44 : 0.46, 0, 0, 0, 0, 1, 1, 1, sk); // neck
  if (!toon) part(T, LATHE([[0.43, 0.052], [0.41, 0.07], [0.395, 0.001]], 12, 1.25, 0.7), 0, 0, 0.01, 0, 0, 0, 1, 1, 1, look.top === 'dress' || look.top === 'tee' || look.top === 'racer' ? sk : tc); // collar / neckline
  if (look.top === 'overalls') { part(T, RBOX(0.2, 0.2, 0.02), 0, 0.22, 0.106, 0, 0, 0, 1, 1, 1, tc); part(T, RBOX(0.03, 0.2, 0.02), 0.07, 0.33, 0.1, 0, 0, 0, 1, 1, 1, tc); part(T, RBOX(0.03, 0.2, 0.02), -0.07, 0.33, 0.1, 0, 0, 0, 1, 1, 1, tc); part(T, CYL(0.152, 0.137, 0.16, seg), 0, 0.33, 0, 0, 0, 0, 1, 1, 0.745, tc2); part(T, SPH(0.012, 6, 4), 0.07, 0.29, 0.115, 0, 0, 0, 1, 1, 1, '#ffd23c'); part(T, SPH(0.012, 6, 4), -0.07, 0.29, 0.115, 0, 0, 0, 1, 1, 1, '#ffd23c'); }
  if (look.top === 'vest') { part(T, RBOX(0.06, 0.34, 0.02), 0.06, 0.2, 0.108, 0, 0, 0.08, 1, 1, 1, tc); part(T, RBOX(0.06, 0.34, 0.02), -0.06, 0.2, 0.108, 0, 0, -0.08, 1, 1, 1, tc); part(T, RBOX(0.06, 0.34, 0.015), 0, 0.2, 0.104, 0, 0, 0, 1, 1, 1, tc2); }
  if (look.top === 'suit' || look.top === 'jacket' || look.top === 'coat' || look.top === 'labcoat') { part(T, RBOX(0.08, 0.2, 0.015), 0, 0.28, 0.108, 0, 0, 0, 1, 1, 1, tc2); part(T, RBOX(0.03, 0.18, 0.016), 0.045, 0.3, 0.11, 0, 0, 0.35, 1, 1, 1, tc); part(T, RBOX(0.03, 0.18, 0.016), -0.045, 0.3, 0.11, 0, 0, -0.35, 1, 1, 1, tc); }
  if (look.top === 'racer') { part(T, RBOX(0.06, 0.37, 0.012), 0, 0.2, 0.108, 0, 0, 0, 1, 1, 1, tc2); part(T, RBOX(0.31, 0.04, 0.23), 0, 0.27, 0, 0, 0, 0, 1, 1, 1, tc2); }
  if (look.top === 'hoodie') { part(T, CAP(0.09, 0.1, 8), 0, 0.38, -0.12, 1.3, 0, 0, 1.3, 1, 0.8, tc); part(T, RBOX(0.16, 0.08, 0.02), 0, 0.12, 0.108, 0, 0, 0, 1, 1, 1, tc2); }
  if (look.top === 'tee') part(T, RBOX(0.12, 0.1, 0.01), 0, 0.24, 0.108, 0, 0, 0, 1, 1, 1, tc2); // shirt graphic
  if (look.top === 'dress') { part(T, CYL(0.14, 0.27, 0.3, seg), 0, -0.1, 0, 0, 0, 0, 1, 1, 0.85, tc); part(T, CYL(0.272, 0.28, 0.03, seg), 0, -0.25, 0, 0, 0, 0, 1, 1, 0.85, tc2); part(T, RBOX(0.3, 0.035, 0.23), 0, 0.08, 0, 0, 0, 0, 1, 1, 1, tc2); }
  else if (look.bottom === 'skirt') { part(T, CYL(0.14, 0.24, 0.24, seg), 0, -0.07, 0, 0, 0, 0, 1, 1, 0.85, bc); }
  if (longTop) { part(T, CYL(0.15, 0.2, 0.32, seg, 1), 0, -0.1, -0.01, 0, 0, 0, 1, 1, 0.8, tc); }
  // accessories on the torso
  const ac = look.accColor || '#8a5a3a';
  if (look.acc === 'backpack') { part(T, RBOX(0.22, 0.26, 0.11), 0, 0.22, -0.16, 0, 0, 0, 1, 1, 1, ac); part(T, RBOX(0.17, 0.09, 0.03), 0, 0.14, -0.225, 0, 0, 0, 1, 1, 1, '#ffffff'); part(T, RBOX(0.03, 0.3, 0.02), 0.08, 0.24, 0.1, 0, 0, 0, 1, 1, 1, ac); part(T, RBOX(0.03, 0.3, 0.02), -0.08, 0.24, 0.1, 0, 0, 0, 1, 1, 1, ac); }
  if (look.acc === 'satchel') { part(T, RBOX(0.035, 0.5, 0.02), 0, 0.2, 0.105, 0, 0, 0.75, 1, 1, 1, ac); part(T, RBOX(0.035, 0.5, 0.02), 0, 0.2, -0.105, 0, 0, -0.75, 1, 1, 1, ac); part(T, RBOX(0.18, 0.15, 0.07), -0.17, 0.02, 0.02, 0, 0, 0, 1, 1, 1, ac); part(T, RBOX(0.18, 0.06, 0.075), -0.17, 0.07, 0.02, 0, 0, 0, 1, 1, 1, '#5a3a22'); }
  if (look.acc === 'scarf') { part(T, new THREE.TorusGeometry(0.085, 0.04, 8, 16), 0, 0.42, 0, Math.PI / 2, 0, 0, 1, 1, 1, ac); part(T, RBOX(0.07, 0.2, 0.03), 0.05, 0.3, 0.12, 0.1, 0, 0.1, 1, 1, 1, ac); }
  if (look.acc === 'camera') { part(T, RBOX(0.15, 0.1, 0.07), 0, 0.2, 0.15, 0, 0, 0, 1, 1, 1, ac); part(T, CYL(0.035, 0.035, 0.05, 10), 0, 0.2, 0.2, Math.PI / 2, 0, 0, 1, 1, 1, '#222'); part(T, RBOX(0.02, 0.36, 0.02), 0.08, 0.32, 0.1, 0, 0, -0.5, 1, 1, 1, '#222'); }
  if (look.acc === 'toolbelt') { part(T, CYL(0.148, 0.148, 0.05, seg), 0, 0.05, 0, 0, 0, 0, 1, 1, 0.78, ac); part(T, RBOX(0.06, 0.08, 0.05), 0.12, 0.01, 0.07, 0, 0.5, 0, 1, 1, 1, ac); part(T, RBOX(0.06, 0.08, 0.05), -0.12, 0.01, 0.07, 0, -0.5, 0, 1, 1, 1, ac); part(T, RBOX(0.015, 0.12, 0.015), 0.13, 0.07, 0.08, 0, 0, 0, 1, 1, 1, '#c0c0c8'); }
  if (look.acc === 'badge') part(T, CYL(0.03, 0.03, 0.01, 10), 0.07, 0.3, 0.11, Math.PI / 2, 0, 0, 1, 1, 1, ac);
  if (look.acc === 'sash') part(T, RBOX(0.05, 0.48, 0.02), 0, 0.2, 0.108, 0, 0, -0.62, 1, 1, 1, ac);
  if (look.acc === 'bowtie') { part(T, CYL(0, 0.035, 0.05, 4), 0.025, 0.4, 0.105, 0, 0, Math.PI / 2, 1, 1, 0.5, ac); part(T, CYL(0, 0.035, 0.05, 4), -0.025, 0.4, 0.105, 0, 0, -Math.PI / 2, 1, 1, 0.5, ac); }
  if (look.acc === 'necklace') part(T, new THREE.TorusGeometry(0.08, 0.012, 6, 18), 0, 0.39, 0.02, Math.PI / 2 - 0.3, 0, 0, 1, 1, 1, ac);
  if (look.top === 'labcoat') { part(T, RBOX(0.03, 0.03, 0.01), 0.08, 0.27, 0.11, 0, 0, 0, 1, 1, 1, '#2fb6d8'); }

  /* arms: upper arm, forearm (bends at the elbow) and hands with thumbs */
  const sleeve = { tee: 1, dress: 0.3, overalls: 1, vest: 2, hoodie: 2, jacket: 2, coat: 2, suit: 2, racer: 2, labcoat: 2 }[look.top] || 1; // 0 none, 1 short, 2 long
  const sleeveC = look.top === 'vest' || look.top === 'overalls' ? tc2 : tc;
  const aseg = lod < 1 ? 8 : 12;
  for (const sd of ['L', 'R']) {
    const A = lists['arm' + sd], F = lists['fore' + sd];
    if (toon) {
      part(A, CAP(0.052, 0.2, 10), 0, -0.12, 0, 0, 0, 0, 1, 1, 1, sk); part(A, SPH(0.066, 10, 8), 0, 0, 0, 0, 0, 0, 1, 1, 1, sleeveC);
      part(F, CAP(0.048, 0.18, 10), 0, -0.1, 0, 0, 0, 0, 1, 1, 1, sk); part(F, SPH(0.06, 10, 8), 0, -0.24, 0.005, 0, 0, 0, 1, 1.1, 0.9, sk);
      if (sleeve === 2) { part(A, CYL(0.064, 0.06, D.upper, 10), 0, -D.upper / 2, 0, 0, 0, 0, 1, 1, 1, sleeveC); part(F, CYL(0.06, 0.058, D.fore * 0.8, 10), 0, -D.fore * 0.4, 0, 0, 0, 0, 1, 1, 1, sleeveC); }
      else if (sleeve === 1) part(A, CYL(0.064, 0.06, 0.12, 10), 0, -0.05, 0, 0, 0, 0, 1, 1, 1, sleeveC);
      continue;
    }
    part(A, LATHE(limbProfile([[0, 0.047], [0.25, 0.044], [0.75, 0.036], [0.92, 0.034], [1.05, 0.036], [1.35, 0.033], [1.85, 0.026], [1.95, 0.025]], D.upper), aseg, 1, 0.9), 0, 0, 0, 0, 0, 0, 1, 1, 1, sk);
    if (sleeve === 1) part(A, LIMB(0.06, 0.052, D.upper * 0.45, 0.004, aseg), 0, 0.005, 0, 0, 0, 0, 1, 1, 0.95, sleeveC);
    if (sleeve === 2) { part(A, LATHE(limbProfile([[0, 0.06], [0.3, 0.056], [0.9, 0.048], [1.1, 0.048], [1.5, 0.044], [1.86, 0.04]], D.upper, D.fore / D.upper), aseg, 1, 0.93), 0, 0.005, 0, 0, 0, 0, 1, 1, 1, sleeveC); part(F, CYL(0.042, 0.042, 0.025, 10), 0, -D.fore * 0.86, 0, 0, 0, 0, 1, 1, 1, look.top === 'coat' ? tc2 : sleeveC); }
    // hand: palm, fingers together and a thumb, slightly cupped
    const hc2 = look.top === 'racer' ? tc2 : sk;
    part(F, BT.roundBox(0.072, 0.09, 0.034, 0.015, 2), 0, -D.fore - 0.045, 0.004, 0.05, 0, 0, 1, 1, 1, hc2);
    part(F, BT.roundBox(0.066, 0.065, 0.026, 0.012, 2), 0, -D.fore - 0.112, 0.008, 0.12, 0, 0, 1, 1, 1, hc2);
    part(F, CAP(0.012, 0.035, 6), (sd === 'L' ? -1 : 1) * 0.03, -D.fore - 0.045, 0.024, 0.5, 0, (sd === 'L' ? 1 : -1) * 0.5, 1, 1, 1, hc2);
  }
  /* legs: thigh, shin (bends at the knee) and shaped shoes */
  const cover = { shorts: 1, pants: 2, skirt: 0, breeches: 1.5 }[look.bottom] ?? 1;
  for (const sd of ['L', 'R']) {
    const G = lists['leg' + sd], S = lists['shin' + sd];
    if (toon) {
      part(G, CAP(0.066, 0.24, 10), 0, -0.15, 0, 0, 0, 0, 1, 1, 1, cover && look.top !== 'dress' ? bc : sk);
      part(S, CAP(0.06, 0.22, 10), 0, -0.14, 0, 0, 0, 0, 1, 1, 1, cover === 2 && look.top !== 'dress' ? bc : sk);
    } else {
      part(G, LATHE(limbProfile([[0, 0.074], [0.3, 0.068], [0.8, 0.052], [0.95, 0.047], [1.05, 0.046], [1.3, 0.05], [1.55, 0.042], [1.9, 0.032], [1.95, 0.031]], D.thigh, D.shin / D.thigh), aseg, 1, 0.95), 0, 0, 0, 0, 0, 0, 1, 1, 1, sk);
      const lr = D.shin / D.thigh;
      if (cover === 2 && look.top !== 'dress') part(G, LATHE(limbProfile([[0, 0.084], [0.4, 0.074], [0.95, 0.058], [1.1, 0.057], [1.5, 0.054], [1.94, 0.05]], D.thigh, lr), aseg, 1, 1), 0, 0.01, 0, 0, 0, 0, 1, 1, 1, bc);
      else if (cover >= 1 && look.top !== 'dress') part(G, LATHE(limbProfile([[0, 0.084], [0.4, 0.075], cover >= 1.5 ? [1.05, 0.056] : [0.55, 0.07]], D.thigh, lr), aseg, 1, 1), 0, 0.01, 0, 0, 0, 0, 1, 1, 1, bc);
      if (look.bottom === 'breeches') part(G, LATHE(limbProfile([[1.0, 0.052], [1.3, 0.054], [1.6, 0.045], [1.94, 0.036]], D.thigh, lr), aseg, 1, 1), 0, 0, -0.002, 0, 0, 0, 1, 1, 1, '#f4f0e6'); // stockings
    }
    // shoe: rounded toe, heel and sole
    const fy = -D.shin - (toon ? 0.03 : 0.035);
    part(S, BT.roundBox(0.095, 0.07, 0.23, 0.03, 2), 0, fy, 0.045, 0, 0, 0, 1, 1, 1, look.shoes);
    part(S, BT.roundBox(0.1, 0.022, 0.24, 0.009, 1), 0, fy - 0.035, 0.045, 0, 0, 0, 1, 1, 1, '#f4f0e6');
    if (look.bottom === 'breeches') part(S, RBOX(0.05, 0.025, 0.015), 0, fy + 0.02, 0.165, 0, 0, 0, 1, 1, 1, '#d4af37'); // buckle
  }

  /* head */
  const H = lists.head;
  const lipC = '#' + new THREE.Color(sk).lerp(new THREE.Color('#b8504a'), 0.42).getHexString();
  const shade = '#' + new THREE.Color(sk).multiplyScalar(0.86).getHexString();
  if (toon) {
    part(H, SPH(0.2, 20, 16), 0, 0.2, 0, 0, 0, 0, 1, 0.96, 0.95, sk);
    part(H, SPH(0.03, 8, 6), 0, 0.17, 0.19, 0, 0, 0, 1, 0.8, 1, sk);
    for (const sd of [1, -1]) part(H, SPH(0.035, 8, 6), sd * 0.11, 0.14, 0.155, 0, 0, 0, 1, 0.6, 0.3, '#ff9a9a');
  } else {
    part(H, SKULL(0.2, lod < 1 ? 16 : 28), 0, 0.2, 0, 0, 0, 0, 1, 1, 1, sk);
    // nose: bridge and a rounded tip with nostrils
    part(H, CAP(0.014, 0.045, 6), 0, 0.195, 0.182, -0.3, 0, 0, 1, 1, 0.8, sk);
    part(H, SPH(0.021, 10, 8), 0, 0.157, 0.197, 0, 0, 0, 1, 0.85, 0.85, sk);
    for (const sd of [1, -1]) part(H, SPH(0.012, 8, 6), sd * 0.018, 0.152, 0.19, 0, 0, 0, 1, 0.8, 0.8, sk);
    // lips and chin
    part(H, CAP(0.011, 0.05, 6), 0, 0.108, 0.186, 0, 0, Math.PI / 2, 1, 1, 0.8, lipC);
    part(H, CAP(0.013, 0.042, 6), 0, 0.092, 0.182, 0, 0, Math.PI / 2, 1, 1, 0.8, lipC);

  }
  for (const sd of [1, -1]) { // ears with an inner fold
    part(H, SPH(0.042, 10, 8), sd * 0.178, 0.19, -0.01, 0, sd * 0.3, 0, 0.35, 1.15, 0.75, sk);
    if (!toon) part(H, SPH(0.022, 8, 6), sd * 0.186, 0.19, 0.0, 0, sd * 0.3, 0, 0.3, 1, 0.6, shade);
  }
  part(H, RBOX(0.07, toon ? 0.016 : 0.011, 0.018), 0.075, toon ? 0.275 : 0.268, 0.182, 0, 0, -0.08, 1, 1, 1, hc); // brows
  part(H, RBOX(0.07, toon ? 0.016 : 0.011, 0.018), -0.075, toon ? 0.275 : 0.268, 0.182, 0, 0, 0.08, 1, 1, 1, hc);
  const hair = look.hair;
  if (hair !== 'buzz') part(H, SPH(0.212, 20, 12, 0, 6.283, 0, 1.6), 0, 0.215, -0.012, -0.25, 0, 0, 1, 1, 1, hc);
  else part(H, SPH(0.205, 18, 10, 0, 6.283, 0, 1.4), 0, 0.21, -0.005, -0.2, 0, 0, 1, 1, 1, hc);
  const fringe = (y, sc) => part(H, SPH(0.14, 12, 8), 0, 0.31 + (y || 0), 0.1, 0, 0, 0, 1.25, 0.45 * (sc || 1), 0.55, hc);
  if (hair === 'short') { fringe(); }
  if (hair === 'spiky') { for (let i = 0; i < 7; i++) { const a = -1.1 + i * 0.37; part(H, new THREE.ConeGeometry(0.05, 0.14, 6), Math.sin(a) * 0.14, 0.36 + Math.cos(a) * 0.03, Math.cos(a) * 0.08 - 0.02, -0.4 + Math.cos(a) * 0.3, 0, -a * 0.6, 1, 1, 1, hc); } fringe(-0.01, 0.8); }
  if (hair === 'curly' || hair === 'afro') { const R = hair === 'afro' ? 0.26 : 0.215; const n = hair === 'afro' ? 22 : 16; const rr = BT.RNG(5); for (let i = 0; i < n; i++) { const a = rr() * 6.283, b = rr() * 1.3; part(H, SPH(hair === 'afro' ? 0.09 : 0.07, 8, 6), Math.cos(a) * Math.sin(b) * R, 0.24 + Math.cos(b) * R * 0.75, Math.sin(a) * Math.sin(b) * R - 0.03, 0, 0, 0, 1, 1, 1, hc); } }
  if (hair === 'bob') { part(H, CYL(0.215, 0.235, 0.22, 18, 1, true), 0, 0.17, -0.02, 0, 0, 0, 1, 1, 0.98, hc); fringe(-0.005, 1.1); }
  if (hair === 'long' || hair === 'wavy') { part(H, CYL(0.212, 0.24, 0.42, 20, 4, true, Math.PI * 0.42, Math.PI * 1.16), 0, 0.06, -0.01, 0.06, 0, 0, 1, 1, 0.95, hc); part(H, SPH(0.24, 16, 6, Math.PI * 0.42, Math.PI * 1.16, Math.PI * 0.55, Math.PI * 0.45), 0, -0.1, -0.01, 0, 0, 0, 1, 0.5, 0.95, hc); part(H, CAP(0.06, 0.3, 8), 0.17, 0.08, 0.0, 0, 0, 0, 1, 1, 1, hc); part(H, CAP(0.06, 0.3, 8), -0.17, 0.08, 0.0, 0, 0, 0, 1, 1, 1, hc); fringe(); if (hair === 'wavy') for (let i = -2; i <= 2; i++) part(H, SPH(0.06, 8, 6), i * 0.08, -0.13, -0.12, 0, 0, 0, 1, 1, 1, hc); }
  if (hair === 'bun') { part(H, SPH(0.09, 12, 10), 0, 0.42, -0.06, 0, 0, 0, 1, 1, 1, hc); fringe(-0.01, 0.8); }
  if (hair === 'tied') { part(H, SPH(0.06, 10, 8), 0, 0.2, -0.21, 0, 0, 0, 1, 1, 1, hc); part(H, CYL(0.025, 0.025, 0.02, 8), 0, 0.2, -0.24, Math.PI / 2, 0, 0, 1, 1, 1, '#1e2230'); fringe(-0.01, 0.9); }
  if (hair === 'pigtails') { part(H, SPH(0.08, 10, 8), 0.21, 0.24, -0.05, 0, 0, 0, 1, 1.3, 1, hc); part(H, SPH(0.08, 10, 8), -0.21, 0.24, -0.05, 0, 0, 0, 1, 1.3, 1, hc); fringe(); }
  if (hair === 'ponytail' || hair === 'braid') { fringe(); }
  // eyes (separate mesh for blinking)
  const E = lists.eyes;
  for (const s of [1, -1]) {
    if (toon) {
      part(E, SPH(0.042, 12, 10), s * 0.075, 0.215, 0.168, 0, 0, 0, 0.9, 1.15, 0.5, '#ffffff');
      part(E, SPH(0.03, 10, 8), s * 0.075, 0.21, 0.186, 0, 0, 0, 0.95, 1.1, 0.4, look.eyes);
      part(E, SPH(0.016, 8, 6), s * 0.075, 0.208, 0.196, 0, 0, 0, 1, 1, 0.4, '#140d0a');
      part(E, SPH(0.008, 6, 4), s * 0.075 + 0.01, 0.222, 0.2, 0, 0, 0, 1, 1, 0.4, '#ffffff');
    } else {
      part(E, SPH(0.036, 14, 10), s * 0.072, 0.215, 0.168, 0, 0, s * 0.06, 1.15, 0.62, 0.55, '#f4f0ea');
      part(E, SPH(0.019, 12, 8), s * 0.072, 0.214, 0.185, 0, 0, 0, 1, 1, 0.45, look.eyes);
      part(E, SPH(0.009, 8, 6), s * 0.072, 0.214, 0.193, 0, 0, 0, 1, 1, 0.4, '#0d0806');
      part(E, SPH(0.004, 6, 4), s * 0.072 + 0.007, 0.222, 0.196, 0, 0, 0, 1, 1, 0.4, '#ffffff');
      part(E, SPH(0.039, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.42), s * 0.072, 0.212, 0.166, 0.25, 0, 0, 1.15, 0.75, 0.6, shade); // upper lid
      part(E, RBOX(0.075, 0.006, 0.01), s * 0.072, 0.235, 0.188, 0.2, 0, s * -0.06, 1, 1, 1, '#2a1a12'); // lash line
    }
  }
  // mouth: smile arc and an "oh" shape
  if (toon) part(lists.mouth, new THREE.TorusGeometry(0.04, 0.008, 6, 14, Math.PI), 0, 0.125, 0.185, Math.PI, 0, 0, 1, 0.8, 1, '#7a2a2a');
  else part(lists.mouth, new THREE.TorusGeometry(0.03, 0.004, 5, 14, Math.PI), 0, 0.106, 0.19, Math.PI, 0, 0, 1, 0.45, 1, '#6a2a26'); // the line between the lips
  part(lists.oh, SPH(toon ? 0.022 : 0.016, 10, 8), 0, toon ? 0.115 : 0.1, toon ? 0.183 : 0.188, 0, 0, 0, 1, 1.2, 0.4, '#4a1a1a');
  // hats
  const hatC = look.hatColor;
  const hat = look.hat;
  if (hat === 'tricorn') { part(H, CYL(0.3, 0.3, 0.04, 3), 0, 0.38, 0, 0, Math.PI / 3, 0, 1, 1, 1, hatC); part(H, CYL(0.17, 0.2, 0.14, 16), 0, 0.44, -0.01, 0, 0, 0, 1, 1, 1, hatC); part(H, new THREE.TorusGeometry(0.29, 0.012, 4, 3), 0, 0.395, 0, Math.PI / 2, 0, Math.PI / 3 + Math.PI / 6, 1, 1, 1, '#d4af37'); }
  if (hat === 'cap') { part(H, SPH(0.215, 16, 8, 0, 6.283, 0, 1.5), 0, 0.23, 0, -0.1, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.15, 0.15, 0.02, 16, 1, false, -1.2, 2.4), 0, 0.32, 0.14, 0.08, 0, 0, 1, 1, 1.25, hatC); }
  if (hat === 'tiara') { part(H, new THREE.TorusGeometry(0.17, 0.012, 6, 20, Math.PI), 0, 0.37, 0.03, -1.2, 0, 0, 1, 1, 1, hatC); for (let i = -2; i <= 2; i++) part(H, new THREE.ConeGeometry(0.02, 0.07 - Math.abs(i) * 0.012, 4), i * 0.06, 0.42 - Math.abs(i) * 0.012, 0.11, -0.3, 0, 0, 1, 1, 1, hatC); part(H, SPH(0.018, 8, 6), 0, 0.42, 0.14, 0, 0, 0, 1, 1, 1, '#ff6fae'); }
  if (hat === 'helmet') { part(H, SPH(0.255, 18, 14), 0, 0.22, 0, 0, 0, 0, 1, 1, 1.02, hatC); part(H, RBOX(0.3, 0.1, 0.1), 0, 0.23, 0.2, 0, 0, 0, 1, 1, 1, '#1e2230'); part(H, RBOX(0.06, 0.4, 0.27), 0, 0.3, -0.02, 0, 0, 0, 1, 1, 1, '#ffffff'); }
  if (hat === 'beret') part(H, CYL(0.21, 0.2, 0.06, 18), 0.03, 0.39, -0.01, 0.15, 0, -0.18, 1, 1, 1, hatC);
  if (hat === 'ranch') { part(H, CYL(0.32, 0.32, 0.025, 20), 0, 0.36, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.15, 0.18, 0.16, 16), 0, 0.44, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.182, 0.182, 0.035, 16), 0, 0.385, 0, 0, 0, 0, 1, 1, 1, '#5a3a22'); }
  if (hat === 'captain') { part(H, CYL(0.23, 0.2, 0.1, 18), 0, 0.4, 0, -0.1, 0, 0, 1, 1, 1.05, hatC); part(H, CYL(0.15, 0.15, 0.02, 16, 1, false, -1, 2), 0, 0.35, 0.13, 0.1, 0, 0, 1, 1, 1.2, '#1e2230'); part(H, CYL(0.03, 0.03, 0.01, 8), 0, 0.41, 0.21, Math.PI / 2, 0, 0, 1, 1, 1, '#d4af37'); }
  if (hat === 'goggles') { part(H, new THREE.TorusGeometry(0.205, 0.018, 6, 24), 0, 0.3, 0, Math.PI / 2 - 0.25, 0, 0, 1, 1, 1, '#4a4a52'); for (const s of [1, -1]) part(H, CYL(0.05, 0.05, 0.05, 12), s * 0.07, 0.33, 0.17, Math.PI / 2 - 0.35, 0, 0, 1, 1, 1, hatC); }
  if (hat === 'beanie') { part(H, SPH(0.222, 16, 10, 0, 6.283, 0, 1.55), 0, 0.225, 0, -0.1, 0, 0, 1, 1.1, 1, hatC); part(H, SPH(0.05, 8, 6), 0, 0.47, -0.02, 0, 0, 0, 1, 1, 1, '#ffffff'); }
  if (hat === 'tophat') { part(H, CYL(0.27, 0.27, 0.02, 18), 0, 0.37, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.16, 0.16, 0.26, 18), 0, 0.5, 0, 0, 0, 0, 1, 1, 1, hatC); }
  if (hat === 'headband') part(H, new THREE.TorusGeometry(0.205, 0.02, 6, 24), 0, 0.29, 0, Math.PI / 2 - 0.35, 0, 0, 1, 1, 1, hatC);
  if (hat === 'flower') { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; part(H, SPH(0.025, 6, 4), 0.15 + Math.cos(a) * 0.03, 0.35 + Math.sin(a) * 0.03, 0.08, 0, 0, 0, 1, 1, 0.5, hatC); } part(H, SPH(0.02, 6, 4), 0.15, 0.35, 0.09, 0, 0, 0, 1, 1, 1, '#ffd23c'); }
  if (hat === 'hardhat') { part(H, SPH(0.225, 16, 8, 0, 6.283, 0, 1.6), 0, 0.24, 0, -0.08, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.27, 0.27, 0.02, 18), 0, 0.27, 0.02, -0.08, 0, 0, 1, 1, 1, hatC); }
  if (look.acc === 'glasses' || look.acc === 'shades') { const gc = look.acc === 'shades' ? '#111' : look.accColor || '#333'; for (const s of [1, -1]) part(H, look.acc === 'shades' ? CYL(0.045, 0.045, 0.012, 12) : new THREE.TorusGeometry(0.042, 0.008, 6, 14), s * 0.075, 0.215, 0.2, Math.PI / 2 * (look.acc === 'shades' ? 1 : 0), 0, 0, 1, 1, 1, gc); part(H, RBOX(0.05, 0.01, 0.01), 0, 0.22, 0.205, 0, 0, 0, 1, 1, 1, gc); }

  // tail hair (ponytail / braid) and cape swing on their own pivots
  if (hair === 'ponytail' || hair === 'braid') {
    if (hair === 'ponytail') { part(lists.tail, CAP(0.065, 0.26, 8), 0, -0.17, 0, 0, 0, 0, 1, 1, 0.9, hc); part(lists.tail, SPH(0.05, 8, 6), 0, 0.0, 0, 0, 0, 0, 1, 1, 1, '#ff6fae'); }
    else { for (let i = 0; i < 5; i++) part(lists.tail, SPH(0.055 - i * 0.004, 8, 6), 0, -0.05 - i * 0.075, 0, 0, 0, 0, 1, 1, 0.85, hc); part(lists.tail, SPH(0.03, 6, 4), 0, -0.42, 0, 0, 0, 0, 1, 1, 1, look.hatColor !== '#000000' ? look.hatColor : '#e84a4a'); }
  }
  if (look.acc === 'cape') part(lists.cape, RBOX(0.36, 0.7, 0.02), 0, -0.35, 0, 0, 0, 0, 1, 1, 1, ac);

  const mat = opts.material || BT.mats.vc;
  const mk = (list, parent, name) => { if (!list.length) return null; const m = new THREE.Mesh(BT.mergeGeos(list), mat); m.name = name; m.castShadow = true; m.receiveShadow = false; parent.add(m); return m; };
  mk(lists.spine, spine, 'torso'); mk(lists.head, head, 'head');
  if (toon) {
    mk(lists.armL, armL, 'armL'); mk(lists.armR, armR, 'armR'); mk(lists.legL, legL, 'legL'); mk(lists.legR, legR, 'legR');
    mk(lists.foreL, foreL, 'foreL'); mk(lists.foreR, foreR, 'foreR'); mk(lists.shinL, shinL, 'shinL'); mk(lists.shinR, shinR, 'shinR');
  } else {
    // one skinned mesh per limb: the upper and lower parts blend around the elbow or knee, so there is no seam
    root.updateMatrixWorld(true);
    const skin = (upper, lower, jointLen, b0, b1, name) => {
      for (const g of lower) g.translate(0, -jointLen, 0);
      const geo = BT.mergeGeos(upper.concat(lower)); const p = geo.attributes.position, n = p.count;
      const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), band = jointLen * 0.14;
      for (let i = 0; i < n; i++) { const t = clamp((-p.getY(i) - (jointLen - band)) / (band * 2), 0, 1); const w = t * t * (3 - 2 * t); si[i * 4] = 0; si[i * 4 + 1] = 1; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; }
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
      const m = new THREE.SkinnedMesh(geo, mat); m.name = name; m.castShadow = true; m.frustumCulled = false;
      m.position.copy(b0.position); b0.parent.add(m); m.updateMatrixWorld(true);
      m.bind(new THREE.Skeleton([b0, b1])); return m;
    };
    skin(lists.armL, lists.foreL, D.upper, armL, foreL, 'armL'); skin(lists.armR, lists.foreR, D.upper, armR, foreR, 'armR');
    skin(lists.legL, lists.shinL, D.thigh, legL, shinL, 'legL'); skin(lists.legR, lists.shinR, D.thigh, legR, shinR, 'legR');
  }
  rig.eyes = mk(lists.eyes, head, 'eyes'); if (rig.eyes) { rig.eyes.castShadow = false; rig.eyes.position.set(0, 0.215, 0); rig.eyes.geometry.translate(0, -0.215, 0); }
  rig.mouth = mk(lists.mouth, head, 'mouth'); rig.oh = mk(lists.oh, head, 'oh'); if (rig.oh) rig.oh.visible = false;
  if (lists.tail.length) { const tp = new THREE.Group(); tp.position.set(0, hair === 'braid' ? 0.18 : 0.3, -0.2); head.add(tp); mk(lists.tail, tp, 'tail'); rig.tail = tp; }
  if (lists.cape.length) { const cp = new THREE.Group(); cp.position.set(0, 0.38, -0.12); spine.add(cp); mk(lists.cape, cp, 'cape'); rig.cape = cp; }
  if (rig.mouth) rig.mouth.castShadow = false;
  if (rig.oh) rig.oh.castShadow = false;

  // the torso is modelled at cartoon height; stretch it to the human torso and keep the head on top
  const tm = spine.getObjectByName('torso'); if (tm && tz !== 1) tm.scale.y = tz;
  rig.prop = { torso: tz, head: D.head };
  if (rig.cape) rig.cape.position.y = 0.38 * tz;
  rig.hipBase = D.thigh + D.shin + D.foot; hips.position.y = rig.hipBase;
  // soft contact shadow so characters sit on the ground even with shadows off
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), BT.mats.blob);
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.02; blob.renderOrder = 1; root.add(blob); rig.blob = blob;

  rig.state = { phase: 0, blinkT: 2 + Math.random() * 3, blink: 0, expr: 'smile', exprT: 0, tailV: 0, tailA: 0, capeA: 0, capeV: 0, lookYaw: 0, lookT: 3, wave: 0, dance: 0 };
  rig.anim = (dt, s) => BT.animateRig(rig, dt, s);
  rig.setExpr = (e, t) => { rig.state.expr = e; rig.state.exprT = t || 0; };
  rig.dispose = () => root.traverse((o) => { if (o.geometry && o !== blob) o.geometry.dispose(); });
  return rig;
};


/* hats and glasses on their own, in the head frame of the cartoon figure (head centre at y 0.2, radius 0.2) */
BT.buildHatParts = function (look) {
  const H = []; const RBOX = (w, h, d) => BT.roundBox(w, h, d, Math.min(w, h, d) * 0.35, 2);
  const hatC = look.hatColor;
  const hat = look.hat;
  if (hat === 'tricorn') { part(H, CYL(0.3, 0.3, 0.04, 3), 0, 0.38, 0, 0, Math.PI / 3, 0, 1, 1, 1, hatC); part(H, CYL(0.17, 0.2, 0.14, 16), 0, 0.44, -0.01, 0, 0, 0, 1, 1, 1, hatC); part(H, new THREE.TorusGeometry(0.29, 0.012, 4, 3), 0, 0.395, 0, Math.PI / 2, 0, Math.PI / 3 + Math.PI / 6, 1, 1, 1, '#d4af37'); }
  if (hat === 'cap') { part(H, SPH(0.215, 16, 8, 0, 6.283, 0, 1.5), 0, 0.23, 0, -0.1, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.15, 0.15, 0.02, 16, 1, false, -1.2, 2.4), 0, 0.32, 0.14, 0.08, 0, 0, 1, 1, 1.25, hatC); }
  if (hat === 'tiara') { part(H, new THREE.TorusGeometry(0.17, 0.012, 6, 20, Math.PI), 0, 0.37, 0.03, -1.2, 0, 0, 1, 1, 1, hatC); for (let i = -2; i <= 2; i++) part(H, new THREE.ConeGeometry(0.02, 0.07 - Math.abs(i) * 0.012, 4), i * 0.06, 0.42 - Math.abs(i) * 0.012, 0.11, -0.3, 0, 0, 1, 1, 1, hatC); part(H, SPH(0.018, 8, 6), 0, 0.42, 0.14, 0, 0, 0, 1, 1, 1, '#ff6fae'); }
  if (hat === 'helmet') { part(H, SPH(0.255, 18, 14), 0, 0.22, 0, 0, 0, 0, 1, 1, 1.02, hatC); part(H, RBOX(0.3, 0.1, 0.1), 0, 0.23, 0.2, 0, 0, 0, 1, 1, 1, '#1e2230'); part(H, RBOX(0.06, 0.4, 0.27), 0, 0.3, -0.02, 0, 0, 0, 1, 1, 1, '#ffffff'); }
  if (hat === 'beret') part(H, CYL(0.21, 0.2, 0.06, 18), 0.03, 0.39, -0.01, 0.15, 0, -0.18, 1, 1, 1, hatC);
  if (hat === 'ranch') { part(H, CYL(0.32, 0.32, 0.025, 20), 0, 0.36, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.15, 0.18, 0.16, 16), 0, 0.44, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.182, 0.182, 0.035, 16), 0, 0.385, 0, 0, 0, 0, 1, 1, 1, '#5a3a22'); }
  if (hat === 'captain') { part(H, CYL(0.23, 0.2, 0.1, 18), 0, 0.4, 0, -0.1, 0, 0, 1, 1, 1.05, hatC); part(H, CYL(0.15, 0.15, 0.02, 16, 1, false, -1, 2), 0, 0.35, 0.13, 0.1, 0, 0, 1, 1, 1.2, '#1e2230'); part(H, CYL(0.03, 0.03, 0.01, 8), 0, 0.41, 0.21, Math.PI / 2, 0, 0, 1, 1, 1, '#d4af37'); }
  if (hat === 'goggles') { part(H, new THREE.TorusGeometry(0.205, 0.018, 6, 24), 0, 0.3, 0, Math.PI / 2 - 0.25, 0, 0, 1, 1, 1, '#4a4a52'); for (const s of [1, -1]) part(H, CYL(0.05, 0.05, 0.05, 12), s * 0.07, 0.33, 0.17, Math.PI / 2 - 0.35, 0, 0, 1, 1, 1, hatC); }
  if (hat === 'beanie') { part(H, SPH(0.222, 16, 10, 0, 6.283, 0, 1.55), 0, 0.225, 0, -0.1, 0, 0, 1, 1.1, 1, hatC); part(H, SPH(0.05, 8, 6), 0, 0.47, -0.02, 0, 0, 0, 1, 1, 1, '#ffffff'); }
  if (hat === 'tophat') { part(H, CYL(0.27, 0.27, 0.02, 18), 0, 0.37, 0, 0, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.16, 0.16, 0.26, 18), 0, 0.5, 0, 0, 0, 0, 1, 1, 1, hatC); }
  if (hat === 'headband') part(H, new THREE.TorusGeometry(0.205, 0.02, 6, 24), 0, 0.29, 0, Math.PI / 2 - 0.35, 0, 0, 1, 1, 1, hatC);
  if (hat === 'flower') { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; part(H, SPH(0.025, 6, 4), 0.15 + Math.cos(a) * 0.03, 0.35 + Math.sin(a) * 0.03, 0.08, 0, 0, 0, 1, 1, 0.5, hatC); } part(H, SPH(0.02, 6, 4), 0.15, 0.35, 0.09, 0, 0, 0, 1, 1, 1, '#ffd23c'); }
  if (hat === 'hardhat') { part(H, SPH(0.225, 16, 8, 0, 6.283, 0, 1.6), 0, 0.24, 0, -0.08, 0, 0, 1, 1, 1, hatC); part(H, CYL(0.27, 0.27, 0.02, 18), 0, 0.27, 0.02, -0.08, 0, 0, 1, 1, 1, hatC); }
  if (look.acc === 'glasses' || look.acc === 'shades') { const gc = look.acc === 'shades' ? '#111' : look.accColor || '#333'; for (const s of [1, -1]) part(H, look.acc === 'shades' ? CYL(0.045, 0.045, 0.012, 12) : new THREE.TorusGeometry(0.042, 0.008, 6, 14), s * 0.075, 0.215, 0.2, Math.PI / 2 * (look.acc === 'shades' ? 1 : 0), 0, 0, 1, 1, 1, gc); part(H, RBOX(0.05, 0.01, 0.01), 0, 0.22, 0.205, 0, 0, 0, 1, 1, 1, gc); }

  return H.length ? BT.mergeGeos(H) : null;
};

/* Procedural animation. s = { speed, mode, grounded, vy, turn, t } */
BT.animateRig = function (rig, dt, s) {
  const st = rig.state;
  const sp = s.speed || 0;
  const mode = s.mode || 'idle';
  const k = Math.min(1, dt * 12);
  const set = (o, rx, ry, rz) => { o.rotation.x += (rx - o.rotation.x) * k; o.rotation.y += ((ry || 0) - o.rotation.y) * k; o.rotation.z += ((rz || 0) - o.rotation.z) * k; };
  const J = (kl, kr, el, er) => { if (rig.shinL) { set(rig.shinL, kl, 0, 0); set(rig.shinR, kr, 0, 0); } if (rig.foreL) { set(rig.foreL, el, 0, 0); set(rig.foreR, er, 0, 0); } };
  st.phase += dt * (mode === 'swim' ? 5 : sp > 0.2 ? (rig.D && rig.D.thigh > 0.35 ? 2.1 + sp * 1.0 : 2.6 + sp * 1.25) : 0);
  const ph = st.phase;
  let hipY = rig.hipBase || 0.66, lean = 0, bob = 0;
  if (mode === 'walk' || mode === 'run') {
    const run = mode === 'run' ? 1 : Math.min(1, sp / 4);
    const amp = 0.45 + run * 0.45;
    set(rig.legL, Math.sin(ph) * amp * 0.8 - 0.05, 0, 0); set(rig.legR, -Math.sin(ph) * amp * 0.8 - 0.05, 0, 0);
    set(rig.armL, -Math.sin(ph) * amp * 0.7, 0, -0.13 - run * 0.08); set(rig.armR, Math.sin(ph) * amp * 0.7, 0, 0.13 + run * 0.08);
    J(0.1 + Math.max(0, Math.sin(ph + 1.3)) * amp * 1.5, 0.1 + Math.max(0, -Math.sin(ph + 1.3)) * amp * 1.5, -0.25 - run * 1.0, -0.25 - run * 1.0);
    bob = Math.abs(Math.cos(ph)) * (0.03 + run * 0.04);
    lean = 0.05 + run * 0.18;
    set(rig.spine, lean, Math.sin(ph) * 0.08, 0);
    set(rig.head, -lean * 0.6, -Math.sin(ph) * 0.05, 0);
  } else if (mode === 'jump' || mode === 'fall') {
    const up = (s.vy || 0) > 0;
    set(rig.legL, up ? -0.7 : 0.25, 0, 0); set(rig.legR, up ? 0.15 : -0.35, 0, 0); J(up ? 1.1 : 0.3, up ? 0.4 : 0.5, -0.5, -0.5);
    set(rig.armL, -2.4, 0, -0.35); set(rig.armR, -2.4, 0, 0.35);
    set(rig.spine, 0.1, 0, 0); set(rig.head, -0.1, 0, 0);
    if (st.expr === 'smile' && !st.exprT) rig.oh && (rig.oh.visible = true);
  } else if (mode === 'swim') {
    hipY = 0.3;
    set(rig.spine, 1.25, 0, Math.sin(ph * 0.5) * 0.1);
    set(rig.head, -1.0, 0, 0);
    set(rig.legL, 0.1 + Math.sin(ph * 1.6) * 0.35, 0, 0); set(rig.legR, 0.1 - Math.sin(ph * 1.6) * 0.35, 0, 0); J(0.25 + Math.sin(ph * 1.6) * 0.2, 0.25 - Math.sin(ph * 1.6) * 0.2, -0.1, -0.1);
    set(rig.armL, -2.6 + Math.sin(ph) * 1.4, 0, -0.3); set(rig.armR, -2.6 - Math.sin(ph) * 1.4, 0, 0.3);
  } else if (mode === 'sit') {
    hipY = rig.D ? rig.D.shin * 0.95 + rig.D.foot : 0.5;
    set(rig.legL, -1.45, 0, 0.06); set(rig.legR, -1.45, 0, -0.06); J(1.35, 1.35, -0.9, -0.9);
    set(rig.armL, -0.75, 0, -0.18 + (s.turn || 0) * 0.25); set(rig.armR, -0.75, 0, 0.18 + (s.turn || 0) * 0.25);
    set(rig.spine, -0.05, 0, (s.turn || 0) * -0.08); set(rig.head, 0, (s.turn || 0) * 0.3, 0);
  } else if (mode === 'dance') {
    st.dance += dt * 6;
    const d = st.dance;
    bob = Math.abs(Math.sin(d)) * 0.07;
    set(rig.legL, Math.sin(d) * 0.3, 0, 0.1); set(rig.legR, -Math.sin(d) * 0.3, 0, -0.1);
    set(rig.armL, -2.5 + Math.sin(d * 2) * 0.4, 0, -0.5); set(rig.armR, -2.5 - Math.sin(d * 2) * 0.4, 0, 0.5); J(0.2 + Math.abs(Math.sin(d)) * 0.3, 0.2 + Math.abs(Math.cos(d)) * 0.3, -0.9, -0.9);
    set(rig.spine, 0, Math.sin(d) * 0.4, Math.sin(d * 0.5) * 0.12); set(rig.head, 0, Math.sin(d) * 0.2, Math.sin(d * 2) * 0.1);
  } else {
    // idle: breathing, glances around, the odd wave
    st.lookT -= dt;
    if (st.lookT < 0) { st.lookT = 2.5 + Math.random() * 4; st.lookYaw = (Math.random() - 0.5) * 1.1; }
    const br = Math.sin(performance.now() / 700) * 0.02;
    set(rig.legL, 0, 0, 0.03); set(rig.legR, 0, 0, -0.03);
    if (st.wave > 0) { st.wave -= dt; set(rig.armR, -2.5, 0, 0.3 + Math.sin(st.wave * 14) * 0.3); set(rig.armL, br, 0, -0.08); J(0.04, 0.04, -0.15, -0.5); }
    else { set(rig.armL, br, 0, -0.15); set(rig.armR, -br, 0, 0.15); J(0.04, 0.04, -0.14, -0.14); }
    set(rig.spine, br, 0, 0); set(rig.head, 0, st.lookYaw, 0);
  }
  rig.hips.position.y += (hipY + bob - rig.hips.position.y) * Math.min(1, dt * 14);
  // blink
  st.blinkT -= dt;
  if (st.blinkT < 0) { st.blink = 0.14; st.blinkT = 2 + Math.random() * 4; }
  if (st.blink > 0) st.blink -= dt;
  if (rig.eyes) rig.eyes.scale.y = st.blink > 0 ? 0.12 : st.expr === 'happy' ? 0.6 : st.expr === 'surprised' ? 1.25 : 1;
  // expression
  if (st.exprT > 0) { st.exprT -= dt; if (st.exprT <= 0) { st.expr = 'smile'; st.exprT = 0; } }
  if (rig.mouth) {
    const open = st.expr === 'surprised' || ((mode === 'jump' || mode === 'fall') && st.expr === 'smile');
    rig.mouth.visible = !open; if (rig.oh) rig.oh.visible = open;
    rig.mouth.scale.set(st.expr === 'happy' ? 1.35 : 1, st.expr === 'happy' ? 1.4 : st.expr === 'focused' ? 0.4 : 1, 1);
  }
  // hair and cape: damped pendulums pushed by speed
  const push = mode === 'swim' ? 0 : Math.min(1.2, sp * 0.18);
  if (rig.tail) { const target = 0.25 + push + (mode === 'jump' ? -0.4 : 0); st.tailV += ((target - st.tailA) * 40 - st.tailV * 6) * dt; st.tailA += st.tailV * dt; rig.tail.rotation.x = st.tailA + Math.sin(st.phase) * push * 0.15; rig.tail.rotation.z = Math.sin(st.phase * 0.5) * 0.12 * (0.3 + push); }
  if (rig.cape) { const target = 0.1 + push * 0.9; st.capeV += ((target - st.capeA) * 30 - st.capeV * 5) * dt; st.capeA += st.capeV * dt; rig.cape.rotation.x = st.capeA + Math.sin(st.phase * 1.3) * 0.05 * (1 + push); }
};
