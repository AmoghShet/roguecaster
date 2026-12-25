#!/bin/zsh
# renders.sh <frames dir> <side> [port]  -- every run sheets.sh wants, kept under <frames dir>/<side>-<run>.
# A side is one look: a letter for this checkout on port 8766, another for the checkout to
# compare against, served on another port.
# One headless Chrome at a time.
set -e
here="${0:a:h}"; L="$1"; side="$2"; export PORT="${3:-8766}"
shot() { "$here/lshot.sh" "$1" "$L/$side-$2" 1280 807 | tail -1 }
shot "run=lookdev&ui=off&seed=7&set=hostiles" hostiles
shot "run=lookdev&ui=off&seed=7&set=weapons&wave=4" weapons
shot "run=lookdev&ui=off&seed=7&set=player&wave=4" player
shot "run=lookdev&ui=off&seed=7&set=fight&wave=4" fight
shot "run=lookdev&ui=off&seed=7&set=fight&wave=4&view=over" over
for boss in riser blackheat salamander assay die swarf; do
  shot "run=boss&ui=off&seed=7&boss=$boss&film=16&step=36" $boss
done
shot "run=boss&ui=off&seed=7&boss=mill&fight=8&every=1&close=2.4,0.95,0.7" mill
