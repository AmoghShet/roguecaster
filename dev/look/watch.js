"use strict";

// Dev only. Photographs a page of the game in headless Chrome on a real clock, so that what the
// page animates by itself (CSS, the frame loop) is caught as it goes. dev/shot.sh waits out a
// virtual clock, which runs every animation to its end before the one picture it takes.
//   node --experimental-websocket dev/look/watch.js <out dir> <url path> "<js to run>" <ms,ms,...> [width height] ["<js to report>"]
//   e.g. ... out "index.html" "RC.debug.sim.beginRun()" 100,300,500
// The script is run once the page has RC.debug; a picture is taken that many ms after it, each
// named by its time. After the last picture the report, if one is given, is evaluated in the
// page (it may be a promise) and what it gives is printed as JSON: for checking what the page
// did, not only how it looked. EARLY="<js>" in the environment is run in the page before any of
// its own scripts, on every load: for watching what happens as it starts. Needs the project
// served on 8766.
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const [out, page, script, times, width = "960", height = "540", report = ""] = process.argv.slice(2);
const PORT = 9348;
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "rc-watch-"));
  const chrome = spawn(CHROME, [
    "--headless=new", `--user-data-dir=${profile}`, "--no-first-run", "--disable-extensions", "--hide-scrollbars",
    `--window-size=${width},${Number(height) + 87}`, `--remote-debugging-port=${PORT}`, "--autoplay-policy=no-user-gesture-required", "about:blank",
  ], { stdio: "ignore" });
  try {
    let target = null;
    for (let i = 0; i < 100 && !target; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      target = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).then((list) => list.find((t) => t.type === "page")).catch(() => null);
    }
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = reject;
    });
    let id = 0;
    let started = false;
    const waiting = new Map();
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (waiting.has(message.id)) {
        waiting.get(message.id)(message.result);
        waiting.delete(message.id);
      }
      // Anything the page throws is said here: a page that fails to start has no RC.debug.
      if (message.method === "Runtime.exceptionThrown" && started) {
        const { exception, text, url, lineNumber } = message.params.exceptionDetails;
        console.error(`PAGE ERROR: ${(exception && exception.description) || text} (${url}:${lineNumber})`);
      }
    };
    const send = (method, params = {}) => new Promise((resolve) => {
      id += 1;
      waiting.set(id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true })).result;
    await send("Runtime.enable");
    if (process.env.EARLY) {
      await send("Page.enable");
      await send("Page.addScriptToEvaluateOnNewDocument", { source: process.env.EARLY });
    }
    // The dev server drops some of a cold browser's hundred-odd requests at once, and a page
    // short of a script does not start: it is loaded again, from what the browser then holds.
    // A page that starts short of a script it can start without fails on its first frame, and
    // says so on its own fatal line: that one is loaded again too.
    for (let attempt = 0; attempt < 8 && !started; attempt += 1) {
      await send(attempt ? "Page.reload" : "Page.navigate", attempt ? {} : { url: `http://localhost:8766/${page}` });
      let up = false;
      for (let i = 0; i < 40 && !up; i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        up = (await evaluate("Boolean(window.RC && RC.debug)")).value;
      }
      if (up) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        started = (await evaluate('document.getElementById("fatal").classList.contains("hidden")')).value;
      }
    }
    if (!started) {
      throw new Error("The page did not start.");
    }
    const failed = await evaluate(`(() => { try { ${script}; return ""; } catch (error) { return String(error && error.stack || error); } })()`);
    if (failed.value) {
      throw new Error(failed.value);
    }
    const began = Date.now();
    for (const at of times.split(",").map(Number)) {
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, at - (Date.now() - began))));
      const taken = Date.now() - began;
      const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
      fs.writeFileSync(path.join(out, `${String(at).padStart(5, "0")}-at-${taken}ms.jpg`), Buffer.from(shot.data, "base64"));
    }
    if (report) {
      const told = await evaluate(`Promise.resolve(${report}).then((value) => JSON.stringify(value), (error) => "REPORT FAILED: " + String(error && error.stack || error))`);
      console.log(told.value);
    }
  } finally {
    chrome.kill();
    await new Promise((resolve) => chrome.once("exit", resolve));
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
