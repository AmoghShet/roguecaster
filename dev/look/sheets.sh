#!/bin/zsh
# sheets.sh <out dir> <frames dir> [<left side> <right side> <left name> <right name>]
#   -- sheets of every model and of one fight, one look beside another.
# The frames are what lshot.sh kept of dev/runs/lookdev.js and dev/runs/boss.js, each run once
# for each look into folders <side>-<run> (renders.sh's <a|b> is the side):
#   <run> = hostiles, weapons, player, fight, over, and a boss's id (its film; the Mill: its fight).
# Without the last four: b beside a, named before and after.
set -e
OUT="$1"; L="$2"; LEFT="${3:-b}"; RIGHT="${4:-a}"; LEFT_NAME="${5:-before}"; RIGHT_NAME="${6:-after}"
T="$L/tmp"; rm -rf "$T"; mkdir -p "$T" "$OUT"
FONT=/System/Library/Fonts/Helvetica.ttc
BG='#0b0b0d'

# half <in> <crop or -> <label> <out> : one labelled picture
half() {
  local crop=(); [[ "$2" != "-" ]] && crop=(-crop "$2" +repage)
  magick "$1" $crop -background $BG -gravity north -splice 0x46 -font $FONT -pointsize 26 -fill '#e6e6e6' -gravity northwest -annotate +16+9 "$3" "$4"
}
# pair <name> <run> <nth frame> <crop or -> <out> : that frame of the run, before beside after
pair() {
  local before=($L/$LEFT-$2/*.jpg) after=($L/$RIGHT-$2/*.jpg)
  half "${before[$3]}" "$4" "$1  ·  $LEFT_NAME" $T/x.png
  half "${after[$3]}" "$4" "$1  ·  $RIGHT_NAME" $T/y.png
  magick $T/x.png $T/y.png -background $BG +smush 8 "$5"
}
# stack <out> <width> <files...> : one under another, at a width
stack() {
  local out="$1" w="$2"; shift 2
  magick "$@" -resize "${w}x" -background $BG -smush 10 -quality 88 "$out"
}
# two <out> <a> <b> : two pairs side by side
two() { magick "$2" "$3" -background $BG +smush 18 "$1" }

# ---- Hostiles, in the order the run takes them.
hostiles=(Scout Brute Spitter Skulker Relay Bulwark Seeder Arrestor Sighter Shade Ram Mite)
for i in {1..12}; do pair "${hostiles[$i]}" hostiles $i 820x720+230+0 $T/h$i.png; done
two $T/r1.png $T/h1.png $T/h2.png; two $T/r2.png $T/h3.png $T/h4.png; two $T/r3.png $T/h5.png $T/h6.png
two $T/r4.png $T/h7.png $T/h8.png; two $T/r5.png $T/h9.png $T/h10.png; two $T/r6.png $T/h11.png $T/h12.png
stack "$OUT/01-hostiles-A.jpg" 2200 $T/r1.png $T/r2.png $T/r3.png
stack "$OUT/02-hostiles-B.jpg" 2200 $T/r4.png $T/r5.png $T/r6.png

# ---- Bosses: a frame of each one's film (the Mill: of its fight, close).
pair "The Riser" riser 8 - $T/b1.png
pair "The Black Heat" blackheat 14 - $T/b2.png
pair "The Salamander" salamander 7 - $T/b3.png
pair "The Salamander, head" salamander 13 - $T/b4.png
pair "The Assay" assay 5 - $T/b5.png
pair "The Die" die 9 - $T/b6.png
pair "The Swarf" swarf 13 - $T/b7.png
pair "The Mill" mill 3 1060x720+220+0 $T/b8.png
stack "$OUT/03-bosses-A.jpg" 2000 $T/b1.png $T/b2.png $T/b3.png $T/b4.png
stack "$OUT/04-bosses-B.jpg" 2000 $T/b5.png $T/b6.png $T/b7.png $T/b8.png

# ---- Weapons: the hand's corner of the picture.
weapons=(Rifle Shotgun Lance Mortar Katana Knife)
ws=()
for i in {1..6}; do pair "${weapons[$i]}" weapons $i 900x600+380+120 $T/w$i.png; ws+=($T/w$i.png); done
stack "$OUT/05-weapons.jpg" 1800 $ws

# ---- The player's figure, and the fight.
views=("Player  ·  as it is played" "Player  ·  close" "Player  ·  from behind")
ps=()
for i in {1..3}; do pair "${views[$i]}" player $i - $T/p$i.png; ps+=($T/p$i.png); done
stack "$OUT/06-player.jpg" 2000 $ps
pair "First person" fight 1 - $T/f1.png
pair "Overhead" over 1 - $T/f2.png
stack "$OUT/07-fight.jpg" 2400 $T/f1.png $T/f2.png
rm -rf "$T"
ls -la "$OUT" | awk '{print $5, $9}'
