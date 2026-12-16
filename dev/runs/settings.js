"use strict";

// A mock-up of a Settings page, for pictures only: nothing here sets anything.
//   dev/shot.html?run=settings[&touch=1]                        the page on a stage on its side
//   dev/shot.html?run=settings&view=gear                        the start menu with its corner gear
//   dev/phone.html?size=390x664&hold=portrait&run=settings      the page on the handheld
RCDEV.runs.settings = async function (api, params) {
  const { sim } = api;
  const portrait = params.hold === "portrait";
  if (params.touch || portrait) {
    document.getElementById("frame").dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }));
  }
  api.pump(20);

  const gear = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M10.3 2h3.4l.5 2.6 1.7.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.7 2.6.5v3.4l-2.6.5-.7 1.7 1.5 2.2-2.4 2.4-2.2-1.5-1.7.7-.5 2.6h-3.4l-.5-2.6-1.7-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.7L2 13.7v-3.4l2.6-.5.7-1.7-1.5-2.2 2.4-2.4 2.2 1.5 1.7-.7zM12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z"/></svg>`;
  const corner = document.getElementById("overlayMusic");
  corner.innerHTML = gear;
  corner.setAttribute("aria-pressed", "true");
  if (params.view === "gear") {
    return;
  }

  const rows = [
    ["Master volume", 0.8, "80%"],
    ["Music", 0.55, "55%"],
    ["Sounds", 1, "100%"],
    ["Turn sensitivity", 0.4, "1.0×"],
  ];
  const bar = (fill) => Array.from({ length: 20 }, (_, i) => `<i${i < Math.round(fill * 20) ? ' class="on"' : ""}></i>`).join("");
  const list = `<div class="set-list">${rows
    .map(
      ([label, fill, value], index) => `<div class="set-row plate inset${index === 1 ? " cursor" : ""}">
        <p class="label">${label}</p><p class="set-value">${value}</p><div class="set-bar">${bar(fill)}</div>
      </div>`,
    )
    .join("")}</div>`;

  const style = document.createElement("style");
  style.textContent = `
    .set-list { display: grid; gap: 0.6em; align-content: start; }
    .set-row { display: grid; grid-template: "label bar value" auto / 11em minmax(0, 1fr) 3.4em; align-items: center; gap: 0 1.4em; padding: 0.85em 1.1em 0.8em; }
    .set-row .label { grid-area: label; font-size: 0.72em; color: var(--bone); }
    .set-value { grid-area: value; font: 600 1em/1 var(--font-read); color: var(--ember-hot); text-align: right; }
    .set-bar { grid-area: bar; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 2px; height: 1.25em; padding: 2px; background: #09070b; box-shadow: inset 0 0 0 1px #3a3238; }
    .set-bar i { background: #231d24; }
    .set-bar i.on { background: linear-gradient(#ffa858, #ee7628); }
    .set-row.cursor { --plate-hi: var(--ember-hot); --plate-lo: var(--ember-deep); }
    .set-foot { display: flex; justify-content: flex-end; margin-top: 0.7em; }
    html[data-portrait] .set-list { grid-row: 1; margin: 0 0 0.7em; }
    html[data-portrait] .set-row { grid-template: "label value" auto "bar bar" auto / minmax(0, 1fr) auto; gap: 0.6em 1em; padding: 0.75em 0.9em 0.8em; }
    html[data-portrait] .set-bar { height: 1.6em; }
  `;
  document.head.append(style);

  const text = (id, value) => {
    document.getElementById(id).textContent = value;
  };
  if (portrait) {
    // The handheld: the title on the picture, the rows and one breaker on the second screen.
    sim.beginRun();
    api.pump(40);
    sim.pauseRun();
    api.pump(10);
    text("overlayEyebrow", "Run paused");
    text("overlayTitle", "Settings");
    document.getElementById("overlayStats").classList.add("hidden");
    document.getElementById("overlayCode").style.display = "none";
    document.getElementById("overlayRail").insertAdjacentHTML("afterbegin", list);
    document.getElementById("overlayActions").innerHTML = `<button type="button" data-cursor><i class="lamp"></i><span>Back</span></button><button type="button"><i class="lamp"></i><span>Reset to defaults</span></button>`;
    corner.classList.add("hidden");
  } else {
    api.click('[data-action="open-controls"]');
    api.pump(20);
    text("overlayEyebrow", "Settings");
    text("overlayTitle", "Settings");
    text("overlayBody", "Levels for what you hear, and how fast the view turns. Kept on this device.");
    document.querySelector("#controlsSection .bay-scroll").innerHTML = `${list}<div class="set-foot"><button type="button"><i class="lamp"></i><span>Reset to defaults</span></button></div>`;
  }
  for (const animation of document.getElementById("overlayCard").getAnimations({ subtree: true })) {
    if (Number.isFinite(animation.effect.getComputedTiming().endTime)) {
      animation.finish();
    }
  }
};
