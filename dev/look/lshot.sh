#!/bin/zsh
# lshot.sh "<query>" <out dir> [W H]  -- the pictures a lookdev run keeps, as JPEGs named by their captions
set -e
query="$1"; out="$2"; w="${3:-1280}"; h="${4:-720}"
rm -rf "$out"; mkdir -p "$out"
profile="$(mktemp -d "${TMPDIR:-/tmp}/roguecaster-shot.XXXXXX")"
perl -e 'alarm 280; exec @ARGV' "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --user-data-dir="$profile" --no-first-run --disable-extensions \
  --window-size="$w,$h" --virtual-time-budget=120000 \
  --dump-dom "http://localhost:${PORT:-8766}/dev/shot.html?$query" > "$out/page.html" 2>/dev/null || true
rm -rf "$profile"
python3 - "$out" <<'PY'
import sys, re, base64, html
out = sys.argv[1]
page = open(out + "/page.html").read()
err = re.search(r'id="devError"[^>]*>([^<]+)', page)
if err and err.group(1).strip():
    print("RUN FAILED:", html.unescape(err.group(1))[:900])
frames = re.findall(r'<figure><img src="data:image/jpeg;base64,([^"]+)"[^>]*><figcaption>([^<]*)</figcaption>', page)
for i, (data, caption) in enumerate(frames):
    name = re.sub(r'[^a-z0-9]+', '-', html.unescape(caption).lower()).strip('-')
    open(f"{out}/{i:03d}-{name}.jpg", "wb").write(base64.b64decode(data))
print(len(frames), "frames")
PY
rm -f "$out/page.html"
