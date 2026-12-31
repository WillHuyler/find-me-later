# Wraps three.js's GLTFLoader and SkeletonUtils (MIT) into a classic-script factory, BT.vendorGLTF(THREE),
# so Bonntown can load the CC0 Quaternius people without a bundler or a second copy of Three.js.
import re, sys, os
here = os.path.dirname(os.path.abspath(__file__))
def unthree(src):
    def rep(m):
        names = [n.strip() for n in m.group(1).split(',') if n.strip()]
        return 'const { ' + ', '.join(names) + ' } = THREE;'
    return re.sub(r"import \{([^}]*)\} from 'three';", rep, src, flags=re.S)
bgu = open(os.path.join(here, 'BufferGeometryUtils.js')).read()
m = re.search(r'function toTrianglesDrawMode\(.*?\n\}\n', bgu, flags=re.S)
tri = m.group(0)
gl = unthree(open(os.path.join(here, 'GLTFLoader.js')).read())
gl = gl.replace("import { toTrianglesDrawMode } from '../utils/BufferGeometryUtils.js';", '').replace('export { GLTFLoader };', '')
su = unthree(open(os.path.join(here, 'SkeletonUtils.js')).read())
su = re.sub(r'export \{[^}]*\};?', '', su, flags=re.S)
for code, label in [(gl, 'GLTFLoader'), (su, 'SkeletonUtils')]:
    assert 'import ' not in re.sub(r'//.*|/\*.*?\*/', '', code, flags=re.S), label + ' still imports'
# toTrianglesDrawMode needs a few three names of its own
out = ("/* three.js GLTFLoader and SkeletonUtils, MIT licensed (see vendor/LICENSE-three-MIT.txt). Wrapped for Bonntown. */\n"
       "BT.vendorGLTF = function (THREE) {\n"
       "const SU = (function () {\n" + su + "\nreturn { clone, retarget, retargetClip };\n})();\n"
       "const GL = (function () {\nconst { TrianglesDrawMode } = THREE;\n" + gl + "\n" + tri + "\nreturn GLTFLoader;\n})();\n"
       "return { GLTFLoader: GL, SkeletonUtils: SU };\n};\n")
open(sys.argv[1], 'w').write(out)
print('vendor gltf ok', len(out))
