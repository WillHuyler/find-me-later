// Rebuilds assets/people/*.glb from the CC0 Quaternius files in @netforge/asset-library-files 0.2.0 (lowpoly/).
// One-off tool, not needed to build the game: npm i --no-save @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.5.1 meshoptimizer@0.22.0
// Usage: node scripts/pack-people.mjs <folder with the source .glb files> assets/people
// Unpacks the CC0 Quaternius people (meshopt-compressed in @netforge/asset-library-files) into plain GLBs
// with only the animations Bonntown uses, and without swords or backpacks.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup } from '@gltf-transform/functions';
import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const SRC = process.argv[2], OUT = process.argv[3];
const keep = /(^|\|)(Idle|Idle_Neutral|Walk|Run|Wave|Interact|Roll|Man_Idle|Man_Walk|Man_Run|Man_Jump|Man_Sitting|Man_Clapping|Man_Standing)$/;
for (const name of ['adventurer', 'hooded_adventurer', 'monarch', 'worker']) {
  const doc = await io.read(`${SRC}/${name}.glb`);
  const root = doc.getRoot();
  for (const a of root.listAnimations()) { if (!keep.test(a.getName())) a.dispose(); else a.setName(a.getName().split('|').pop()); }
  for (const n of root.listNodes()) if (/^(Sword|Backpack)/.test(n.getName())) n.dispose();
  for (const e of root.listExtensionsUsed()) if (/meshopt/.test(e.extensionName)) e.dispose();
  await doc.transform(prune(), dedup());
  await io.write(`${OUT}/${name}.glb`, doc);
  console.log(name, root.listAnimations().map((a) => a.getName()).join(','));
}
