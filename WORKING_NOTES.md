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
