#!/bin/zsh
# sheets.sh <out dir> <frames dir>  -- the look-dev comparison sheets, from the frames lshot.sh kept (one folder a run: hostiles, shade, weapons, player, ideas, over, f-<boss>, b-mill)
set -e
L="$2"
OUT="$1"
T=$L/tmp; rm -rf $T; mkdir -p $T "$OUT" "$OUT/standalone"
FONT=/System/Library/Fonts/Helvetica.ttc
BG='#0b0b0d'

# half <in> <crop or -> <label> <out> : one labelled picture
half() {
  local crop=(); [[ "$2" != "-" ]] && crop=(-crop "$2" +repage)
  magick "$1" $crop -background $BG -gravity north -splice 0x46 -font $FONT -pointsize 26 -fill '#e6e6e6' -gravity northwest -annotate +16+9 "$3" "$4"
}
# pair <name> <game> <treated> <crop or -> <out> [left label] [right label]
pair() {
  half "$2" "$4" "${6:-$1  ·  game}" $T/a.png
  half "$3" "$4" "${7:-$1  ·  treated}" $T/b.png
  magick $T/a.png $T/b.png -background $BG +smush 8 "$5"
}
# stack <out> <width> <files...> : one under another, at a width
stack() {
  local out="$1" w="$2"; shift 2
  magick "$@" -background $BG -smush 10 -resize "${w}x" -quality 88 "$out"
}
find1() { print -l $1/*-$2.jpg | head -1 }

# ---- Hostiles: before | after, two to a row.
hostiles=(scout brute spitter skulker relay bulwark seeder arrestor sighter shade ram mite)
for id in $hostiles; do
  dir=$L/hostiles; [[ $id == shade ]] && dir=$L/shade
  pair "${(C)id}" $(find1 $dir $id-game) $(find1 $dir $id-treated) 820x720+230+0 $T/h-$id.png
  cp $(find1 $dir $id-treated) "$OUT/standalone/hostile-$id.jpg"
done
row() { magick "$@" -background $BG +smush 16 $T/row-$RANDOM.png }
sheet2() { # sheet2 <out> <ids...> : pairs two to a row
  local out="$1"; shift; local rows=()
  while (( $# )); do
    magick $T/h-$1.png $T/h-$2.png -background $BG +smush 18 $T/r-$1.png; rows+=($T/r-$1.png); shift 2
  done
  stack "$out" 2200 $rows
}
sheet2 "$OUT/01-hostiles-before-after-A.jpg" scout brute spitter skulker relay bulwark
sheet2 "$OUT/02-hostiles-before-after-B.jpg" seeder arrestor sighter shade ram mite

# ---- Bosses: before | after, one to a row.
typeset -A boss
boss=(riser "f-riser/014 f-riser/015 The Riser" blackheat "f-blackheat/026 f-blackheat/027 The Black Heat" salamander "f-salamander/012 f-salamander/013 The Salamander" assay "f-assay/008 f-assay/009 The Assay" die "f-die/016 f-die/017 The Die" swarf "f-swarf/024 f-swarf/025 The Swarf" mill "b-mill/004 b-mill/005 The Mill")
for id in riser blackheat salamander assay die swarf mill; do
  parts=(${=boss[$id]})
  crop=-; [[ $id == mill ]] && crop=1060x720+220+0
  pair "${parts[3,-1]}" $L/${parts[1]}-*.jpg $L/${parts[2]}-*.jpg $crop $T/b-$id.png
  cp $L/${parts[2]}-*.jpg "$OUT/standalone/boss-$id.jpg"
done
stack "$OUT/03-bosses-before-after-A.jpg" 2000 $T/b-riser.png $T/b-blackheat.png $T/b-salamander.png $T/b-assay.png
stack "$OUT/04-bosses-before-after-B.jpg" 2000 $T/b-die.png $T/b-swarf.png $T/b-mill.png
# The Salamander's head as well: its film ends on it.
pair "The Salamander, head" $L/f-salamander/024-*.jpg $L/f-salamander/025-*.jpg - $T/b-salamander-head.png
cp $L/f-salamander/025-*.jpg "$OUT/standalone/boss-salamander-head.jpg"

# ---- Weapons: before | after, the hand's corner of the picture.
ws=()
for id in rifle shotgun lance mortar katana knife; do
  pair "${(C)id}" $(find1 $L/weapons $id-game) $(find1 $L/weapons $id-treated) 900x600+380+120 $T/w-$id.png
  ws+=($T/w-$id.png)
  cp $(find1 $L/weapons $id-treated) "$OUT/standalone/weapon-$id.jpg"
done
stack "$OUT/05-weapons-before-after.jpg" 1800 $ws

# ---- The player's figure.
ps=()
for view in "as-it-is-played:As it is played" "close:Close" "from-behind:From behind"; do
  key=${view%%:*}; label=${view#*:}
  pair "Player  ·  $label" $(find1 $L/player "player-$key-game") $(find1 $L/player "player-$key-treated") - $T/p-$key.png
  ps+=($T/p-$key.png)
  cp $(find1 $L/player "player-$key-treated") "$OUT/standalone/player-$key.jpg"
done
stack "$OUT/06-player-before-after.jpg" 2000 $ps

# ---- The ideas, each alone against the game, on one fight.
I=$L/ideas; O=$L/over
N=0
idea() { N=$((N + 1)); pair x $(find1 $1 "$2") $(find1 $1 "$3") - $T/i-$N.png "$4" "$5"; REPLY=$T/i-$N.png }
idea $I fight-game fight-1-surface-detail "First person  ·  game" "1  ·  surface detail on models: noise, worn edges, panel lines, derived normals, roughness by material"; a=$REPLY
idea $O overhead-game overhead-1-surface-detail "Overhead  ·  game" "1  ·  surface detail on models"; b=$REPLY
stack "$OUT/07-idea-1-surface-detail.jpg" 2400 $a $b

zoom() { magick "$1" -crop 420x420+30+140 +repage -filter Lanczos -resize 640x640 -background $BG -gravity north -splice 0x46 -font $FONT -pointsize 24 -fill '#e6e6e6' -gravity northwest -annotate +12+10 "$2" "$3" }
idea $I fight-game fight-2a-occlusion-from-the-site "First person  ·  game" "2a  ·  occlusion from the site (walls, floor, darker from below)"; a=$REPLY
idea $I fight-game fight-2b-occlusion-between-parts "First person  ·  game" "2b  ·  screen-space occlusion between a model's parts"; b=$REPLY
idea $I fight-game fight-2c-shadow-map "First person  ·  game (round blob shadows)" "2c  ·  soft directional shadow map"; c=$REPLY
zoom $(find1 $I fight-game) "game" $T/z0.png
zoom $(find1 $I fight-2a-occlusion-from-the-site) "2a site occlusion" $T/z1.png
zoom $(find1 $I fight-2b-occlusion-between-parts) "2b between parts" $T/z2.png
zoom $(find1 $I fight-2c-shadow-map) "2c shadow map" $T/z3.png
magick $T/z0.png $T/z1.png $T/z2.png $T/z3.png -background $BG +smush 8 $T/zrow.png
idea $O overhead-game overhead-2c-shadow-map "Overhead  ·  game (round blob shadows)" "2c  ·  soft directional shadow map"; d=$REPLY
idea $O overhead-game overhead-2b-occlusion-between-parts "Overhead  ·  game" "2b  ·  screen-space occlusion between parts"; e=$REPLY
stack "$OUT/08-idea-2-occlusion-and-shadows.jpg" 2400 $a $b $c $T/zrow.png $d $e

idea $I fight-game fight-3a-rim "First person  ·  game (it has a rim light already)" "3a  ·  rim raised, and coloured by the room's light"; a=$REPLY
idea $I fight-game fight-3b-fog-that-carries-light "First person  ·  game (even distance fog)" "3b  ·  fog that carries light: lamps and live lights glow in the air"; b=$REPLY
idea $I fight-3c-bloom-off fight-game "3c  ·  bloom off" "3c  ·  bloom as the game has it"; c=$REPLY
idea $I fight-game fight-3c-bloom-wider-and-stronger "3c  ·  bloom as the game has it" "3c  ·  bloom wider and stronger"; d=$REPLY
idea $O overhead-game overhead-3b-fog-that-carries-light "Overhead  ·  game" "3b  ·  fog that carries light"; e=$REPLY
stack "$OUT/09-idea-3-rim-fog-bloom.jpg" 2400 $a $b $c $d $e

idea $I fight-game fight-models-treated "First person  ·  game" "Models treated: 1 + 2a + 2b + 2c + 3a"; a=$REPLY
idea $I fight-game fight-everything "First person  ·  game" "Everything: models treated + fog that carries light"; b=$REPLY
idea $O overhead-game overhead-models-treated "Overhead  ·  game" "Models treated: 1 + 2a + 2b + 2c + 3a"; c=$REPLY
idea $O overhead-game overhead-everything "Overhead  ·  game" "Everything: models treated + fog that carries light"; d=$REPLY
stack "$OUT/10-everything-before-after.jpg" 2400 $a $b $c $d
cp $(find1 $I fight-models-treated) "$OUT/standalone/scene-first-person-models-treated.jpg"
cp $(find1 $I fight-everything) "$OUT/standalone/scene-first-person-everything.jpg"
cp $(find1 $O overhead-models-treated) "$OUT/standalone/scene-overhead-models-treated.jpg"
cp $(find1 $O overhead-everything) "$OUT/standalone/scene-overhead-everything.jpg"

# ---- Standalone sheets: the treated pictures alone.
cell() { local crop=(); [[ "$2" != "-" ]] && crop=(-crop "$2" +repage); magick "$1" $crop -resize "$3" -background $BG -gravity north -splice 0x40 -font $FONT -pointsize 24 -fill '#e6e6e6' -gravity northwest -annotate +12+8 "$4" "$5" }
cells=()
for id in $hostiles; do cell "$OUT/standalone/hostile-$id.jpg" 820x720+230+0 640x "${(C)id}" $T/s-$id.png; cells+=($T/s-$id.png); done
magick montage $cells -tile 4x -geometry +6+6 -background $BG -quality 88 "$OUT/11-standalone-hostiles.jpg"
cells=()
for id in riser blackheat salamander salamander-head assay die swarf mill; do parts=(${=boss[${id%-head}]}); name="${parts[3,-1]}"; [[ $id == *-head ]] && name="$name, head"; crop=-; [[ $id == mill ]] && crop=1060x596+220+62; cell "$OUT/standalone/boss-$id.jpg" $crop 1100x "$name" $T/s-$id.png; cells+=($T/s-$id.png); done
magick montage $cells -tile 2x -geometry +6+6 -background $BG -quality 88 "$OUT/12-standalone-bosses.jpg"
cells=()
for id in rifle shotgun lance mortar katana knife; do cell "$OUT/standalone/weapon-$id.jpg" 900x600+380+120 800x "${(C)id}" $T/s-$id.png; cells+=($T/s-$id.png); done
for key in as-it-is-played close from-behind; do cell "$OUT/standalone/player-$key.jpg" 900x600+190+60 800x "Player, ${key//-/ }" $T/s-$key.png; cells+=($T/s-$key.png); done
magick montage $cells -tile 3x -geometry +6+6 -background $BG -quality 88 "$OUT/13-standalone-weapons-and-player.jpg"
rm -rf $T
ls -la "$OUT" | awk '{print $5, $9}'
