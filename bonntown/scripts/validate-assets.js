// Asset and safety checks for Bonntown. Run: node scripts/validate-assets.js (after sh build.sh)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'); let bad = 0;
const fail = (m) => { console.log('FAIL ' + m); bad++; }, ok = (m) => console.log('ok   ' + m);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
// 1. every shipped asset file is named in the license register
const licenses = fs.readFileSync(path.join(ROOT, 'docs/LICENSES.md'), 'utf8');
for (const f of walk(path.join(ROOT, 'assets'))) { const n = path.basename(f); if (licenses.includes(n)) ok('licensed: ' + path.relative(ROOT, f)); else fail('not in docs/LICENSES.md: ' + path.relative(ROOT, f)); }
// 2. model files are real glTF 2.0 binaries and small enough for phones
for (const f of walk(path.join(ROOT, 'assets')).filter((f) => f.endsWith('.glb'))) {
  const b = fs.readFileSync(f); const magic = b.toString('ascii', 0, 4), ver = b.readUInt32LE(4), len = b.readUInt32LE(8);
  if (magic !== 'glTF' || ver !== 2 || len !== b.length) fail('not a valid glTF 2.0 file: ' + f); else if (b.length > 2 * 1024 * 1024) fail('over 2 MB: ' + f); else ok('glTF 2.0, ' + (b.length / 1024 | 0) + ' KB: ' + path.basename(f));
}
// 3. the built game ships the same model files
for (const f of walk(path.join(ROOT, 'assets'))) { const d = path.join(ROOT, 'dist', path.relative(ROOT, f)); if (!fs.existsSync(d) || !fs.readFileSync(d).equals(fs.readFileSync(f))) fail('dist copy missing or different: ' + d); }
// 4. child safety: the game's own code talks to no web address except the 3D engine and sky files, and the two music links
const allowed = ['cdn.jsdelivr.net', 'music.apple.com', 'open.spotify.com'];
for (const f of walk(path.join(ROOT, 'src')).filter((f) => !/\/0[5-7]-vendor/.test(f))) {
  const t = fs.readFileSync(f, 'utf8'); for (const m of t.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) if (!allowed.includes(m[1].toLowerCase())) fail('unexpected web address in ' + path.basename(f) + ': ' + m[0]);
}
ok('web addresses checked');
// 5. the built script parses, and credits Chloe by first name only
const js = fs.readFileSync(path.join(ROOT, 'dist/bonntown.js'), 'utf8'); try { new Function(js); ok('dist/bonntown.js parses'); } catch (e) { fail('dist/bonntown.js: ' + e.message); }
if (!/Created by Chloe/.test(js)) fail('credit line missing');
console.log(bad ? bad + ' problem(s)' : 'all checks passed'); process.exit(bad ? 1 : 0);
