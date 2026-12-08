#!/bin/zsh
# Dev only. Takes the Archive's picture of each district from the game itself and writes
# assets/archive/<district>.jpg. Run again when a district's look changes.
#   tools/archive-pictures.sh
# Needs the project served at http://localhost:8766, as dev/shot.sh does.
set -e
root="${0:A:h:h}"
work="$(mktemp -d "${TMPDIR:-/tmp}/roguecaster-pictures.XXXXXX")"
mkdir -p "$root/assets/archive"
for id in foundry quenchHall slagDeep synodVault; do
  "$root/dev/shot.sh" "run=portrait&ui=off&id=$id" "$work/$id.png" 1280 807 >/dev/null
  # The stage is the middle 1280 x 720 of the shot.
  sips -c 720 1280 "$work/$id.png" --out "$work/$id-stage.png" >/dev/null
  sips -Z 960 -s format jpeg -s formatOptions 82 "$work/$id-stage.png" --out "$root/assets/archive/$id.jpg" >/dev/null
  echo "assets/archive/$id.jpg"
done
rm -rf "$work"
