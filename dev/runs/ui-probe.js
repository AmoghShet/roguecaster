"use strict";

// Interface checks that a picture cannot show: the Archive's showcase requests, and how many DOM
// writes the HUD makes per frame. Prints a report over the page.  ?run=ui-probe
RCDEV.runs["ui-probe"] = async function (api) {
  const { sim, state, RC } = api;
  const report = [];
  const note = (label, value) => report.push(`${label}: ${typeof value === "string" ? value : JSON.stringify(value)}`);

  const requests = [];
  const hooks = RC.debug.interfaceHooks;
  if (hooks) {
    const original = hooks.showcase;
    hooks.showcase = (request) => {
      requests.push(request);
      original(request);
    };
  }
  const lastRequest = () => (hooks ? requests[requests.length - 1] : RC.debug.showcase);

  api.click('button[data-action="open-wiki"]');
  note("archive opens on", lastRequest());
  api.click('[data-entry="enemy:bulwark"]');
  note("select bulwark", lastRequest());
  api.click('[data-category="systems"]');
  note("systems opens on", lastRequest());
  api.click('[data-entry="module:glassChamber"]');
  note("select module", lastRequest());
  api.click('[data-entry="weapon:shotgun"]');
  note("select shotgun", lastRequest());
  api.click('button[data-action="back-menu"]');
  note("back to menu", lastRequest());
  note("hole after leaving", document.getElementById("overlay").style.getPropertyValue("--hole-l") || "cleared");

  function countWrites(frames, label, eachFrame) {
    const observer = new MutationObserver(() => {});
    for (const id of ["hud", "feedback", "crosshair", "minimapFrame"]) {
      observer.observe(document.getElementById(id), {
        attributes: true,
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
    for (let i = 0; i < frames; i += 1) {
      eachFrame();
      api.pump(1);
    }
    const records = observer.takeRecords();
    observer.disconnect();
    const byTarget = {};
    for (const record of records) {
      const target = record.target.nodeType === 1 ? record.target : record.target.parentNode;
      const key = `${target.id || target.className}${record.attributeName ? `@${record.attributeName}` : ""}`;
      byTarget[key] = (byTarget[key] || 0) + 1;
    }
    note(`${label}: ${records.length} DOM writes in ${frames} frames (wave ${state.wave}, paused ${state.paused})`, byTarget);
  }

  sim.beginRun();
  api.pump(60);
  countWrites(120, "untouched at full health", () => {
    state.player.health = state.player.maxHealth;
    state.player.lastDamageAt = state.time - 100;
  });

  sim.collectPickup({ type: "overdrive" });
  countWrites(120, "firing, taking hits, one field tool", () => {
    state.player.health = Math.max(state.player.health, 30);
    const target = state.enemies.find((enemy) => sim.hasClearPath(state.player.x, state.player.y, enemy.x, enemy.y));
    if (target) {
      state.player.angle = Math.atan2(target.y - state.player.y, target.x - state.player.x);
      sim.fireActiveWeapon();
    }
  });

  const pre = document.createElement("pre");
  pre.style.cssText =
    "position:fixed;inset:0;z-index:70;margin:0;padding:16px;background:#08080c;color:#d8d2c8;font:12px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow:auto";
  pre.textContent = report.join("\n\n");
  document.body.append(pre);
};
