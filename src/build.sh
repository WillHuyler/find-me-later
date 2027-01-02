#!/usr/bin/env bash
# Joins the parts in this folder into the game. Run from anywhere: bash src/build.sh
set -e
cd "$(dirname "$0")"
cat m3core.js m3levels.js part17.js part18.js > part17full.js
python3 -c "
import os
parts=[open(f).read() for f in ['part1.html','part2.js','part3.js','part4.js','part5.js','part6.js','part7.js']]
s=''.join(parts).replace('/*PART8*/',open('part8.js').read())
extra=''.join(open(f).read() for f in ['part9.js','part10.js','part11.js','part12.js','part13.js','part14.js','part15.js','part16.js','part17full.js','part19.js','part20.js','part21.js','part22.js','part23.js','part24.js','part25.js','part26.js','part27.js','part28.js','part29.js','part30.js','part31.js','part32.js','part33.js','part34.js','part35.js','part37.js','part38.js','part39.js','part40.js','part42.js','part43.js','part44.js','part45.js','part46.js','part47.js','part48.js','part49.js','part50.js','part51.js','part52.js','part53.js','part55.js','part56.js','part57.js','part58.js','part59.js','part60.js','part61.js','part62.js','part63.js','part64.js','part65.js','part66.js','part67.js','part68.js','part69.js','part70.js','part71.js','part72.js','part73.js','part74.js','part75.js','part76.js','part78.js','part79.js','part80.js','part81.js','part82.js','part83.js','part84.js','part85.js','part86.js','part87.js','part88.js','part89.js','part90.js','part91.js','part92.js','part93.js','part94.js','part95.js','part96.js','part97.js','part98.js','part99.js','part100.js','part101.js','part102.js','part103.js','part104.js','part105.js','part106.js','part107.js','part108.js','part109.js','part110.js'] if os.path.exists(f))
s=s.replace('/*PART9*/',extra)
open('../index.html','w').write(s)" && node -e "const h=require('fs').readFileSync('../index.html','utf8');const m=h.match(/<script>([\s\S]*)<\/script>/);try{new Function(m[1]);console.log('syntax ok')}catch(e){console.log('SYNTAX',e.message)}" && node ../tests/dupes.js
