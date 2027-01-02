# Turns three.js's EXRLoader (MIT) and fflate (MIT) into a classic-script factory, BT.vendorEXR(THREE),
# so Bonntown can read the CC0 HDRI skies without a bundler or a second copy of Three.js.
import re, sys, os
here = os.path.dirname(os.path.abspath(__file__))
ff = open(os.path.join(here, 'fflate.module.js')).read()
ff = re.sub(r'^export \{[^}]*\};?\s*$', '', ff, flags=re.M)
ff = re.sub(r'^export (function|var|const|let|class) ', r'\1 ', ff, flags=re.M)
assert 'export ' not in re.sub(r'//.*', '', ff), 'fflate still has exports'
ex = open(os.path.join(here, 'EXRLoader.js')).read()
m = re.search(r"import \{([^}]*)\} from 'three';", ex)
names = [n.strip() for n in m.group(1).split(',') if n.strip()]
ex = ex.replace(m.group(0), 'const { ' + ', '.join(names) + ' } = THREE;')
ex = ex.replace("import * as fflate from '../libs/fflate.module.js';", '')
ex = ex.replace('export { EXRLoader };', '')
out = "/* three.js EXRLoader and fflate, MIT licensed (see vendor/LICENSE-three-MIT.txt). Wrapped for Bonntown. */\nBT.vendorEXR = function (THREE) {\nconst fflate = (function () {\n" + ff + "\nreturn { unzlibSync };\n})();\n" + ex + "\nreturn EXRLoader;\n};\n"
open(sys.argv[1], 'w').write(out)
print('vendor ok', len(out))
