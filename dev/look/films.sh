#!/bin/zsh
# films.sh <out dir> [port] [boss]  -- every boss's film as the game plays it, with its sound:
# <n>-<Name>.mp4, in the order the game meets them. With a boss's id, that one alone. Run from the
# project's root.
# The pictures and the sound of a film are made together, a frame of one to a frame of the other,
# by dev/runs/boss.js (&sound=1) in a headless Chrome, and kept by dev/look/film-server.py, which
# this starts and stops. The sound is at the level the game plays it at: nothing is brought up.
# One headless Chrome at a time.
set -e
OUT="$1"; PORT="${2:-8771}"; ONLY="$3"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/roguecaster-films.XXXXXX")"
mkdir -p "$OUT"
python3 dev/look/film-server.py $PORT "$WORK" 2>/dev/null &
server=$!
trap 'kill $server 2>/dev/null; rm -rf "$WORK"' EXIT
sleep 1
n=0
for film in "riser The-Riser" "blackheat The-Black-Heat" "salamander The-Salamander" "assay The-Assay" "die The-Die" "swarf The-Swarf" "mill The-Mill"; do
  set -- ${=film}; n=$((n + 1))
  [[ -n "$ONLY" && "$1" != "$ONLY" ]] && continue
  profile="$(mktemp -d "${TMPDIR:-/tmp}/roguecaster-shot.XXXXXX")"
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
    --headless=new --user-data-dir="$profile" --no-first-run --disable-extensions --mute-audio \
    --window-size=960,627 \
    "http://127.0.0.1:$PORT/dev/shot.html?run=boss&ui=off&seed=7&boss=$1&film=2000&step=2&sound=1" >/dev/null 2>&1 &
  for i in {1..180}; do [[ -f "$WORK/$1/done" ]] && break; sleep 1; done
  pkill -f "user-data-dir=$profile" || true
  sleep 1; rm -rf "$profile"
  [[ -f "$WORK/$1/done" ]] || { echo "$1: no film came back"; exit 1 }
  pictures=$(ls "$WORK/$1"/f*.jpg | wc -l | tr -d ' ')
  seconds=$(( pictures / 30.0 ))
  # A picture shows the game a frame or two after the sound of that frame begins: the sound
  # gives up its first 25 ms. It is faded out under the film's last black.
  ffmpeg -loglevel error -y -framerate 30 -i "$WORK/$1/f%03d.jpg" -ss 0.025 -i "$WORK/$1/sound.wav" -t $seconds \
    -af "afade=t=out:st=$(( seconds - 0.4 )):d=0.4" \
    -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$OUT/$n-$2.mp4"
  printf "%s: %s, %.1f s\n" "$1" "$(cat "$WORK/$1/done")" $seconds
done
