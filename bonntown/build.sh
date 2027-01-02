#!/bin/sh
# Builds Bonntown: dist/bonntown.js (for the arcade) and dist/index.html (plays on its own).
set -e
cd "$(dirname "$0")"
mkdir -p dist
python3 vendor/make-vendor.py src/05-vendor-exr.js
python3 vendor/make-vendor-gltf.py src/06-vendor-gltf.js
{ echo "/* Bonntown by Orange Beach Games. Created by Chloe, Founder and Creative Director. */"; echo "(function(){'use strict';"; cat src/*.js; echo "})();"; } > dist/bonntown.js
node -e "new Function(require('fs').readFileSync('dist/bonntown.js','utf8'));console.log('syntax ok')"
python3 - <<'PY'
js=open('dist/bonntown.js').read()
html='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#0b1230">
<title>Bonntown</title>
<meta name="claude:search" content="Bonntown is a 3D open-world adventure game for kids by Orange Beach Games. Explore a sunny waterfront town where 1776 meets 2026, drive made-up off-roaders and luxury cars, make friends, crack a secret code and collect golden honeycombs. Touch controls for phones, with an in-game radio of original pop music.">
<style>html,body{margin:0;height:100%;background:#0b1230;overflow:hidden;overscroll-behavior:none}</style>
</head><body>
<script>'''+js.replace('</script','<\\/script')+'''
BT.start(document.body);
</script></body></html>'''
open('dist/index.html','w').write(html)
print('dist/index.html', len(html)//1024, 'KB')
PY
mkdir -p dist/assets/people && cp assets/people/*.glb dist/assets/people/
mkdir -p dist/assets/kids && cp assets/kids/*.glb dist/assets/kids/
mkdir -p dist/assets/polyhaven/props dist/assets/polyhaven/textures && cp assets/polyhaven/props/* dist/assets/polyhaven/props/ && cp assets/polyhaven/textures/* dist/assets/polyhaven/textures/
