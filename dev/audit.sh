#!/bin/zsh
# Dev only. Runs the interface audit (dev/runs/audit.js) in headless Chrome at several sizes and
# prints what it finds, one issue a line. Exits non-zero if anything is found.
#   dev/audit.sh
# Needs the project served at http://localhost:8766 (python3 -m http.server 8766 from the project root).
found=0
work="$(mktemp -d "${TMPDIR:-/tmp}/roguecaster-audit.XXXXXX")"
# width height query: a desk, a small laptop, a phone on its side, a small phone on its side.
for spec in "1400 875 " "1100 720 " "844 477 touch=1" "667 462 touch=1"; do
  read -r width height query <<< "$spec"
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
    --headless=new --user-data-dir="$work/profile" --no-first-run --disable-extensions --hide-scrollbars \
    --window-size="$width,$height" --virtual-time-budget=60000 \
    --dump-dom "http://localhost:8766/dev/shot.html?run=audit&$query" > "$work/dom.html" 2>/dev/null
  rm -rf "$work/profile"
  python3 dev/audit-report.py "$work/dom.html" "$width" "$height" "$query" || found=1
done
rm -rf "$work"
exit $found
