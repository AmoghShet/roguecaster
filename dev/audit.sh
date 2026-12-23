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
# A phone held upright: the handheld's own checks (dev/runs/upright.js), in a frame of the phone's
# size (dev/phone.html). Two common phones with the browser's bars up and without, the smallest
# iPhone, a narrow Android, a large phone.
for size in 390x664 390x763 375x548 360x640 430x839; do
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
    --headless=new --user-data-dir="$work/profile" --no-first-run --disable-extensions --hide-scrollbars \
    --window-size=500,900 --virtual-time-budget=60000 \
    --dump-dom "http://localhost:8766/dev/phone.html?size=$size&hold=portrait&run=upright" > "$work/dom.html" 2>/dev/null
  rm -rf "$work/profile"
  python3 - "$work/dom.html" "$size" <<'PY' || found=1
import html, re, sys
page = open(sys.argv[1], encoding="utf-8").read()
report = html.unescape(re.search(r'<pre id="phoneReport"[^>]*>(.*?)</pre>', page, re.S).group(1))
lines = report.splitlines()
if not lines:
    print(f"upright at {sys.argv[2]}: no report (the run did not finish)")
    sys.exit(1)
failed = [line for line in lines if line.startswith("FAIL")]
print(lines[0])
for line in failed:
    print("  " + line)
sys.exit(1 if failed or "all" not in lines[0] else 0)
PY
done
# A controller: the game played by a stand-in for one (dev/runs/pad.js), menus and both views,
# and then on a phone that is never touched. Each is stopped after two minutes whatever happens,
# so that a check that loops cannot hold the machine.
for spec in "1400 788 run=pad" "844 390 run=pad&hold=side"; do
read -r width height query <<< "$spec"
perl -e 'alarm 120; exec @ARGV' "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --user-data-dir="$work/profile" --no-first-run --disable-extensions --hide-scrollbars \
  --window-size="$width,$height" --virtual-time-budget=60000 \
  --dump-dom "http://localhost:8766/dev/shot.html?$query" > "$work/dom.html" 2>/dev/null
rm -rf "$work/profile"
python3 - "$work/dom.html" <<'PY' || found=1
import html, re, sys
page = open(sys.argv[1], encoding="utf-8").read()
found = re.search(r'<pre id="padReport"[^>]*>(.*?)</pre>', page, re.S)
if not found:
    print("controller: no report (the run did not finish)")
    sys.exit(1)
lines = html.unescape(found.group(1)).splitlines()
failed = [line for line in lines if line.startswith("FAIL")]
print(lines[0])
for line in failed:
    print("  " + line)
sys.exit(1 if failed or "all" not in lines[0] else 0)
PY
done
rm -rf "$work"
exit $found
