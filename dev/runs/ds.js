"use strict";

// Mock-ups of portrait play, to decide from: the real game runs in the top of a phone-shaped page
// and a deck is drawn under it. Nothing on the deck is wired.
//   ?run=ds&mock=a|b|c|d|f[&seed=7][&wave=12][&height=844 (664: the page as Safari shows it, bars up)]
//     a: 4:3 view, a status rail at the seam, the plot and the kit on the deck
//     b: 16:9 view in a handheld's shell, a second screen, a pad and four buttons
//     c: square view carrying the HUD as landscape does, a bare deck for the thumbs
//     d: a's layout in b's shell: the rail under the picture on the lid, the plot and the kit on a
//        second screen, a stick in a well, Fire and Knife as buttons
//     f: b's handheld in the HUD's iron, cut corners and hard bevels: 16:9 view edge to edge, a's information on the
//        second screen, a stick, four buttons, Swap and Pause
//   &belt=0 (f): the belt empty, so Frag and Shock stand unlit.
//   &bare=1 leaves the deck out and the view alone on the page (for comparing the shapes).
RCDEV.runs.ds = async function (api, params) {
  const { sim, state, RC } = api;
  const { player } = state;
  const mock = params.mock || "a";
  // &belt=0: f with no grenade on the belt.
  const onBelt = Number(params.belt ?? RC.data.v3.GRENADE_RULES.belt);
  const belted = onBelt > 0;
  const tall = Number(params.height || 844);
  const inset = tall >= 800 ? { top: 47, bottom: 34 } : { top: 0, bottom: 0 };
  const view = { a: { width: 390, shape: 4 / 3 }, b: { width: 366, shape: 16 / 9 }, c: { width: 390, shape: 1 }, d: { width: 378, shape: 4 / 3 }, f: { width: 380, shape: 16 / 9 } }[mock];
  if (params.shape) {
    const [across, down] = params.shape.split("x").map(Number);
    view.width = 390;
    view.shape = across / down;
  }
  view.height = Math.round(view.width / view.shape);

  // Narrower than 16:9, the lens keeps what it sees side to side and sees more above and below.
  const { mat4 } = RC.core.math;
  const perspective = mat4.perspective;
  mat4.perspective = (out, fovY, aspect, near, far) =>
    perspective(out, aspect < 16 / 9 ? 2 * Math.atan((Math.tan(fovY / 2) * (16 / 9)) / aspect) : fovY, aspect, near, far);

  document.getElementById("frame").dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }));
  const root = document.documentElement;
  root.style.setProperty("--stage-width", `${view.width}px`);
  root.style.setProperty("--stage-height", `${view.height}px`);

  const style = document.createElement("style");
  style.textContent = `
    html, body { background: #000; }
    #frame, #touch, .rotate-notice { display: none !important; }
    #phone { position: fixed; left: 0; top: 0; width: 390px; height: ${tall}px; padding: ${inset.top}px 0 ${inset.bottom}px;
      display: flex; flex-direction: column; background: #050406; overflow: hidden; font-size: 11.5px; --read-em: 11.5px; }
    #phone .ds-island { position: absolute; left: 50%; top: 11px; width: 122px; height: 35px; margin-left: -61px; border-radius: 18px; background: #000; box-shadow: 0 0 0 1px #17131a; }
    #phone .ds-home { position: absolute; left: 50%; bottom: 8px; width: 136px; height: 5px; margin-left: -68px; border-radius: 3px; background: rgba(240, 230, 216, 0.5); }
    #phone .ds-view { position: relative; flex: none; align-self: center; }
    #phone .label { white-space: nowrap; }

    /* The seam: what is read most, right under the picture. */
    .ds-rail { flex: none; display: flex; align-items: stretch; height: 46px; background: linear-gradient(#231d24, #120f15);
      border-top: 2px solid var(--ember-deep); border-bottom: 2px solid #050406; }
    .ds-rail .strip-cell { display: grid; align-content: center; gap: 0.4em; padding: 0 1em; border-right: 1px solid #050406; }
    .ds-rail .strip-cell + .strip-cell { border-left: 0; }
    .ds-rail .strip-pause { display: flex !important; align-items: center; gap: 5px; padding: 0 17px; border-right: 0; border-left: 1px solid #050406; }
    .ds-rail .strip-pause i { display: block; width: 5px; height: 17px; background: var(--bone); }
    #phone:not([data-mock="c"]) .hud-vitals { position: static; flex: 1; width: auto; padding: 0 1.1em; display: grid; align-content: center; background: none; clip-path: none; }
    #phone:not([data-mock="c"]) .hud-vitals::before { display: none; }
    #phone:not([data-mock="c"]) .hud-vitals .regen-row { display: none; }
    #phone:not([data-mock="c"]) .hud-vitals .gauge { height: 1em; margin-top: 0.42em; }

    .ds-deck { flex: 1; min-height: 0; display: flex; flex-direction: column;
      background: radial-gradient(120% 90% at 50% 0%, #1b161d, #0b090d 70%); }
    .ds-sub { flex: none; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 12px; padding: 12px 12px 0; align-items: start; }
    #phone:not([data-mock="c"]) .relay-plot { position: static; display: block !important; }
    .ds-kit { display: grid; gap: 8px; align-content: start; }
    #phone:not([data-mock="c"]) .touch-rack { position: static; width: auto; }
    #phone:not([data-mock="c"]) .socket-list { gap: 4px; }
    #phone:not([data-mock="c"]) .socket { min-height: 2em; grid-template-columns: auto 5.6em minmax(0, 1fr); }
    .ds-belt { display: grid; grid-template-columns: auto 1fr 1fr; gap: 4px; align-items: stretch; }
    .ds-pips { display: grid; align-content: center; gap: 0.45em; padding: 0 0.8em 0 0.2em; }
    .ds-pips span { display: flex; gap: 3px; }
    .ds-pips i { width: 9px; height: 11px; background: var(--ember-hot); }
    .ds-throw { display: grid; place-items: center; height: 34px; background: #0c0a0e; font: 700 0.86em/1 var(--font-label);
      letter-spacing: 0.18em; text-indent: 0.18em; text-transform: uppercase; }
    .ds-throw.frag { box-shadow: inset 0 0 0 1px #ff9a3c99; color: #ffc48a; }
    .ds-throw.shock { box-shadow: inset 0 0 0 1px #9fd4ff99; color: #c9e6ff; }
    @media (max-height: 700px) {
      #phone:is([data-mock="a"], [data-mock="d"], [data-mock="f"]) .socket-list { display: none; }
      #phone:is([data-mock="a"], [data-mock="d"], [data-mock="f"]) .relay-plot { font-size: 9.4px; }
      .ds-stick { bottom: 18px; }
      .ds-press.fire { bottom: 28px; }
      .ds-press.knife { bottom: 10px; }
    }
    .ds-tag { display: flex; align-items: center; gap: 0.7em; padding: 0.55em 0.8em; background: #0c0a0e; box-shadow: inset 0 0 0 1px #2a242b; }
    .ds-tag b { width: 0.8em; height: 0.8em; background: var(--mint); transform: rotate(45deg); }
    .ds-tag .twist-name { font: 700 0.86em/1 var(--font-label); letter-spacing: 0.14em; text-transform: uppercase; }

    .ds-thumbs { position: relative; flex: 1; min-height: 0; font-size: 10.6px; }
    .ds-thumbs .touch-stick { left: 98px; bottom: 96px; top: auto; margin: 0 0 -4.8em -4.8em; }
    .ds-thumbs .touch-stick i { transform: translate(0.9em, -2.1em); }
    .ds-thumbs .touch-button.fire { right: 24px; bottom: 58px; top: auto; }
    .ds-thumbs .touch-button.knife { right: 124px; bottom: 24px; top: auto; }
    .ds-thumbs .touch-button.frag { right: 128px; bottom: 104px; top: auto; }
    .ds-thumbs .touch-button.shock { right: 62px; bottom: 164px; top: auto; }

    /* b: a handheld's shell. */
    #phone[data-mock="b"] { background: #050406; }
    .ds-lid, .ds-base { flex: none; margin: 0 4px; background: linear-gradient(160deg, #3a3238, #1d181f 55%, #151117);
      box-shadow: inset 0 1px 0 #5a4e55, inset 0 -1px 0 #09070b, inset 1px 0 0 #2f282e, inset -1px 0 0 #0e0b10; }
    .ds-lid { border-radius: 14px 14px 3px 3px; padding: 10px 8px 12px; }
    .ds-base { flex: 1; min-height: 0; border-radius: 3px 3px 16px 16px; padding: 10px 8px 0; display: flex; flex-direction: column; }
    .ds-screen { position: relative; background: #000; box-shadow: 0 0 0 2px #09070b, 0 0 0 3px #4a4046; overflow: hidden; }
    .ds-lid .ds-name { margin-top: 9px; text-align: center; font: 700 9px/1 var(--font-display); letter-spacing: 0.46em; text-indent: 0.46em; color: #6f655d; }
    .ds-hinge { flex: none; height: 13px; margin: 0 4px; display: grid; grid-template-columns: 54px 1fr 54px; gap: 3px;
      background: #09070b; }
    .ds-hinge i { background: linear-gradient(#3d353b, #17131a 60%, #2a242b); border-radius: 2px; }
    .ds-screen.sub { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 10px; padding: 8px; background: #0b090d; align-items: start; }
    .ds-screen.sub .ds-kit { gap: 7px; }
    .ds-screen.sub .ds-cells { display: flex; gap: 1px; }
    .ds-screen.sub .strip-cell { display: grid; gap: 0.4em; padding: 0.5em 0.9em 0.5em 0; border: 0; }
    #phone[data-mock="b"] .hud-vitals { padding: 0; }
    .ds-pad { position: relative; flex: 1; min-height: 0; }
    .ds-dpad { position: absolute; left: 26px; top: 50%; width: 118px; height: 118px; margin-top: -66px; }
    .ds-dpad i { position: absolute; background: linear-gradient(#211c22, #0d0b0f); box-shadow: inset 0 1px 0 #4a4046, 0 2px 0 #050406; border-radius: 5px; }
    .ds-dpad .v { left: 39px; top: 0; width: 40px; height: 118px; }
    .ds-dpad .h { left: 0; top: 39px; width: 118px; height: 40px; }
    .ds-dpad .hub { left: 39px; top: 39px; width: 40px; height: 40px; border-radius: 0; box-shadow: none; background: radial-gradient(#0d0b0f 38%, #1b161d 40%); }
    .ds-face { position: absolute; right: 18px; top: 50%; width: 148px; height: 148px; margin-top: -84px; }
    .ds-face span { position: absolute; display: grid; place-items: center; width: 56px; height: 56px; border-radius: 50%;
      font: 700 9.5px/1 var(--font-label); letter-spacing: 0.14em; text-indent: 0.14em; text-transform: uppercase; color: var(--bone);
      background: radial-gradient(circle at 40% 30%, #2f282e, #100d12 70%); box-shadow: inset 0 1px 0 #5a4e55, 0 3px 0 #050406; }
    .ds-face .fire { right: 0; top: 46px; color: var(--ink); background: radial-gradient(circle at 40% 30%, #ffb563, #ff7a2a 55%, #b9501a); box-shadow: inset 0 1px 0 #ffd9a8, 0 3px 0 #4a1c08; }
    .ds-face .knife { left: 46px; bottom: 0; }
    .ds-face .frag { left: 46px; top: 0; box-shadow: inset 0 0 0 2px #ff9a3c99, 0 3px 0 #050406; }
    .ds-face .shock { left: 0; top: 46px; box-shadow: inset 0 0 0 2px #9fd4ff99, 0 3px 0 #050406; }
    .ds-mid { position: absolute; left: 0; right: 0; bottom: 12px; display: flex; justify-content: center; gap: 16px; }
    .ds-mid span { display: grid; justify-items: center; gap: 5px; font: 600 8px/1 var(--font-label); letter-spacing: 0.22em; text-indent: 0.22em; text-transform: uppercase; color: var(--bone-faint); }
    .ds-mid span::before { content: ""; width: 34px; height: 10px; border-radius: 5px; background: linear-gradient(#2f282e, #100d12); box-shadow: inset 0 1px 0 #5a4e55, 0 2px 0 #050406; }

    #phone[data-mock="c"] .strip-cell:has(#scoreLabel, #bestLabel), #phone[data-mock="c"] :is(.hud-rig, .regen-row) { display: none; }
    #phone[data-mock="c"] .relay-plot { font-size: 6.6px; }
    #phone[data-mock="c"] .hud-top { max-width: 60%; }
    #phone[data-mock="c"] .touch-rack { left: 0.9em; right: auto; top: 4.95em; width: 15.5em; }
    #phone[data-mock="c"] .hud-vitals { left: 0.9em; right: 0.9em; top: auto; bottom: 0.9em; width: auto; }
    #phone[data-mock="c"] .ground-tag { top: 8.3em; }
    #phone[data-bare] { height: ${view.height}px; padding: 0; }
    #phone[data-bare] > :not(.ds-view) { display: none; }
    #phone:not([data-mock="c"]) :is(.hud-top, .hud-rig) { display: none; }

    /* d: a's layout in b's shell. The shell runs to the phone's edges, so the picture gives up 12 px. */
    #phone[data-mock="d"] :is(.ds-lid, .ds-base, .ds-hinge) { margin: 0; }
    #phone[data-mock="d"] .ds-lid { padding: 6px 6px 9px; border-radius: 12px 12px 3px 3px; }
    #phone[data-mock="d"] .ds-rail { height: 44px; border-bottom: 0; }
    #phone[data-mock="d"] .ds-base { padding: 9px 6px 0; }
    /* f: the handheld in the HUD's iron: plain faces, hard bevels, cut corners, no gloss. */
    .fh-shell { position: relative; background: linear-gradient(#19151b, #100d12);
      box-shadow: inset 0 2px 0 #332c32, inset 2px 0 0 #241f25, inset -2px 0 0 #0c0a0e; }
    .fh-lid { flex: none; padding: 6px 5px 7px; clip-path: polygon(9px 0, calc(100% - 9px) 0, 100% 9px, 100% 100%, 0 100%, 0 9px); }
    .fh-glass { position: relative; background: #000; box-shadow: 0 0 0 2px #09070b, 0 0 0 3px #51464c; }
    .fh-hinge { flex: none; height: 17px; display: grid; grid-template-columns: 44px 1fr 44px; gap: 3px; padding: 2px 0; background: #050406; }
    .fh-hinge i { display: grid; place-items: center;
      background: linear-gradient(#332c32 0 2px, #1d181f 2px 58%, #141116 58% calc(100% - 2px), #09070b calc(100% - 2px)); }
    .fh-hinge b { font: 700 7.5px/1 var(--font-display); letter-spacing: 0.5em; text-indent: 0.5em; text-transform: uppercase; color: #6f655d; }
    .fh-base { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 7px 5px 0;
      clip-path: polygon(0 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 18px 100%, 0 calc(100% - 18px)); }
    .fh-glass.sub { flex: none; background: #0b090d; }
    .fh-glass.sub .ds-rail { height: 42px; border-top: 0; }
    .fh-body { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 10px; padding: 8px; align-items: start; }
    #phone[data-mock="f"] .belt-row { margin: 0; padding: 0 0.2em; }
    .fh-pad { position: relative; flex: 1; min-height: 0; }
    .fh-pad::after { --rivet: linear-gradient(135deg, #7b6d72 50%, #241e26 50%); content: ""; position: absolute; inset: 9px 5px 24px; pointer-events: none;
      background: var(--rivet) left top / 3px 3px no-repeat, var(--rivet) right top / 3px 3px no-repeat,
        var(--rivet) left bottom / 3px 3px no-repeat, var(--rivet) right bottom / 3px 3px no-repeat; }
    .fh-stick { position: absolute; left: 22px; top: 50%; width: 128px; height: 128px; margin-top: -74px; border-radius: 50%;
      background:
        linear-gradient(#6f655d, #6f655d) center 9px / 2px 8px no-repeat,
        linear-gradient(#6f655d, #6f655d) center calc(100% - 9px) / 2px 8px no-repeat,
        linear-gradient(#6f655d, #6f655d) 9px center / 8px 2px no-repeat,
        linear-gradient(#6f655d, #6f655d) calc(100% - 9px) center / 8px 2px no-repeat,
        #09070b;
      box-shadow: inset 0 0 0 2px #050406, 0 0 0 2px #2a242b; }
    .fh-stick i { position: absolute; left: 50%; top: 50%; width: 68px; height: 68px; margin: -34px 0 0 -34px; border-radius: 50%;
      background: #2a242b; box-shadow: inset 0 0 0 2px #6a5d64, 0 3px 0 #050406; transform: translate(6px, -18px); }
    .fh-face { position: absolute; right: 14px; top: 50%; width: 168px; height: 168px; margin-top: -94px; }
    .fh-face span { position: absolute; display: grid; place-items: center; width: 62px; height: 62px; border-radius: 50%;
      font: 700 10px/1 var(--font-label); letter-spacing: 0.16em; text-indent: 0.16em; text-transform: uppercase; color: var(--bone);
      background: #1b161d; box-shadow: inset 0 0 0 2px var(--ring, #6a5d64), 0 3px 0 #050406; }
    .fh-face .fire { right: 0; top: 53px; color: var(--ink); background: linear-gradient(#ffa858, #ee7628);
      box-shadow: inset 0 0 0 2px #ffc98f, 0 3px 0 #5a230c; }
    .fh-face .knife { left: 53px; bottom: 0; --ring: #b0a396; }
    .fh-face .frag { left: 53px; top: 0; --ring: #ff9a3c; }
    .fh-face .shock { left: 0; top: 53px; --ring: #9fd4ff; }
    /* A grenade button is lit while the belt holds one, and dark iron while it does not. */
    .fh-face :is(.frag, .shock) { box-shadow: inset 0 0 0 2px var(--ring), 0 3px 0 #050406, 0 0 14px color-mix(in srgb, var(--ring) 38%, transparent); }
    .fh-face :is(.frag, .shock).unlit { --ring: #3a3238; color: var(--bone-faint); background: #17131a;
      box-shadow: inset 0 0 0 2px var(--ring), 0 3px 0 #050406; }
    .fh-mid { position: absolute; left: 0; right: 0; bottom: 14px; display: flex; justify-content: center; gap: 14px; }
    .fh-mid span { display: grid; justify-items: center; gap: 5px; font: 600 8px/1 var(--font-label); letter-spacing: 0.22em; text-indent: 0.22em;
      text-transform: uppercase; color: var(--bone-dim); }
    .fh-mid span::before { content: ""; width: 36px; height: 12px; background: #1b161d; box-shadow: inset 0 0 0 2px #6a5d64;
      clip-path: polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px); }
    .ds-stick { position: absolute; left: 30px; bottom: 34px; width: 114px; height: 114px; border-radius: 50%;
      background: radial-gradient(circle, #09070b 0 60%, #1b161d 62%, #2f282e 100%);
      box-shadow: inset 0 4px 8px #000, inset 0 -1px 0 #4a4046, 0 1px 0 #4a4046; }
    .ds-stick i { position: absolute; left: 50%; top: 50%; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%;
      background: radial-gradient(circle at 42% 30%, #5a4e55, #241e25 58%, #131016);
      box-shadow: inset 0 1px 0 #7a6c74, 0 5px 8px rgba(0, 0, 0, 0.8); transform: translate(7px, -19px); }
    .ds-press { position: absolute; display: grid; place-items: center; border-radius: 50%;
      font: 700 12px/1 var(--font-label); letter-spacing: 0.18em; text-indent: 0.18em; text-transform: uppercase; }
    .ds-press.fire { right: 26px; bottom: 44px; width: 94px; height: 94px; color: var(--ink);
      background: radial-gradient(circle at 40% 30%, #ffb563, #ff7a2a 55%, #b9501a);
      box-shadow: inset 0 1px 0 #ffd9a8, 0 4px 0 #4a1c08, 0 7px 10px rgba(0, 0, 0, 0.55); }
    .ds-press.knife { right: 136px; bottom: 22px; width: 62px; height: 62px; font-size: 10.5px; color: var(--bone);
      background: radial-gradient(circle at 40% 30%, #2f282e, #100d12 70%);
      box-shadow: inset 0 1px 0 #5a4e55, 0 3px 0 #050406, 0 6px 9px rgba(0, 0, 0, 0.55); }
  `;
  document.head.append(style);

  const phone = document.createElement("div");
  phone.id = "phone";
  phone.dataset.mock = mock;
  if (params.bare) {
    phone.dataset.bare = "1";
  }
  const part = (className, html = "") => {
    const node = document.createElement("div");
    node.className = className;
    node.innerHTML = html;
    return node;
  };
  const get = (id) => document.getElementById(id);
  const stage = get("stage");
  const plot = get("minimapFrame");
  const cell = (id) => get(id).parentNode;
  const thumbs = (grenades) =>
    part(
      "ds-thumbs",
      `<div class="touch-stick"><i></i></div>
       <div class="touch-button knife">Knife</div>
       ${grenades ? '<div class="touch-button grenade frag">Frag</div><div class="touch-button grenade shock">Shock</div>' : ""}
       <div class="touch-button fire held">Fire</div>`,
    );
  const tag = () => part("ds-tag", `<b></b><div><p class="label">Cache</p><p class="twist-name">0 / 8 kills in the ring</p></div>`);
  const belt = () =>
    part(
      "ds-belt",
      `<div class="ds-pips"><p class="label">Belt</p><span><i></i><i></i></span></div>
       <div class="ds-throw frag">Frag</div><div class="ds-throw shock">Shock</div>`,
    );
  const screen = part("ds-view");

  if (inset.top) {
    phone.append(part("ds-island"));
  }
  if (mock === "a") {
    const rail = part("ds-rail");
    rail.append(cell("waveLabel"), cell("enemyLabel"), get("vitals"), document.querySelector(".strip-pause"));
    const deck = part("ds-deck");
    const sub = part("ds-sub");
    const kit = part("ds-kit");
    kit.append(get("weaponReadoutTouch"), belt(), get("sockets"), tag());
    sub.append(plot, kit);
    deck.append(sub, thumbs(false));
    phone.append(screen, rail, deck);
  } else if (mock === "b") {
    const lid = part("ds-lid");
    screen.classList.add("ds-screen");
    lid.append(screen, part("ds-name", "ROGUECASTER"));
    const base = part("ds-base");
    const sub = part("ds-screen sub");
    const kit = part("ds-kit");
    const cells = part("ds-cells");
    cells.append(cell("waveLabel"), cell("enemyLabel"));
    kit.append(get("vitals"), cells, get("weaponReadoutTouch"), tag());
    sub.append(plot, kit);
    const pad = part(
      "ds-pad",
      `<div class="ds-dpad"><i class="v"></i><i class="h"></i><i class="hub"></i></div>
       <div class="ds-face"><span class="frag">Frag</span><span class="shock">Shock</span><span class="fire">Fire</span><span class="knife">Knife</span></div>
       <div class="ds-mid"><span>Swap</span><span>Pause</span></div>`,
    );
    base.append(sub, pad);
    phone.append(lid, part("ds-hinge", "<i></i><i></i><i></i>"), base);
  } else if (mock === "d") {
    const lid = part("ds-lid");
    const glass = part("ds-screen");
    const rail = part("ds-rail");
    rail.append(cell("waveLabel"), cell("enemyLabel"), get("vitals"), document.querySelector(".strip-pause"));
    glass.append(screen, rail);
    lid.append(glass);
    const base = part("ds-base");
    const sub = part("ds-screen sub");
    const kit = part("ds-kit");
    kit.append(get("weaponReadoutTouch"), belt(), get("sockets"), tag());
    sub.append(plot, kit);
    const pad = part("ds-pad", `<div class="ds-stick"><i></i></div><div class="ds-press knife">Knife</div><div class="ds-press fire">Fire</div>`);
    base.append(sub, pad);
    phone.append(lid, part("ds-hinge", "<i></i><i></i><i></i>"), base);
  } else if (mock === "f") {
    const lid = part("fh-lid fh-shell");
    screen.classList.add("fh-glass");
    lid.append(screen);
    const base = part("fh-base fh-shell");
    const glass = part("fh-glass sub");
    const rail = part("ds-rail");
    rail.append(cell("waveLabel"), cell("enemyLabel"), get("vitals"));
    const body = part("fh-body");
    const kit = part("ds-kit");
    kit.append(get("weaponReadoutTouch"), get("beltRow"), get("sockets"), tag());
    body.append(plot, kit);
    glass.append(rail, body);
    const pad = part(
      "fh-pad",
      `<div class="fh-stick"><i></i></div>
       <div class="fh-face"><span class="frag${belted ? "" : " unlit"}">Frag</span><span class="shock${belted ? "" : " unlit"}">Shock</span><span class="fire">Fire</span><span class="knife">Knife</span></div>
       <div class="fh-mid"><span>Swap</span><span>Pause</span></div>`,
    );
    base.append(glass, pad);
    phone.append(lid, part("fh-hinge", "<i></i><i><b>Roguecaster</b></i><i></i>"), base);
  } else {
    const deck = part("ds-deck");
    deck.append(thumbs(true));
    phone.append(screen, deck);
    stage.append(plot);
  }
  screen.append(stage);
  if (inset.bottom) {
    phone.append(part("ds-home"));
  }
  document.body.append(phone);
  await new Promise((resolve) => RCDEV.requestFrame(() => RCDEV.requestFrame(resolve)));

  // The moment: the same descent each time, a pack coming on across open floor, the rifle going off.
  const seed = Number(params.seed || 7);
  const fresh = RC.sim.createV3(seed, sim.storage);
  sim.rng = RC.core.createRng(seed);
  for (const stream of ["rng", "growthRng", "formationRng", "cacheRng"]) {
    sim.v3[stream] = fresh[stream];
  }
  for (const id of Object.keys(RC.data.v3.FIRST_NOTES)) {
    sim.tell(`note:${id}`);
  }
  sim.tell("prompts");
  sim.v3.castIn = 0;
  sim.beginRun();
  api.pump(3);
  state.invincible = true;
  const wave = Number(params.wave || 12);
  while (state.wave < wave) {
    for (let guard = 0; guard < 600 && !state.awaitingBuffPick; guard += 1) {
      api.meetBoss();
      for (const enemy of [...state.enemies]) {
        sim.applyAuxDamage(enemy, 1e6);
      }
      api.pump(1);
    }
    sim.skipBuffDraft();
    api.pump(2);
  }
  api.pump(240);

  const { RUN_BUFF_DEFS, MODULE_VARIANTS } = RC.data.modules;
  const moduleIds = Object.keys(RUN_BUFF_DEFS);
  const seat = (lane, variant) => {
    const id = moduleIds.find((moduleId) => RUN_BUFF_DEFS[moduleId].lane === lane);
    state.runBuffs[lane] = { id, powerScale: variant.scale, variantId: variant.id, variantLabel: variant.label };
  };
  seat("aggression", MODULE_VARIANTS[2]);
  seat("survival", MODULE_VARIANTS[0]);
  sim.recomputePlayerStats();
  if (!state.weaponInventory.includes("shotgun")) {
    state.weaponInventory.push("shotgun");
  }
  state.grenades.endless = true;
  state.grenades.belt = onBelt;

  const { map } = state;
  const floor = (x, y) => x >= 0 && y >= 0 && x < map.width && y < map.height && map.cells[y * map.width + x] === 1 && !sim.isSlagCell(x, y);
  const roomAt = (cx, cy) => {
    let room = 0;
    for (; room < 6; room += 1) {
      for (let dy = -room - 1; dy <= room + 1; dy += 1) {
        for (let dx = -room - 1; dx <= room + 1; dx += 1) {
          if (!floor(cx + dx, cy + dy)) {
            return room;
          }
        }
      }
    }
    return room;
  };
  let spot = null;
  for (let y = 1; y < map.height - 1; y += 1) {
    for (let x = 1; x < map.width - 1; x += 1) {
      const room = floor(x, y) ? roomAt(x, y) : -1;
      if (!spot || room > spot.room) {
        spot = { x: x + 0.5, y: y + 0.5, room };
      }
    }
  }
  player.x = spot.x;
  player.y = spot.y;
  let far = { distance: 0, angle: 0 };
  for (let i = 0; i < 32; i += 1) {
    const angle = (i / 32) * Math.PI * 2;
    player.angle = angle;
    const { distance } = sim.castRay(angle);
    if (distance > far.distance) {
      far = { distance, angle };
    }
  }
  player.angle = far.angle + Number(params.turn || 0);
  player.x -= Math.cos(far.angle) * Number(params.back || 0);
  player.y -= Math.sin(far.angle) * Number(params.back || 0);
  state.mouseDelta = 0;
  const at = (distance, side) => [
    player.x + Math.cos(far.angle) * distance - Math.sin(far.angle) * side,
    player.y + Math.sin(far.angle) * distance + Math.cos(far.angle) * side,
  ];
  state.enemies = [];
  state.projectiles = [];
  state.hazards = [];
  const pack = [
    ["scout", 3.6, 0],
    ["brute", 4.8, 1.3],
    ["scout", 3.3, -1.3],
    ["bulwark", 6.6, -1.9],
    ["spitter", 7.4, 2.3],
    ["mite", 2.5, 0.7],
    ["mite", 2.9, -0.5],
    ["mite", 3.4, 1.9],
  ];
  for (const [type, distance, side] of pack) {
    const [x, y] = at(distance, side);
    if (!sim.canOccupyPoint(x, y, 0.3)) {
      continue;
    }
    const hostile = sim.createEnemy(type, x, y, wave);
    hostile.facingAngle = Math.atan2(player.y - y, player.x - x);
    hostile.attackTimer = 99;
    hostile.speed *= 0.22;
    state.enemies.push(hostile);
  }
  state.invincible = false;
  api.pump(Number(params.hold || 80));
  player.health = Math.round(player.maxHealth * 0.72);
  sim.fireActiveWeapon();
  api.pump(Number(params.after || 2));
};
