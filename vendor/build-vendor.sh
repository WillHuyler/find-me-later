#!/usr/bin/env bash
# Rebuilds the bundled libraries in vendor/. Needs Node and internet once.
# three.js is pinned to 0.187.0: 0.188.0 turned the lake water grey.
set -e
cd "$(dirname "$0")"
T=$(mktemp -d)
cd "$T"
npm init -y >/dev/null
npm i -s three@0.187.0 cannon-es@0.20.0 esbuild@0.28.2 @fontsource/fredoka
printf "export * from 'three';\nexport { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';\n" > three-entry.js
npx esbuild three-entry.js --bundle --format=esm --minify --legal-comments=eof --outfile=three.module.min.js
npx esbuild node_modules/cannon-es/dist/cannon-es.js --format=esm --minify --outfile=cannon-es.min.js
cd - >/dev/null
cp "$T/three.module.min.js" "$T/cannon-es.min.js" .
for w in 500 600 700; do cp "$T/node_modules/@fontsource/fredoka/files/fredoka-latin-$w-normal.woff2" fonts/; done
