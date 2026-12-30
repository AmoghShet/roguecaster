"use strict";

// Dev only. Frame time of a capture run in headless Chrome on a real clock (dev/look/lshot.sh runs
// under a virtual one, which times nothing). The run must take &cost=<frames> (dev/runs/lookdev.js).
//   node --experimental-websocket dev/look/cost.js "<query>" [repeats]
// Prints each "COST ..." caption the run leaves, once per repeat. Needs the project served on 8766,
// or on PORT (an earlier checkout served beside it, for a before and after).
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const [query, repeats = "1"] = process.argv.slice(2);
const PORT = 9347;
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

async function once() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "rc-cost-"));
  const chrome = spawn(CHROME, [
    "--headless=new", `--user-data-dir=${profile}`, "--no-first-run", "--disable-extensions",
    "--window-size=1280,720", `--remote-debugging-port=${PORT}`, "about:blank",
  ], { stdio: "ignore" });
  try {
    let target = null;
    for (let i = 0; i < 100 && !target; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      target = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).then((list) => list.find((t) => t.type === "page")).catch(() => null);
    }
    if (!target) {
      throw new Error("Chrome did not open a page to drive.");
    }
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = reject;
    });
    let id = 0;
    const waiting = new Map();
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (waiting.has(message.id)) {
        waiting.get(message.id)(message.result);
        waiting.delete(message.id);
      }
    };
    const send = (method, params = {}) => new Promise((resolve) => {
      id += 1;
      waiting.set(id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
    await send("Page.navigate", { url: `http://localhost:${process.env.PORT || 8766}/dev/shot.html?${query}` });
    const read = `(() => {
      const failed = document.getElementById("devError");
      if (failed && failed.textContent.trim()) return "FAILED " + failed.textContent.trim().slice(0, 300);
      const costs = [...document.querySelectorAll("figcaption")].map((n) => n.textContent).filter((t) => t.startsWith("COST"));
      return getComputedStyle(document.getElementById("devSheet")).display === "grid" ? costs.join("\\n") || "no COST caption" : "";
    })()`;
    for (let i = 0; i < 240; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const { result } = await send("Runtime.evaluate", { expression: read });
      if (result && result.value) {
        return result.value;
      }
    }
    throw new Error("The run did not finish within a minute.");
  } finally {
    chrome.kill();
    await new Promise((resolve) => chrome.once("exit", resolve));
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

(async () => {
  for (let i = 0; i < Number(repeats); i += 1) {
    console.log(await once());
  }
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
