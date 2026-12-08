# Dev only. Prints the audit's report from a page dumped by dev/audit.sh. Exits 1 if it found anything.
import html
import json
import re
import sys

dom = open(sys.argv[1]).read()
label = " ".join(sys.argv[2:]).strip()
match = re.search(r'<pre id="auditReport">(.*?)</pre>', dom, re.S)
if not match:
    error = re.search(r'<div id="devError">(.*?)</div>', dom, re.S)
    said = html.unescape(error.group(1))[:700] if error else dom[:200]
    print("[%s] the audit did not finish: %s" % (label, said))
    sys.exit(1)
report = json.loads(html.unescape(match.group(1)))
stats = report["stats"]
print("[%s] %d scenes, %d issues (looked at %d controls, %d arrow-key moves, %d texts, %d HUD blocks)" % (
    report["size"], report["scenes"], len(report["issues"]), stats["controls"], stats["keyMoves"], stats["texts"], stats["hudBlocks"]))
for scene, issue in report["issues"]:
    print("  %s: %s" % (scene, issue))
sys.exit(1 if report["issues"] else 0)
