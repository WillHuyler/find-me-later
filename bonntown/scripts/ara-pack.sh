#!/bin/bash
# Shrinks ara3d GLBs for the web: 512px WebP textures, quantized and meshopt-compressed geometry.
# Usage: ara-pack.sh IN_DIR OUT_DIR
set -e
GT=${GT:-npx gltf-transform}; mkdir -p "$2"; T=$(mktemp -d)
for f in "$1"/*.glb; do n=$(basename "$f"); [ -f "$2/$n" ] && continue
  $GT resize "$f" "$T/a.glb" --width 512 --height 512 >/dev/null
  $GT webp "$T/a.glb" "$T/b.glb" --quality 80 >/dev/null
  $GT prune "$T/b.glb" "$T/c.glb" >/dev/null
  [ -f "$2/$n" ] && continue || true
  $GT meshopt "$T/c.glb" "$2/$n" --level medium >/dev/null 2>&1 || { echo "meshopt failed on $n, quantizing"; $GT quantize "$T/c.glb" "$2/$n" >/dev/null; }
done
rm -rf "$T"
