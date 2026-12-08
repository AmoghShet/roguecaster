#!/bin/zsh
# Dev only. Photographs a dev run with headless Chrome.
#   dev/shot.sh "<query>" <out.png> [width] [height]
#   dev/shot.sh "run=ui&screen=start" /tmp/start.png
# Needs the project served at http://localhost:8766 (python3 -m http.server 8766 from the project root).
# The page runs 87 px shorter than the window asked for, and the picture is then taken at the full
# window: ask for height + 87 when a run measures or places things by the page's size.
set -e
query="$1"
out="$2"
width="${3:-1280}"
height="${4:-720}"
# A fresh profile per shot: nothing is cached, and two shots can run at once.
profile="$(mktemp -d "${TMPDIR:-/tmp}/roguecaster-shot.XXXXXX")"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --user-data-dir="$profile" --no-first-run --disable-extensions --hide-scrollbars \
  --run-all-compositor-stages-before-draw \
  --window-size="$width,$height" --virtual-time-budget=20000 \
  --screenshot="$out" "http://localhost:8766/dev/shot.html?$query" >/dev/null 2>&1
rm -rf "$profile"
echo "$out"
