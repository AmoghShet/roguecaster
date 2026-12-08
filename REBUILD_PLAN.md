# Roguecaster v2 — Rebuild Plan

Written 2026-12-08. Status: **approved. M0, M1, M2 done (look gate and "plays like v1" gate passed 2026-12-08). User (2026-12-08): build M3 through M8 in order without intermediate gates; promotion to root and the v2.0 tag wait for sign-off. M3 to M8 done. Signed off and promoted to the root 2026-12-08, tagged `v2.0`.** Progress log: `WORKING_NOTES.md`. Audit list: `PARITY_CHECKLIST.md`.

**Since then (2026-12-09): V3 is what the root holds and what the live site serves, tagged `v3.0`.** This file is the plan V2 was built to and is kept as written. Where it says a rule "stays identical" to v1, that was V2's boundary. V3 changes rules on purpose (`V3_PLAN.md`, section 13 for what shipped), and keeps V2's rules reachable: the suites that compare with v1 run the sim with `sim.v3.classic` on, which is V2 as it was.

## 1. Goal and boundary

Rebuild the game from the ground up. Everything the player sees, hears in space, and feels gets better. Nothing about the game's rules changes.

| Stays identical (v1 is the spec) | Rebuilt from scratch |
|---|---|
| All numbers: player stats, weapons, 7 enemy archetypes, 3 elite mods, threat budget, wave weights and caps | Renderer (Canvas 2D columns → WebGL2 3D) |
| Run structure: one map per descent, staged arena expansion, secret routes, refit between waves | Enemy visuals and all animation |
| 3 module lanes, 18 modules, 3 variants, upside + drawback | Weapon viewmodels and combat feedback |
| Foundry upgrades, costs, licenses | World look: textures, lighting, atmosphere |
| Controls, yaw-only aim, 60° FOV, pause rules, `boomstick` cheat | HUD, menus, Archive, minimap |
| Music files and track selection, SFX files | Code architecture |
| Save keys (progress carries over) | Audio engine (same files, adds positioning) |
| Lore, naming, tone (`DOCS/`) | |

## 2. One challenge to the premise

"From scratch" is right for the renderer, UI and architecture: v1 draws flat-colour wall strips and ellipse enemies, and that approach has no path to the target.

It is wrong for the rules. The balance lives in about 4,000 lines of timing and formula detail (telegraph durations, crowd steering, pellet falloff, roster caps). Rewriting those from memory would silently change how the game plays. So the rules are **transcribed** from v1 into a clean structure, and checked against v1, not reinvented.

## 3. Key technical decisions

**3.1 Renderer: hand-written WebGL2, no libraries.**
The simulation stays 2D on the grid (collision, flow field, hitscan all as in v1). Only the picture becomes 3D. Canvas 2D was considered and rejected: textured floors and real lighting would have to run per-pixel on the CPU, and enemies would still be flat sprites.

**3.2 Everything is procedural. No image or model files.**
- Enemies, weapons, pickups and props are rigs of boxes and prisms, drawn in one instanced draw call. Machines suit this, and it gives real animation: walk cycles tied to actual speed, windup poses, flinches, and death as the chassis breaking into its parts.
- Wall, floor and ceiling textures are generated at boot (plates, rivets, grates, furnace vents, Synod inscription strips).

**3.3 Lighting: baked light grid plus a few live lights.**
Static lights (furnace glows, lamps) are baked into a small texture when the map is cast, with walls blocking light. Muzzle flashes, projectiles, hazards and pickups add live lights. Corner darkening is baked into the mesh. Post-processing: bloom, fog, tone mapping, vignette, grain, hit and damage flashes. No shadow maps (cost too high for the gain here).

**3.4 Simulation is separated from presentation.**
The sim has no DOM, WebGL or audio calls. It emits events (`shotFired`, `enemyHit`, `enemyKilled`, `waveStarted`, ...) and the renderer, audio and UI listen. This is what lets the sim run headless in Node for tests. It runs on a fixed timestep with a seeded random generator, so a run can be reproduced from its seed.

**3.5 Runs by double-clicking `index.html`. No server, no build step.**
Consequences:
- Plain `<script>` files under one `RC` namespace. ES modules do not load from `file://`.
- SFX (3.7 MB total) are embedded as base64 in one generated JS file so they can be decoded for positional audio. `fetch` does not work from `file://`.
- Music streams through a plain audio element, as now. The 26–51 MB WAVs must not be decoded into memory on an 8 GB machine.
- v1's music echo/reverb chain only ever ran over `http://`. v2 plays music dry everywhere. One path.

**3.6 Art direction: low-poly forge.**
Chunky-texel surfaces, hard-edged machine silhouettes, darkness cut by hot emissive light. Palette keeps v1's DNA: ember-orange walls, violet-black ceiling, cyan/pink/green enemy accents. This is the one decision that is taste, so it gets its own approval gate (M1).

## 4. Layout

v2 was built in `v2/` next to v1 and promoted to the root on 2026-12-08. v1 now lives in `v1/` (`v1/index.html` still plays; `v1/game.js` is what the tests compare against).

```
(project root)
  index.html  styles/
  js/core/     namespace, math, rng, events
  js/data/     weapons, enemies, elites, powerups, modules, upgrades, waves, archive text
  js/sim/      arena gen, collision, flow field, player, combat, enemy AI, hazards, waves, modules, meta
  js/render/   gl, shaders, textures, world mesh, light grid, rigs, animators, particles, viewmodel, post
  js/audio/    engine, sfx-data (generated)
  js/ui/       hud, overlay screens, refit, archive, minimap
  js/main.js   loop, input
  tests/       headless sim tests (Node, dev only)
```

V3 added to this layout without moving anything: its data in `js/data/v3.js`; its rules in `js/sim/` (`v3`, `ground`, `twists`, `refit`, `districts`, `annexes`, `armaments`, `seals`, `arrivals`, `grenades`, `notes`); `dev/` (the photo harness and the interface audit); `tools/` (sound synthesis, the balance harness); `balance/` (its reports); `assets/archive/` (the districts' pictures).

## 5. Milestones

Each milestone ends in a git commit. Three of them are gates where you play it before I continue.

| # | Milestone | Done when |
|---|---|---|
| M0 ✅ | **Parity checklist.** Read all of v1, list every mechanic and edge rule, transcribe data tables into `js/data/`. | Checklist in `PARITY_CHECKLIST.md`; data files load and pass `tests/data-parity.test.js`. |
| M1 ✅ | **Look slice.** WebGL2 engine, textured lit room, fog, bloom, one enemy rig animating, rifle viewmodel. No gameplay. | **Gate: you approve the look.** |
| M2 ✅ | **Sim port.** Full rules running on greybox visuals with plain menus: map gen, waves, all 7 behaviours, weapons, modules, pickups, hazards, Foundry, saves. Headless tests for budget, damage and module maths. | **Gate: it plays like v1.** |
| M3 ✅ | **Enemies.** 7 rigs, elite trims, spawn-in, walk/windup/attack/flinch/death animation, projectiles, hazard pods, relay beams. | All telegraphs readable at v1 timings. |
| M4 ✅ | **Weapons and feedback.** Rifle and shotgun viewmodels, spring recoil, swap, melee, tracers, impacts, decals, casings, damage numbers, hit confirm, damage indicators, camera kick and shake. | Every v1 feedback cue has a v2 equivalent. |
| M5 ✅ | **World.** Surface variants, light placement, animated arena expansion (walls sink as cast-space widens), secret gates, pickup props. | Expansion and secrets work at all stage sizes. |
| M6 ✅ | **Interface.** HUD, banners, start/pause/game-over, Foundry, Live Refit, Archive with live rotating enemy models, minimap. Copy follows `DOCS/04`. | Full loop playable with final UI. |
| M7 ✅ | **Audio.** Same files. Positional SFX, pitch variance, music logic as v1. | Works from `file://`. |
| M8 ✅ | **Finish.** Performance pass, full checklist audit against v1, promote to root, tag `v2.0`. | **Gate: your sign-off.** |

## 6. Verification

- **Rules:** Node tests compare v2 sim outputs with values computed from v1's formulas (threat budget per wave, roster caps, pellet falloff, each module's stat effect).
- **Visuals and feel:** I run it in the built-in browser and check screenshots at each milestone; you play at the three gates.
- **Performance:** target 60 fps on this machine. Debug overlay shows frame time and draw calls. Internal resolution is capped; bloom runs at reduced size.
- **Silhouettes match hit volumes:** v1 hit detection is kept, so each rig is sized to its v1 hit width. What looks hittable is hittable.

## 7. Risks

| Risk | Handling |
|---|---|
| Look does not land | M1 gate before anything is built on it. |
| Feel drifts from v1 | Rules transcribed, not rewritten; M2 gate on greybox before polish hides problems. |
| Scope: roughly twice v1's code | Milestones are independently committable; this file and `WORKING_NOTES.md` make it resumable across sessions. |
| WebGL2 quirks between Safari and Chrome | Test both at M1 and M8. |
| Fixed timestep changes timing subtly | v1 already clamps frame time; verify movement and fire cadence against v1 at M2. |

## 8. Restore point

v1 plays from `v1/index.html`. The tree as it was before the rebuild is tagged `v1-original`; the first promoted v2 is tagged `v2.0`; V3 as first published is tagged `v3.0`. V2 is not playable from the live site any more: check out `v2.0` and open `index.html`.

## 9. Assumptions (say so if wrong)

1. Double-click launch matters more than v1's http-only music reverb.
2. Several script files are acceptable; it does not have to be one physical HTML file.
3. SFX stay the same files, like the music.
4. Mouse-look stays horizontal only.
