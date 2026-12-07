# Roguecaster — Working Notes (append-only log)

## 2026-12-08 — Orientation pass

**What it is:** Browser raycaster FPS wave-survival roguelite. Vanilla JS, no build, no deps, no git. Open `index.html` (serve over http for audio/pointer-lock reliability).

**Files**
- `game.js` (6625 lines, single file, globals, `node --check` passes) — everything.
- `index.html` (230) — canvas 960x540 + DOM HUD + overlay (menu / Foundry shop / Archive wiki / Controls / Live Refit intermission).
- `styles.css` (1570).
- `DOCS/` — lore + tone canon: 01 Lore, 02 World Bible, 03 Naming Doctrine, 04 Writing Style Guide. README links point to an old path (`/Users/amoghshet/Documents/New project/...`) — stale.
- `assets/audio/` — 12 SFX + 4 music WAVs (~152 MB of the 155 MB total; music tracks 26–51 MB each, uncompressed).
- `BACKUPS/`, `output/playwright/` — empty.

**game.js map (line ~)**
- 48–110 constants: raycast (FOV 60°, 320 rays, max dist 28), player base stats, storage keys (`roguecaster-best/-deepest-wave/-banked-points/-upgrades` in localStorage).
- 117–140 audio library; 144 cheat codes (`boomstick` → shotgun).
- 171 `WEAPON_DEFS`: rifle (baseline), shotgun (8 pellets, falloff). Melee F/Mouse2.
- 222 `POWERUP_DEFS` (field tools): medigel, barrier, overdrive, shockAmpoule, coolantCapsule.
- 361 `ENEMY_ARCHETYPES` (7): scout, brute (melee_chaser), spitter (ranged_strafer), skulker (flanker_lunge), relay (support_link), bulwark (shield_advancer), seeder (hazard_thrower). Intro waves 2–6 via `getWaveIntroType`.
- 528 `ELITE_MODS`: frenzied, armored, burstfire.
- 558 `PERMANENT_UPGRADES` (Foundry, bought with banked marks): vitality, grip, 3 lane licenses unlocking advanced modules.
- 603 `MODULE_VARIANTS` damped/tuned/overclocked (0.82/1/1.18 scale).
- 609 `RUN_BUFF_DEFS`: run modules in 3 lanes (aggression/survival/utility), one slot per lane; each has upside + drawback.
- 889 `state` global.
- 1700–2400 procedural arena: maze + room stamps + loops, hidden secret branches/caches + shortcut, arena **expands in stages** each wave (initial 25–31 → +8).
- 3112–3220 intermission refit draft; 3303 flow-field pathing; 3395–3750 wave budget (6.75 + 2.9·wave) + roster picking + elites.
- 3767 `beginRun`, 3818 `nextWave`, 3877 `endRun`. Marks banked per kill (4048).
- 4154–4480 combat (melee, rifle, shotgun); 4486–5230 enemy AI behaviors; 5577+ raycast rendering, sprites, minimap, damage indicators; 6382 `update`, 6402 `frame` loop; input handlers at end.

**Tone canon (must follow for any copy):** industrial, severe, ritualized; words: cast, temper, relay, foundry, breach, chassis, refit, descent, killbox, marks. No quips, no "loot/hero/buff/level up", no fantasy or cyberspace framing.

**Observations / candidate issues (unverified)**
- Single 6.6k-line file; separation of concerns is weak but works.
- Music WAVs are huge — converting to AAC/OGG would cut ~140 MB.
- DOCS README links stale.

## 2026-12-08 02:10 — Restore point + rebuild plan

- `git init`; full v1 (incl. audio, 150 MB .git) committed as `3c4b3f5`, annotated tag **`v1-original`**. `.gitignore`: `.DS_Store`, `output/`. Restore: `git checkout v1-original -- .`
- User wants ground-up rebuild: same design/rules/music, everything visual + animation better, still no deps, runs from HTML.
- Plan written to `REBUILD_PLAN.md` (status: proposed, awaiting go-ahead). Key decisions: WebGL2 hand-written renderer, 2D sim kept + transcribed from v1 (not reinvented), procedural box-rig enemies/weapons, baked light grid + live lights, sim/presentation split via events, fixed timestep + seeded RNG, classic scripts under `RC` namespace (file:// must work), SFX base64-embedded for WebAudio, music via plain <audio>, build in `v2/` beside v1 then promote.
- Milestones M0–M8; user gates at M1 (look), M2 (plays like v1), M8 (sign-off).
- v1 facts learned: walls are flat-colour strips, enemies are glowing ellipses, weapon is 2D canvas paths; music FX graph disabled on file://; first run plays `main`, later runs random alt track; `createArena(randInt(1,6))`.
- REBUILD_PLAN.md and this entry are NOT committed yet (commit only on user request).

## 2026-12-08 01:46 — Go-ahead for M0 + M1

- User approved plan (M0 parity checklist, M1 look slice). Conversation was rewound once; disk verified clean (no stray v2 files).
- Wrote `v2/js/core/{namespace,rng,math}.js`. Convention: classic scripts, IIFE, `globalThis.RC = {core,data,sim,render,audio,ui}`. rng = seeded mulberry32 with v1 semantics (`next/range/int/pick/shuffle`). mat4 column-major.
- M0 delegated to a background fork: writes `v2/js/data/*`, `v2/tests/data-parity.test.js`, `PARITY_CHECKLIST.md`. Data hook convention: hooks touching globals take leading `sim` param; presentation calls become `sim.emit(event, payload)`.
- M1 design decisions: world x = sim x, world z = sim y, y up. hFOV 60° (vFOV 36° at 16:9) as v1. Wall height 1.5, eye 0.6. Scout hit half-width = size*1.25 = 0.275 → rig width ~0.55.
- Render pipeline: HDR RGBA16F MSAA scene FBO → bloom chain → composite (tonemap, vignette, grain, CA). Texture arrays 64px nearest-mag. Light grid (baked colour + dominant direction, sampled at pos + normal offset) + up to 12 dynamic point lights. Instanced primitives (cube/wedge/hex) for rigs, debris, viewmodel.

## 2026-12-08 02:12 — M0 done, M1 look slice built (awaiting user look gate)

**M0 (by background fork, reviewed):** `PARITY_CHECKLIST.md` (287 items, 22 sections + sim API + events + 28 v1 oddities). `v2/js/data/`: constants (incl. `TUNING` = 54 inline v1 numbers), weapons, powerups, enemies, upgrades, modules, waves, archive, audio, cheats, copy. `node v2/tests/data-parity.test.js` → 238186 checks passed. Deviation: every `RUN_BUFF_DEFS` hook takes `sim` first (`apply(sim, stats, scale)`), because 3 applies read `state.time`. Sim API the data needs: `state, applyAuxDamage, hasWeapon, acquireWeapon, emit`; events: `sfx, banner, status, burst`.
**M2-relevant oddities:** blocked test is per-frame (`moved < 0.012`) → sim step must be 60 Hz; shots/melee run in event handlers (double-kill possible); `slowFactor` never resets; melee flat 28; same module can sit in several slots; music only changes when a track ends; best score saved only on death. Proposed rule (told user, not yet confirmed): keep balance-affecting quirks, fix only no-balance bugs.

**M1 files (v2/):** `index.html`, `styles/main.css`, `js/core/{namespace,math,rng,grid}.js`, `js/render/{gl,shaders,textures,lightgrid,worldmesh,primitives,particles,rig,renderer}.js`, `js/render/rigs/{scout,rifle}.js`, `js/slice/slice.js` (THROWAWAY demo driver, replaced at M2), `js/main.js`. ~3400 lines excluding data.
- Grid: `{width,height,cells:Uint8Array}` 1=floor 0=wall; `castRay` is a v1 transcription (fills an `out` object).
- Renderer: MSAA RGBA16F scene → resolve → 5-level bloom → composite (ACES, vignette, grain, chromatic). All art dials in `look` object at top of `renderer.js`. Internal height capped 900. Texture array 64px, 13 layers (`textures.LAYERS`), crisp-texel AA filter in shader. Light: baked colour+height tex, direction tex (4 texels/cell, soft shadows), wall-distance tex (8/cell) for AO; ≤12 dynamic lights. Viewmodel has its own 54° lens; `renderer.viewmodelToScene` maps muzzle to game lens.
- Rigs: `defineRig({joints, parts})`; joints rotate/translate only, size on parts; shapes cube/wedge/hex/spike; part `channel` scales emissive via `style.channels`; `createDebrisField().shatter` turns a rig into tumbling parts. Rig space +X fwd, +Y up, +Z right; root = T * rotateY(-angle). World x = sim x, world z = sim y. Wall height 1.5, eye 0.6.
- Slice: fixed 16x12 room, v1 move/turn/rifle numbers, scout patrol + windup/strike/flinch/death/respawn-cast, tracers, sparks, furnace flicker + embers.

**Dev/testing facts:**
- Preview launcher cannot read ~/Documents (macOS privacy). Workaround: serve from Bash in background (`/usr/bin/python3 -m http.server 8766 --bind 127.0.0.1` from project root), `.claude/launch.json` attaches by url. Port 8642 is held by someone else's server — do not touch.
- Browser pane is hidden → rAF throttled. Drive time with `RC.debug.slice.update(1/60)` loops, set `RC.debug.slice.player/scout` fields, then screenshot. `RC.debug = {renderer, slice, input}`.
- file:// renders as a static snapshot in the built-in browser → double-click launch is UNVERIFIED by me (no fetch/modules used, expected fine). Frame rate also unmeasured (hidden pane); user asked to check with the backquote overlay. Safari untested.
- Edit tool rejects writes after shell-side patches: Read first.

**Next:** user feedback on look → then M2 sim port (read v1 section by section against the checklist; 60 Hz fixed step; replace slice.js).
