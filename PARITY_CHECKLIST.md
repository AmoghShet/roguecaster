# Roguecaster v1 → v2 Parity Checklist

Written 2026-12-08 (M0). Source of truth: v1 `game.js` at git tag `v1-original`. Line refs are `L<n>` in that file unless marked `html`.

**Traffic pass, 2026-12-08 (after v2.0):** the first deliberate change to v1's rules. Section 11 and the behaviour preamble carry **v2** notes; `tests/traffic.test.js` covers the new rules, and `tests/sim.test.js` puts v1's versions back for its tick-by-tick scenarios. Measured effect: every closing chassis now reaches the player (v1: about one in six did not within the time allowed), and a player who stands still takes roughly 10-25% more damage per wave because more of the wave arrives.

**Touch pass, 2026-12-08:** v2-own, v1 had no touch play. `js/ui/touch.js` adds a move stick, drag to turn, Fire, Knife, a Pause key and a tappable weapon rack; it switches on at the first touch and leaves mouse and keyboard play as it was. The sim gains one input, `state.stick` (analog move and strafe, added to the keys' and clamped); with the stick at rest `updatePlayer` computes exactly what it did, and `tests/sim.test.js` still matches v1 tick for tick. Turning goes through `state.mouseDelta` as the mouse does. Held Fire asks for a shot every frame, so the weapon's own cooldown sets the rate: the rules are unchanged, a mouse player who clicks fast enough gets the same. On touch the HUD moves health under the strip and the rig under the map, without the module slots, and the banner and status line sit low between the thumbs. `dev/runs/touch.js` checks all of it with made-up touch pointers.

**Wide view and frame pacing, 2026-12-08:** v2-own. The stage is no longer fixed at 16:9: it fills a wider screen up to 21:9. The lens is fixed top to bottom (v1's 60 degrees across at 16:9), so a wider screen sees further to the sides (about 70 degrees across at 19.5:9); nothing in the sim reads the view's shape. The interface scales by the stage's height and keeps clear of a phone's notch and home bar. Frame time is capped at 0.1 s where v1 had 0.033 (see section 1's frame delta item). On touch the pause hold has a line to type an override into, which feeds `processCheatKey` a letter at a time; `stats` typed there shows the frame readout and is the interface's own, not a sim cheat. The page can be added to a phone's home screen (`manifest.webmanifest`, `icons/`).

**V3, 2026-12-09:** V3 is published (`v3.0`) and changes v1's rules on purpose, so this list is no longer a description of the game as shipped. It still holds for the game underneath: with `sim.v3.classic` on, the sim is V2 as it was (no districts or annexes, waves arriving as v1 places them, no Relay daze, always the rifle, no grenade belt, no first-time notes), and the four comparison suites (sim, arena, data-parity, traffic) run that way and pass. What V3 adds is listed in `V3_PLAN.md` section 13. Items below that the shipped game now does differently even in the parts v1 had carry a **v3** note: firing, the knife, weapon select, pause, the start, pause and game-over screens' buttons, the Controls panel, the Foundry panel, the cheat, and oddity 11. V3's own text (its tables in `js/data/v3.js`) is not compared with v1; the two Controls lines it reworded are listed in the data-parity test's own-copy set.

**Hostiles, 2026-12-09 (after v3.0, on the `v3` branch):** three chassis of v1's behave differently outside classic mode, each marked here and nowhere below: a Seeder's pod slows hostiles as it slows the frame; a Spitter killed while it winds up dazes the hostiles beside it; a dazed Bulwark is not `shielded`, so its brace blocks nothing. An elite may be dealt one of two modifiers v1 did not have (Siegebound, Splitfeed) in place of the one it drew, and a chassis v1 did not have (the Arrestor) is added to a wave after v1's roster is drawn. All of it is in `js/sim/hostiles.js` behind one-line hooks, is absent with `sim.v3.classic` on, and the four comparison suites pass unchanged. See `ENEMY_PLAN.md`.

**Map, view's edge, entries and codes, 2026-12-09 (after v3.1, on the `v3` branch):** outside classic mode the minimap draws only ground the frame has walked near, and hostiles only on it (`js/sim/chart.js`); a white mark at the view's edge warns of a hostile out of view (`js/sim/edges.js`); a descent may begin past wave 1, opening with three refits (`js/sim/starts.js`); test codes may end in digits, and a descent a code has touched writes neither v1's best score nor its deepest wave. The hooks into v1's functions are one line each: `beginRun`, `nextWave`, `saveBestScore`, `finishIntermission`, `processCheatKey`. With `sim.v3.classic` on none of it applies (V3's codes are still matched there, as they always were, but mark nothing), and the four comparison suites pass unchanged. See `V3_PLAN.md` section 15.

**The Foundry's stages, 2026-12-12 (on the `v3` branch):** outside classic mode each of the Foundry's stages is the middle of the full maze, so it gains two cells on every side at waves 2 and 3. v1 centred each stage on the spawn cell and stopped it at the maze's edge, so the growth was lopsided (over 300 seeds, 9% of growths were even and 78% put all four cells of an axis on one side). One hook in `buildArenaStage`; no random draw moved. Classic mode keeps v1's stages and the comparison suites pass unchanged.

**Audit, 2026-12-08 (M8):** every item was checked against the v2 code by two independent read-only passes (sections 1-15 against `js/sim` and the tests; 16-22 against interface, audio and render). All items are ticked; an item that v2 changes on purpose carries a **v2** note saying how. Evidence limits: `sim.test.js` compares every field each tick against v1 but with enemies at 400x health, so kills inside a fight, wave flow, refit and input were verified by reading; rendering and sound were not observed by the auditors (they were checked separately with headless contact sheets and a full-loop bot run).

How to use: every `- [ ]` is one rule v2 must reproduce (M2) or give an equivalent for (M3–M7). Tick it when the v2 behaviour has been checked against v1. Items tagged **[data]** are already transcribed into `js/data/*` and covered by `node tests/data-parity.test.js`; they still need ticking once the sim actually uses them. Angles are radians, distances are map cells, times are seconds.

Notation: `rand(a,b)` uniform float; `randInt(a,b)` inclusive integer; `pick(list)` uniform element; `clamp(v,lo,hi)`.

---

## 1. Core loop and timing

- [x] Frame delta is `dt = min((now - last) / 1000, 0.033)`; the first frame, and the first frame of each run, has `dt = 0` (L6402-6407, L3774). **[data]** `TUNING.player.frameDtCap` — **v2:** fixed 1/60 step by plan. Frame time is capped at `LONGEST_FRAME` (0.1 s) in `main.js`, not v1's 0.033: on a screen held to 30 frames a second (battery saver) every frame is a hair over 0.033, so v1's cap ran the game slow and dropped a step every second or two there. The game now keeps real time down to 10 frames a second and only slows below that. `TUNING.player.frameDtCap` is gone. No `dt = 0` first frame (no balance effect).
- [x] `updateAudio(dt)` runs every frame, paused or not (L6409).
- [x] The sim only advances when `running && !paused`; otherwise only the HUD refreshes. Rendering runs every frame (L6411-6418).
- [x] Update order per tick: `time += dt` → expire powerups + recompute stats → player → flow field timer/rebuild → enemies → hazards → projectiles → pickups → particles → damage numbers → shot feedback → wave state → HUD (L6382-6400).
- [x] Flow field rebuild: when `flowTimer <= 0` rebuild and set `flowTimer = 0.22`, else `flowTimer -= dt` (L6386-6390, L3339). **[data]** `TUNING.waves.flowFieldInterval`
- [x] Player stats are recomputed every tick (`applyPowerups` → `recomputePlayerStats`, L3916-3921). Three modules depend on this (section 6).
- [x] Fire, melee, weapon swap, cheat and menu actions run inside input event handlers, between ticks, not inside `update` (L6421-6593). v2 must queue them into the fixed step without changing the outcome. — **v2:** not queued: handlers call the sim between steps, as v1 did, after `applyMouseTurn()` so the action uses the angle on screen.

## 2. Input, pause and pointer lock

- [x] Movement keys: forward `W` or `ArrowUp`; back `S`; strafe right `D`; strafe left `A` (L5235-5240).
- [x] Turn keys: right `E` or `ArrowRight`; left `Q` or `ArrowLeft` at 2.4 rad/s (L5241-5245). **[data]** `TUNING.player.keyTurnRate`
- [x] Mouse look: horizontal only; `angle += movementX_sum * 0.0024` per tick, accumulated only while pointer is locked, running and not paused (L5245, L6579-6583). **[data]** `TUNING.player.mouseTurnRate`
- [x] Fire: left mouse button on the canvas, or `Space` without key-repeat. One shot per press; there is no hold-to-fire (L6469-6474, L6549-6566). — **v3:** the rifle fires for as long as Fire is held, at its own cycle time; other weapons are one shot a press.
- [x] Melee: `F` or right mouse button on the canvas (L6476-6479, L6555-6558). — **v3:** `V` or the right mouse button. `F` throws a frag grenade and `G` a shock grenade, when the save has the Grenade Belt. Context menu is suppressed on the canvas (L6545-6547).
- [x] Weapon select: `1` rifle, `2` shotgun, `Tab` next, mouse wheel next/previous by `deltaY` sign (L6454-6467, L6568-6575). — **v3:** `1` and `2` are the frame's two weapon slots, whatever they hold.
- [x] `Space` and `Tab` default browser actions are prevented (L6424-6426).
- [x] Any canvas mouse press or wheel while running and unpaused re-requests focus and pointer lock (L6553, L6573).
- [x] `P`: toggles pause/resume while `running && !gameOver` (L6428-6435). — **v3:** removed at the owner's request. `Esc` pauses, and the touch layout has its own pause key.
- [x] `Escape`: (a) not running and overlay is Foundry/Archive/Controls → back to start menu; (b) paused → resume; (c) running, not game over, pointer not locked → pause (L6437-6450).
- [x] `Enter`: resumes when paused; starts a run whenever no run is active, from any menu screen (L6452-6460). — **v2 (2026-12-08, menu pass): changed on purpose.** Menus have a cursor (`js/ui/nav.js`): arrows or WASD move it, `Enter` or `Space` confirm the control under it, the pointer moves the same cursor. `Enter` therefore resumes on the pause screen and starts a run on the start and game-over screens (the cursor starts there), but no longer starts a run from Foundry, Archive or Controls (oddity 17 is gone). A screen that cuts into play (refit, pause, game over) ignores confirms and clicks for 0.45 s so a held or mashed fire input cannot pick for the player.
- [x] Gameplay keys are ignored unless `running && !paused` (L6462-6464). Keys not consumed above go into the held-key set; keyup removes them (L6481, L6496-6498).
- [x] Losing pointer lock while running, unpaused and not game over pauses the run (L6577-6589). Window blur pauses the run the same way (L6599-6601).
- [x] `pauseRun(source)`: no-op unless running, unpaused, not game over, not in refit. Sets paused, fades music out, clears held keys and pending mouse delta, shows pause overlay, exits pointer lock unless the source was pointer-lock loss (L3891-3903).
- [x] `resumeRun()`: no-op during refit. Unpauses, resumes music, hides overlay, sets status `Back in the site. Wave N remains live.`, re-requests pointer lock (L3905-3914).
- [x] First pointerdown or keydown anywhere unlocks audio and starts the `main` track (L6595-6596, L1136-1148).
- [x] UI hover sound: on `mouseover` of an element matching `UI_HOVER_SELECTOR` that is not disabled and not the last hovered target, at most once per 45 ms (L6500-6516). **[data]** `constants.UI_HOVER_SELECTOR`
- [x] Overlay buttons: click plays `moduleSelect` at 0.55 volume then dispatches the button's action (L6518-6523).
- [x] Foundry list click on `[data-upgrade-id]` → purchase. Refit offers: click on the card button → `chooseOfferedBuff(id, "button")`, click elsewhere on the card → `chooseOfferedBuff(id, "card")`. Slot click → `chooseBuffSlot(lane)` (L6532-6543).

## 3. Player

### Stats
- [x] **[data]** Base stats `BASE_PLAYER_STATS`: maxHealth 90, moveSpeed 3.0, damage 26, fireRate 0.38 (seconds per shot), damageReduction 0, regenRate 5, regenDelay 4, killHeal 0, spread 0.01, pickupDropChance 0.1, bonusBankPoints 0, threatBudgetMultiplier 1, telegraphScale 1, pierceCount 0, eliteMarkIntensity 0, aimAssist 1 (L86-103).
- [x] Recompute order: copy base → each owned `minor_stat` upgrade `apply(stats, level)` → each slotted module `apply(stats, outputScale, slotKey)` in lane order aggression, survival, utility → each live timed field tool (L3050-3074).
- [x] Final clamps: `maxHealth = round(max(36, maxHealth))`; `damageReduction = clamp(0, 0.45)`; `pickupDropChance = clamp(0, 0.95)`; `health = min(health, maxHealth)`; all other stats copied as-is (L3076-3092). **[data]** `TUNING.player.*`
- [x] Raising max health never heals; lowering it clips current health (L3092, L3134).

### Movement and collision
- [x] Move vector = forward·(fwd−back) + right·(right−left), normalised, times `moveSpeed × hazardSlow` (L5248-5262). Diagonal speed equals straight speed.
- [x] `hazardSlow` = the smallest `slowFactor` of all hazards whose radius contains the player, else 1 (L4837-4845).
- [x] Collision: player radius 0.2. `canOccupyPoint(x, y, r)` tests the centre, 4 cardinal offsets at `r` and 4 diagonal offsets at `0.7r`; outside the map counts as wall (L1619-1644). **[data]** `PLAYER_RADIUS`, `TUNING.player.collisionDiagonalScale`
- [x] `moveWithCollision`: try X then Y independently (wall sliding), then `unstickEntity`; returns distance actually moved (L4513-4531).
- [x] `unstickEntity`: if the position is not occupiable, snap to the nearest occupiable floor-cell centre found ring by ring up to ring 10; failing that, the nearest occupiable floor cell anywhere (L1646-1710).

### Regen
- [x] When `time − lastDamageAt > regenDelay` and `health < maxHealth` and `regenRate > 0`: `health += regenRate × dt`, capped at max (L5279-5289).
- [x] Each wave start heals `WAVE_HEAL = 6`, capped at max (L3824-3827).
- [x] Kills heal `killHeal`, capped at max (L4049-4052).

### Footsteps
- [x] While there is move input and the tick moved more than 0.004: accumulate distance; every 0.8 cells play `footstep` with `volumeScale = clamp(speed / 3.0, 0.7, 1.2) × 0.9` and `playbackRate = rand(0.94, 1.03)`. When not moving, the accumulator is capped at 0.18 (L5264-5277). **[data]** `TUNING.player.footstep*`

## 4. Weapons

### Shared rules
- [x] **[data]** `WEAPON_DEFS` rifle and shotgun (L171-209). Inventory starts `["rifle"]`, holds at most 2 (L1497-1503).
- [x] A shot fires only when running, unpaused, `fireCooldown <= 0` and `weaponSwapTimer <= 0` (L4470-4484).
- [x] Cycle time: rifle = `player.fireRate`; shotgun = `0.86 × (player.fireRate / 0.38)` (L1424-1430).
- [x] Spread: rifle = `player.spread`; shotgun = `0.18 × (player.spread / 0.01)` (L1432-1438).
- [x] Shotgun damage scale = `player.damage / 26` (L1420-1422).
- [x] Every shot sets `lastShotAt = time` (L4204, L4291).
- [x] Wall distance comes from a grid DDA ray (`castRay`), clamped to `[0.0001, 28]`, returning the hit cell and hit point; leaving the map counts as a hit (L5577-5650).
- [x] Enemy hit test for a ray at `aimAngle`: skip enemies farther than `wallDistance + 0.3`; hit when `|angleTo(enemy) − aimAngle| <= atan2(enemy.size × 1.25 × aimAssist, distance)` and `hasClearPath(player, enemy)`; results sorted nearest first (L4108-4125). **[data]** `TUNING.combat.hitWindowScale`, `hitWallSlack`
- [x] Aim assist factor: rifle = `player.aimAssist`; shotgun = `player.aimAssist` within 2.5 cells, beyond that `1 + (aimAssist − 1) × 0.5` (L1440-1448).
- [x] `hasClearPath(a, b)`: sample the segment in `max(2, ceil(dist / 0.24))` steps, excluding both ends; any sample in a wall blocks (L4499-4511).
- [x] The hit test does not exclude enemies already at 0 health that have not been filtered yet (see oddity 10). — **v2: fixed on purpose.** Both hit tests skip corpses (double kill payout was a no-design bug).

### Rifle (L4200-4285)
- [x] Aim angle = `player.angle + rand(−spread, +spread)`.
- [x] Targets hit = first `1 + floor(pierceCount) + (random < frac(pierceCount) ? 1 : 0)` enemies along the ray; each takes full damage.
- [x] Per target: `damage = getShotDamage(enemy, "rifle", player.damage, ctx)`; `enemy.flash = 0.14`; burst of 6 (colour: brace blue `#9ee0ff` if braced, else elite accent, else enemy colour); damage number; `onHit` hooks; kill handling if health ≤ 0.
- [x] No enemy hit: if the wall cell hit is an unopened secret gate, open it (gold trace `#ffd166`, no impact burst). Otherwise impact point = `max(wallDistance − 0.06, 0.1)` along the ray with a trace and a burst of 5 `#ffb563`.
- [x] `enemyHit` sound plays once when something was hit and nothing died.
- [x] One trace to the last target pierced, flagged `hit`, and `kill` if any target died.
- [x] Feedback: `muzzleFlash = 0.12`; `screenShake = min(0.2, +0.028)`; `recoilKick = min(12, +3.8)`; `recoilTilt = clamp(+rand(−0.006, 0.006), ±0.016)`.

### Shotgun (L4287-4468)
- [x] 8 pellets. Pellet `i` angle = `player.angle + SHOTGUN_PELLET_PATTERN[i] × spreadHalf + jitter`, `spreadHalf = spread × 0.5`, `jitter = 0` for pellet 0 else `rand(±spreadHalf × 0.09)`. **[data]** pattern `[0, −0.28, 0.28, −0.56, 0.56, −0.84, 0.84, 1.08]`
- [x] Each pellet is its own hitscan with range `min(wallDistance, 5.5)`; it hits the nearest enemy only, except pellet 0 hits up to 2 when `random < clamp(pierceCount, 0, 1)` (rolled once per shot).
- [x] Pellet damage = `8 × (player.damage / 26) × falloff(distance)`; falloff: `> 5.5` → 0; `<= 0.95` → 1.22; `0.95–1.6` → lerp 1.22→1; `1.6–4.75` → lerp 1→0.35; `>= 4.75` → 0.35 (L4127-4148).
- [x] Pellet damage is summed per enemy, then `getShotDamage` (modules + brace) is applied once to the sum; `onHit` hooks fire once per enemy with the final total and `shotContext = { weaponId: "shotgun", pelletsHit, isBlast: true, sourceX, sourceY }`.
- [x] Per enemy: `flash = 0.17`; burst of `6 + pelletsHit` (brace blue / elite accent / weapon pink); one damage number per pellet, integers allocated by largest remainder so they sum to `max(1, round(final))`, life 0.48, rise `rand(16, 24)`, drift `rand(±0.12)`; only the last non-zero number is flagged `kill`.
- [x] Nothing hit: if the centre ray (un-jittered, within 5.5) hits an unopened secret gate, open it; otherwise draw all pellet traces and a burst of 6 at the centre impact point.
- [x] `enemyHit` sound once when something was hit and nothing died.
- [x] Traces: one per pellet (life 0.1; width centre 4.2 hit / 3.8 miss, others 1.9 hit / 1.7 miss); a braced target's traces get impact colour `#9ee0ff`; the last hit trace is flagged `kill` when anything died.
- [x] Feedback: `muzzleFlash = 0.18`; `screenShake = min(0.28, +0.04)`; `recoilKick = min(76, +35)`; `recoilTilt = clamp(+rand(−0.05, 0.05), ±0.14)`.

### Melee (L4154-4198)
- [x] Available when running, unpaused and `meleeCooldown <= 0`; independent of fire cooldown and weapon swap. Does not set `lastShotAt`.
- [x] Sets `meleeCooldown = 0.48`, `meleeSwingTimer = 0.2`, `screenShake = min(0.24, +0.038)`, plays `meleeSwing`.
- [x] Target = nearest enemy (ties: smallest angle) within 1.15 cells, within ±0.4 rad of facing, with clear path (L4091-4106).
- [x] Damage is a flat 28. It ignores the damage stat, module damage scaling and bulwark brace. `flash = 0.18`, burst of 8, damage number (`#ffd7a2` or elite accent), trace (life 0.08, width 4.4, hit), `enemyHit` if it survives, `onHit` hooks with default context, kill handling.
- [x] No target: if the wall straight ahead is within 0.95 and is an unopened secret gate, open it; otherwise a burst of 4 at 0.78 cells ahead. **[data]** `TUNING.combat.meleeRevealRange`, ~~`meleeWhiffReach`~~ — **v2 (2026-12-08, blade pass): changed on purpose.** A miss no longer throws a burst into the air ahead; the blade's trail is the swing.

### Weapon swap (L1472-1495)
- [x] `switchWeapon(id)` fails when not running, paused, mid-swap, weapon not owned or already active.
- [x] On success: active weapon changes at once; `weaponSwapTimer = 0.22`; `fireCooldown = max(fireCooldown, 0.22)`; `swapWeapon` sound; status `<Label> ready.`
- [x] `cycleWeapons(dir)` needs 2 weapons and wraps around.

## 5. Damage pipeline and kills

- [x] `getShotDamage(enemy, weaponId, rawDamage, ctx)` (L4061-4083): `healthRatio = health / max(maxHealth, 1)`; for each slotted module in lane order: `sunderArray` → `×(1 + 0.26·scale)` if target is a brute or elite; `execution` → `×(1 + 0.5·scale)` if ratio > 0.75, `×(1 − 0.2·scale)` if ratio < 0.35. **[data]** `modules.scaleShotDamage`
- [x] Then if the bulwark brace blocks the source point: `× braceDamageScale (0.28)` and `ctx.bracedHit = true`.
- [x] Brace blocks when `type === "bulwark"`, `shielded`, and `|angle(enemy→source) − facingAngle| <= braceCone / 2` (0.54 rad) (L4899-4905).
- [x] `applyRunBuffHitEffects`: every slotted module's `onHit(enemy, damage, scale, slotKey, shotContext)` (L4085-4089).
- [x] `applyAuxDamage(enemy, damage, colour)` (L4016-4035): no-op on dead targets; subtract; `flash = max(flash, 0.12)`; burst of 4; damage number; `enemyHit` if it survives; kill handling if not. No brace, no module scaling, no `onHit`.
- [x] `removeEnemy` (L4037-4059): `enemyKill` sound; `health = 0`; `score += reward`; `kills += 1`; banked marks `+= points + bonus`, where bonus applies to every type except scout and is `floor(bonusBankPoints) + (random < frac ? 1 : 0)`; heal `killHeal`; `onKill` hooks; save marks and upgrades to storage; burst of 12 in enemy colour; with probability `pickupDropChance` drop a random field tool at the enemy position.
- [x] Dead enemies leave `state.enemies` at the end of the next enemy update (L5416).
- [x] `damagePlayer(amount, source)` (L3981-3999): no-op unless running, unpaused, not game over. `scaled = amount × (1 − damageReduction)`; `playerHurt` sound; subtract; `lastDamageAt = time`; `screenShake = min(0.3, +scaled × 0.008)`; `hitFlash = 0.28`; damage indicator toward `source`; every module's `onDamage(source, scaled, scale, slotKey, entry)`; at health ≤ 0 clamp to 0 and end the run.
- [x] Enemies do not collide with or push the player.

## 6. Modules (run buffs)

### Slot rules
- [x] Three slots, one per lane: aggression, survival, utility (L67-68). **[data]**
- [x] Any module can sit in any slot. Output scale = `(slot lane === module lane ? 1 : 0.5) × variant.powerScale` (L1348-1354). **[data]** `modules.getRunBuffOutputScale`
- [x] **[data]** Variants: Damped 0.82 (weight 0.24), Tuned 1.0 (0.52), Overclocked 1.18 (0.24) (L603-607).
- [x] Seating a module replaces whatever was in that slot; stats recompute at once; `onAcquire` is called (no module defines it) (L3125-3136).
- [x] The same module may be seated in more than one slot; effects stack (no duplicate check).
- [x] Licensed modules only surface when their Foundry licence is owned (L1364-1377). **[data]** `modules.getAvailableRunBuffIdsForLane`
- [x] Display name `<Label> // <Variant>`; power label `Matched // N% output` or `Cross-wired // N% output` (L1389-1402). **[data]**

### Each module **[data]** (`RUN_BUFF_DEFS`, L609-863; `s` = output scale)
- [x] Glass Chamber (aggression): damage `×(1 + 0.35s)`; maxHealth `−20s`.
- [x] Burst Chamber (aggression): fireRate `×(1 − 0.2s)`; spread `×(1 + s)`.
- [x] Reverb Chamber (aggression): fireRate `×(1 + 0.12s)`; `onHit`: every other living enemy within 0.95 of the target takes `8s` aux damage (`#ffb68c`).
- [x] Ablative Plates (survival): maxHealth `+22s`; moveSpeed `×(1 − 0.12s)`.
- [x] Nanosplice (survival): regenRate `+3s`; maxHealth `×(1 − 0.15s)`.
- [x] Reservoir Mesh (survival): regenDelay `×(1 − 0.28s)`; fireRate `×(1 + 0.1s)`.
- [x] Kiting Protocol (utility): damage `×(1 − 0.1s)`; moveSpeed `×(1 + 0.18s)` while `time − lastShotAt > 0.5`.
- [x] Disruptor Rounds (utility): damage `×(1 − 0.15s)`; `onHit`: `slowUntil = max(slowUntil, time + 1.5)`, `slowFactor = min(slowFactor, 1 − 0.15s)`.
- [x] Slipstream Baffles (utility): spread `×(1 + 0.18s)`; moveSpeed `×(1 + 0.12s)` while `time − lastShotAt < 0.24`.
- [x] Execution Circuit (aggression, licence): no stat change; damage rule in section 5.
- [x] Piercing Chamber (aggression, licence): pierceCount `+s`; moveSpeed `×(1 − 0.15s)` while `time − lastShotAt < 0.24`.
- [x] Sunder Array (aggression, licence): maxHealth `−10s`; damage rule in section 5.
- [x] Reaper Loop (survival, licence): killHeal `+4s`; regenRate `×(1 − s)` (negative at s > 1; regen only runs when `regenRate > 0`).
- [x] Aegis Lattice (survival, licence): damageReduction `+0.18s`; fireRate `×(1 + 0.15s)`.
- [x] Shock Weave (survival, licence): moveSpeed `×(1 − 0.1s)`; `onDamage`: every living enemy within 1.9 of the damage source (or of the player when there is no source) gets `slowUntil = max(…, time + 1.4)`, `slowFactor = min(…, 1 − 0.26s)`.
- [x] Scavenger Protocol (utility, licence): pickupDropChance `+0.25s`; bonusBankPoints `+s`; threatBudgetMultiplier `×(1 + 0.12s)`.
- [x] Threat Reader (utility, licence): telegraphScale `×(1 + 0.2s)`; moveSpeed `×(1 − 0.08s)`; eliteMarkIntensity `= max(…, s)`.
- [x] Mag Clamp (utility, licence): aimAssist `×(1 + 0.22s)`; fireRate `×(1 + 0.12s)`.

## 7. Field tools (pickups and powerups)

- [x] **[data]** `POWERUP_DEFS` (L222-228) and drop table: roll `< 0.24` medigel, `< 0.46` barrier, `< 0.66` overdrive, `< 0.84` shockAmpoule, else coolantCapsule (L3748-3755). `powerups.pickupTypeForRoll`
- [x] Pickup entity: position, type, `bob = rand(0, 2π)` advancing at 2.4/s, radius 0.18 (L3757-3765, L5462).
- [x] Collected when within 0.68 cells of the player (L5463). **[data]** `TUNING.player.pickupCollectRadius`
- [x] Every collect plays `pickupCollect` (L3925).
- [x] Medi Gel: heal 22, capped at max; status `Medi Gel applied.` (L3926-3933).
- [x] Shock Ampoule: every living enemy within 2.45 gets `slowUntil = max(…, time + 4.8)`, `slowFactor = min(…, 0.7)`; burst of 10 at the player; status `Shock Ampoule discharged.` (L3935-3948).
- [x] Timed tools (barrier 6.5 s, overdrive 9 s, coolantCapsule 8 s): if already live, `expiresAt = max(old, time + duration)` (no stacking); status `<Label> is live.` (L3950-3963). Expired entries are removed each tick (L3917-3919).
- [x] **[data]** Live effects (`POWERUP_STAT_EFFECTS`, L3062-3073): barrier damageReduction `+0.4`, moveSpeed `×0.85`; overdrive moveSpeed `×1.2`, spread `×1.25`; coolant regenRate `+4`, regenDelay `×0.55`.
- [x] At each wave start only the 8 most recent pickups on the ground are kept (L3682).
- [x] After an arena stage change, pickups shift with the map offset and any that land outside the map or in a wall are removed (L3010-3027).

## 8. Arena

### Generation (once per run)
- [x] `createArena(seed)` with `seed = randInt(1, 6)`: `initialSize = clamp(25 + floor(seed / 2) × 2, 25, 31)`; `finalSize = clamp(initialSize + 8, initialSize, 39)`; stages at `initialSize`, `+4`, `+8` (three stages) (L2353-2404, L3040).
- [x] Base map (L2014-2080): square grid of `finalSize`, 0 = wall, 1 = floor.
- [x] Rooms: target count `5 + floor((size − 25) / 4) + randInt(0, 2)`, up to 140 placement attempts; each a random stamp at odd coordinates that fits with a 1-cell margin, does not touch the border, and overlaps no floor or reserved cell.
- [x] Stamps (L1807-1877): `chamber` rectangle with sides from {3,5,7,9}; `gallery` {9,11,13}×{3,5}, 0–1 quarter turns; `cross` size {7,9} with 3-wide arms; `split` {7,9}×{7,9} with a centre wall and one gap at row 1 or `height−2`, 0–1 turns; `pillars` {7,9}×{7,9} with two pillars on the middle row at `max(2, floor(0.3w))` and `min(w−3, ceil(0.7w))`; `dogleg` {7,9}×{7,9} L-shape 3 thick, 0–3 turns.
- [x] Maze: recursive backtracker over odd cells (step 2, shuffled directions), started from every odd cell still wall, so every pocket gets carved.
- [x] Doors: each room opens `2 + randInt(0, 1)` doorways chosen from shuffled candidates on odd offsets along its edges; the cell beyond is also opened when it is wall and lies on an odd line (L1936-1997).
- [x] Loops: `floor(size² × 0.06)` attempts; a random wall cell with floor on both left+right or both up+down becomes floor (L1738-1759).
- [x] Player spawn cell: random among the `max(8, floor(12% of floors))` floor cells nearest the map centre (ties prefer more open neighbours) (L1999-2012).

### Secret routes (L2082-2220, L2360-2392)
- [x] Near cache: origin from floor cells with ≤ 3 open neighbours; corridor of 1–2 wall cells, then a hidden room (`chamber`/`pillars`/`dogleg`); reward = random field tool at the room cell nearest its centre; label `cache`. — Dead code in v1 and v2: no cache ever fits; kept for parity.
- [x] Far cache: origin from floor cells farther than `max(5, finalSize × 0.22)` from spawn (fallback: the near list); corridor 2–3; room (`gallery`/`pillars`/`chamber`); random reward; label `cache`. — Dead code in v1 and v2: no cache ever fits; kept for parity.
- [x] Shortcut: a single wall cell between two floor cells, with the origin at least `max(6, floor(size × 0.22))` from spawn; no reward; label `shortcut`.
- [x] Route cells stay wall until opened. The gate is the first corridor cell. Routes reserve their cells plus a 1-cell margin against each other only.
- [x] Reveal: a rifle shot that hits no enemy and lands on the gate cell; a shotgun blast that hits no enemy whose centre ray lands on the gate within 5.5; a melee swing with no target and the gate within 0.95 (L4221-4229, L4361-4371, L4164-4168).
- [x] On reveal (L2931-2965): carve all route cells; mark opened; remember the route id for later stages; spawn the reward pickup at the reward cell centre; rebuild the flow field; status `Hidden cache breached.` or `Hidden seam opened.`; gold burst (`#ffd166`) of 9 (cache) or 6 (shortcut) at the gate.
- [x] Unopened gates are visibly different from normal walls (v1: green tint `rgb(116,214,122)` with a brighter top strip) (L5677-5700). They are not marked on the minimap.

### Stages (L2294-2351, L2973-3037)
- [x] A stage is the `size × size` window of the full map centred on the spawn cell, clamped to the map; floor not connected to spawn inside the window becomes wall.
- [x] A stage includes a secret route only if its gate, cells and reward lie inside the window and the gate touches reachable floor.
- [x] Run start applies stage 0: player at the spawn cell centre with a random facing `rand(−π, π)`.
- [x] The arena expands by one stage at the start of wave 2 and of wave 3 (`nextWave` → `expandArena` when `wave > 1` until stages run out). Status gains ` Cast-space widened to WxH.` (L3828, L3862).
- [x] On expansion: player and pickups shift by `previousOrigin − newOrigin`; previously opened routes are re-carved; player is unstuck; invalid pickups are dropped.

## 9. Spawning

- [x] `findSpawnPoint(minDistance, occupied, radius, sectorUsage)` (L3345-3393): candidates are floor-cell centres occupiable at `radius` and at least `minDistance` from the player, sorted farthest first.
- [x] "Safe" candidates are farther than `max(1.4, radius × 4.6)` from every occupied point (player, pickups, earlier spawns this wave).
- [x] Sector = which of 6 equal angle slices around the player the cell falls in (L3341-3343). Pick the least-used sector that has candidates (ties random), then a random cell among the 4 farthest in that sector; increment that sector's use.
- [x] Fallbacks in order: same pick from all candidates; the first occupiable floor cell; any floor cell.
- [x] Enemies: `minDistance = 5.1 + min(wave, 6) × 0.22`, `radius = enemy.size + 0.05` (L3716-3725). **[data]** `waves.getEnemySpawnMinDistance`
- [x] Wave pickups: `1 + floor(wave / 3)` random field tools, `minDistance = 3.5`, `radius = 0.2`, sharing the same sector counts (L3728-3734). **[data]** `waves.getWavePickupCount`

## 10. Wave flow and refit

### Run start and end
- [x] `beginRun` (L3767-3816): reset run state (wave, score, kills, powerups, modules, offers, cheat buffer, weapons to rifle only, seen enemy types, entities, feedback timers, cooldowns); build the arena; recompute stats; full health; start run music; hide overlay; start wave 1; request pointer lock. Banked marks, upgrades and best score persist.
- [x] `endRun` (L3877-3889): stop running; `gameOver = true`; clear damage indicators; fade music out; `bestScore = max(bestScore, score)` and save it; show game-over overlay; exit pointer lock. — **v2:** `runEnded` clears all combat feedback (indicators, numbers, hit confirm).
- [x] `returnToMainMenu` (L3220-3270): full run reset without saving best score; resume or start `main` music; status `Foundry quiet. Cast fresh ground when ready.`; show start overlay. — **v2: fixed on purpose.** Best score is also saved on restart and on return to menu.

### Wave start (`nextWave`, L3818-3865)
- [x] `wave += 1`; update and save `deepestWave`; heal 6; expand arena if `wave > 1`; spawn wave content; rebuild flow field.
- [x] Banner: `Wave N • New hostile sighted` if a type appears for the first time this run, else `Wave N • Elite pressure` if the wave has elites, else `Wave N • Hold the line`. Banner shows 2.1 s.
- [x] Status: wave 1 `Ground is hot. N hostiles are live. Threat B.`; later `Wave N is live. Threat B.` + expansion clause; both followed by the elite summary (first 3 as `<EliteLabel> <Type>`) and the first-sighting summary (`<Type>. <ENEMY_WIKI summary>`). `B` is the budget to 1 decimal. **[data]** `copy.STATUS` — **v2 (2026-12-08, HUD pass): changed on purpose.** The first-sighting summary names the chassis only (`First sighting: Scout, Brute.`); the Archive holds the descriptions.

### Wave content (`spawnWaveContent`, L3681-3746)
- [x] Clears enemies, projectiles, hazards, relay links and particles; keeps the last 8 pickups. — **v2 differs on purpose:** particles are not cleared at wave start (embers, debris and the sinking walls would pop); everything else matches.
- [x] **[data]** Budget = `(6.75 + 2.9 × wave + (wave <= 3 ? 0.75 : 0)) × threatBudgetMultiplier` (L3395-3398).
- [x] **[data]** Intro type is added first if allowed: wave 2 spitter, 3 skulker, 4 relay, 5 bulwark, 6 seeder (L3400-3408).
- [x] Then while `remaining > 0.5` and roster `< 36`: weighted pick among allowed types, subtract its threat cost; stop when no type is allowed. An empty roster gets one scout.
- [x] **[data]** Type weights per wave 1–6 and 7+ (L3410-3471).
- [x] **[data]** `canAddEnemyTypeToWave` (L3508-3554): wave ≥ introWave; cost fits the remaining budget (always allowed when the roster is empty); below the per-type cap; ranged count below `1` (wave ≤ 3), `2` (wave ≤ 5), else `max(2, floor(est × 0.35))`; before wave 5 no more spitters/skulkers once there are 2 combined and one of each kind; before wave 7 at most one of each specialist; before wave 8 at most two distinct specialist types. `est = max(1, round(totalBudget / 1.55))`.
- [x] **[data]** Caps (L3483-3506): spitter 1 through wave 4 then `clamp(floor(est × 0.34), 1, 4)`; skulker 1 at wave 3, 2 through wave 6, then 3; relay and bulwark 1 before wave 7 then 2; seeder 1 before wave 8 then 2; scout 10, brute 8.
- [x] **[data]** Elites: count `wave >= 5 ? 1 + floor((wave − 5) / 2) : 0`, given to shuffled enemies with a random mod from the type's `eliteMods` (L3580-3601).
- [x] First-contact tracking (`seenEnemyTypes`) is per run: it resets only at run start, and a type counts as sighted the first wave it spawns (L3786, L3830-3836).

### Wave end and refit
- [x] When no enemies remain (and running, not already in refit) a timer runs; after more than 1.15 s the refit opens. Any living enemy resets the timer (L5501-5510). **[data]** `TUNING.waves.clearDelay`
- [x] `openIntermission` (L3150-3163): pause the sim, play `fieldRefit`, generate offers, clear held keys, show the refit overlay, exit pointer lock. Music keeps playing. `P`, `Esc` and `Enter` do nothing here. — **v2 (2026-12-08, menu pass): changed on purpose.** `Enter`/`Space` confirm under the cursor here too, and `Esc` clears a primed module.
- [x] Offers (L3112-3123, L1572-1595): one per lane, a uniformly random available module of that lane with a rolled variant.
- [x] **[data]** Variant roll weights: `lateBias = min(0.12, max(0, wave − 3) × 0.02)` using the wave just cleared; overclocked `0.24 + lateBias`, damped `max(0.08, 0.24 − lateBias)`, tuned 0.52 (L1557-1570).
- [x] **[data]** Shotgun offer: if the player has no shotgun, with chance 0 (next wave 1), 0.12 (wave 2), 0.16 (wave 3), 0.2 (wave 4+) one random offer is replaced by the shotgun armament (L1532-1543).
- [x] Taking the armament adds the shotgun and ends the refit at once with status `Shotgun rigged. Tap 2 or Tab to bring it live.`; no module that wave (L3172-3181).
- [x] Priming a module: first click on its card or button selects it (`moduleSelect` sound); clicking the card again (not the button) clears it; clicking another card moves the selection (L3182-3192).
- [x] With a module primed, clicking any slot seats it there, replacing the occupant, and ends the refit (`moduleSelect` sound) with status `<New> seated in <Lane>. <power label>.` or `<Old> stripped. <New> seated in <Lane>. <power label>.` (L3194-3211).
- [x] `Skip Refit` ends the refit with status `Refit skipped. Wave N is already moving.` where N is the wave about to start (L3213-3218).
- [x] `finishIntermission` (L3138-3148): clear refit state, unpause, hide overlay, start the next wave, then set the refit status (it replaces the wave status), request pointer lock.

## 11. Pathing, crowding and traffic

- [x] Flow field: BFS step count from the player's cell over floor cells, 4-connected; unreachable cells are `Infinity`; if the player's cell is not floor the field is all `Infinity` (L3303-3339). Also rebuilt at wave start and when a secret opens.
- [x] `getFlowDirection(x, y)`: unit vector toward the centre of the 4-neighbour with the lowest value below the current cell's; zero vector if none (L4533-4569).
- [x] Crowd steering (L4578-4611): for each other living enemy within `sizeA + sizeB + 0.95` (0.38 while phasing), weight `((R − d) / R) × (ahead ? 1.28 : 0.82) × (phasing ? 0.28 : 1)`; result is the normalised repulsion and `strength = min(1.45, Σweight)`. — **v2 (2026-12-08, traffic pass): changed on purpose.** An enemy gives way only to those with right of way over it (lower flow value; lower id on a tie), and the repulsion is scaled by `min(1, Σweight)` instead of always being unit length. v1's pairs held each other on the jambs of a one-wide door.
- [x] Final move direction when a behaviour wants to move (L5335-5361): `base + crowd × avoid × crowdScale + flank × flankStrength × flankScale − base × jamBackoff`, normalised. `avoid` 0.72 melee / 0.52 ranged; `flank = perpendicular(base) × routeBias`; `flankStrength = min(0.42 | 0.28, 0.08 + crowd.strength × (0.26 | 0.14))`; `jamBackoff = min(0.22, blockedTime × 0.8)` for melee types blocked over 0.12 s and not phasing; while phasing `crowdScale 0.18`, `flankScale 0.58`.
- [x] Speed applied = `speed × slow × stateMultiplier × supportSpeedScale × behaviourSpeedScale`; `stateMultiplier`: windup 0.58 melee / 0.08 ranged; recover 0.9 melee / 0.84 ranged; otherwise 1 (L5363-5375).
- [x] `slow = slowFactor` (default 0.85 when unset) while `slowUntil > time`, else 1 (L5308-5309).
- [x] Blocked timer: wanted to move (`> 0.12`) but moved `< 0.012` this tick → `blockedTime = min(0.5, +dt)`; otherwise `max(0, −1.6 dt)` (L5377-5381). See oddity 9 before choosing the sim step. — **v2 (2026-12-08, traffic pass): changed on purpose.** Stuck is now moving under 30% of the step asked for, or (melee chaser, shield advancer, flanker only) walking without net progress: under 35% of each 0.3 cells of path. This also retires oddity 9.
- [x] Traffic pressure = another living enemy within `sizeA + sizeB + 0.34` (L4617-4627).
- [x] Blocked over 0.12 s with pressure → phase for 0.72 s (`phaseUntil = max(…, time + 0.72)`) (L5383-5386).
- [x] Release (L5388-5396, L4644-4706): blocked over 0.24 s (0.16 s when ≤ 3 enemies), reroute cooldown 0, pressure → teleport to the best nearby floor-cell centre within 6 rings (7 when ≤ 3 enemies), scored `progress × 3.4 − travel × 0.9 − crowdPenalty × 1.6` (accept at ring end if `progress > 0.2` or `score > 0.35`; final fallback needs `score > 0.45`); then phase 0.85 s, reroute cooldown ≥ 0.5, randomly flip `routeBias` and `strafeDir`, `blockedTime = 0.04`.
- [x] Force advance (L5398-5405, L4708-4728): with ≤ 3 enemies, blocked over 0.34 s and pressure → teleport to the nearest open point 1.35 cells along the flow direction (8 rings); phase 0.7 s; `blockedTime = 0.02`; reroute cooldown ≥ 0.38.
- [x] Reroute flip: blocked over 0.22 s with cooldown 0 → flip `routeBias` and `strafeDir`, cooldown 0.46, `blockedTime = 0.08` (L5407-5412).
- [x] Separation after all enemies moved (L4907-4932): each pair closer than `(sizeA + sizeB) × k` is pushed apart by `overlap × strength` each; `k / strength` = 0.84 / 0.45 normally, 0.5 / 0.24 if either is jammed (blocked > 0.18), 0.14 / 0.12 if either is phasing; both are unstuck afterwards. — **v2 (2026-12-08, traffic pass): changed on purpose.** Each push goes through `moveWithCollision`, so it stops at walls; nothing is snapped to a cell centre.

## 12. Enemy core

- [x] **[data]** Archetypes (L361-526): scout, brute, spitter, skulker, relay, bulwark, seeder with all listed fields.
- [x] `createEnemy(type, x, y, wave)` (L3603-3679), `ws = max(0, wave − 1)`:
  - [x] `size = base.size × rand(0.92, 1.08)` (also the collision radius).
  - [x] `health = maxHealth = base.health × (1 + 0.16 ws) × rand(0.92, 1.18)`.
  - [x] `speed = base.speed × (wave <= 3 && !ranged ? 1.12 : 1) × (1 + 0.02 ws) × rand(0.95, 1.05)`.
  - [x] `damage = base.damage × (1 + 0.11 ws)`. Hazard damage does not scale.
  - [x] `reward = round(base.reward × (1 + 0.08 wave))`; `points = base.points`.
  - [x] Starts `attackState = "ready"`, `attackTimer = rand(0.12, 0.42)` (delay before the first attack), random `strafeDir` and `routeBias` (±1), `facingAngle = rand(−π, π)`, `markedIntensity = player.eliteMarkIntensity` at spawn.
  - [x] Defaults when the archetype omits them: `projectileTelegraph = attackWindup`, `lungeWindup = attackWindup`, `lungeRecovery = attackRecovery`, `facingRate = 6`, `hazardTickInterval = 0.4`, `hazardCastRange = attackRange`, scales 1. **[data]** `TUNING.enemies.*`
- [x] **[data]** Elite mods (L528-556): Frenzied windup `×0.72`, recovery `×0.78`, speed `×1.06`; Armored maxHealth `×1.2` (health refilled), size `×1.12`; Burstfire 2 shots per volley, projectile speed `×0.92`, recovery `×1.25` (spitter only).
- [x] Becoming elite: `reward = round(reward × 1.28)`, `points += 1`, stores label and accent colour (L3566-3578).
- [x] Per tick for every enemy, in this order (L5294-5413): `attackTimer −= dt`; `flash` decays 1/s; `bob += 2.2 dt`; reroute cooldown decays; resolve attack if `windup`/`burst_pause` timer ≤ 0; `recover` timer ≤ 0 → `ready`, kind `standard`, timer 0; run behaviour; `shielded` from behaviour; `braceStrength` eases toward 0/1 at `clamp(7 dt, 0, 1)`; facing turns toward the behaviour's desired facing at `facingRate` rad/s; steer and move; blocked/traffic logic. — **v2: fixed on purpose.** A corpse no longer runs one more tick, so a kill cancels a blow that would have landed the next tick.
- [x] Attack state machine: `ready` → `windup` (timer = telegraph) → resolve → `recover` (timer = recovery) → `ready`. Burstfire inserts `burst_pause` (0.16 × telegraphScale × supportTelegraphScale) between shots.
- [x] Telegraph duration = base × `player.telegraphScale` × `supportTelegraphScale`; base = `lungeWindup` for lunges, `projectileTelegraph` for seeds and ranged, else `attackWindup` (L4738-4748).
- [x] Recovery duration = (`lungeRecovery` for lunges else `attackRecovery`) × `supportRecoveryScale` (L4750-4756).
- [x] `startEnemyAttack` records `aimAngle` (angle to player at windup start), the target point (player position at windup start unless given) and the burst count (L4934-4942). Attacks do not re-aim during windup.
- [x] Standard melee resolve: damage the player only if there is clear path and `dist <= attackRange + 0.12` at the moment the windup ends (L4985-4989).

## 13. Enemy behaviours

Each returns a wanted move vector, desired facing, speed scale and shield flag. `d` = distance to player; `clear` = `hasClearPath(enemy, player)`; `dir` = unit vector to player; `flow` = flow direction. **v2 (2026-12-08, traffic pass):** the melee chaser, shield advancer and flanker walk straight at the player only when `clearWalk` holds: `clear` plus the body fitting (`canOccupyPoint` every 0.1 cells) along the line up to `attackRange × 0.86` short of the player. Attack conditions still use `clear`. v1 chased along the zero-width sight line and a lone enemy could oscillate at a doorway corner forever.

- [x] **melee_chaser** (scout, brute; L4992-5015): move toward the player while `d > 0.9 × attackRange` (straight if `clear`, else `flow`). Attack when ready, `clear`, `d <= attackRange + 0.14`, timer ≤ 0. Faces the player.
- [x] **ranged_strafer** (spitter; L5017-5051): preferred range = `attackRange` (5.6). If not `clear` or `d > preferred + 0.7` → follow `flow` (or `dir`); if `d < preferred − 0.9` → back away; otherwise strafe at 0.62 perpendicular (`strafeDir`) while ready or recovering. Fire when ready, `clear`, `d <= preferred + 0.65`, timer ≤ 0. After a volley `strafeDir` randomly flips.
- [x] **flanker_lunge** (skulker; L5053-5092): lunge when ready, `clear`, `1.06 × attackRange < d <= lungeRange (2.35)`, timer ≤ 0. Otherwise if `d > 0.86 × attackRange`: approach with a sideways bias `flankWeight = clamp((lungeRange + 1.15 − d) / lungeRange, 0.2, 0.72)` when `clear` and within `lungeRange + 1.15`, else 0.22; follow `flow` when not `clear`. When closer: back off (`−0.36 dir + 0.52 flank`).
- [x] Lunge resolve (L4953-4968): dash along the stored `aimAngle` by `min(lungeDistance 0.9, max(0.2, d − 0.55 × attackRange))` in 0.12 steps, stopping at walls; then damage if `clear` and within `attackRange + 0.16`; recover for `lungeRecovery`; `routeBias` randomly flips. Uses `lungeWindup` 0.42 as telegraph.
- [x] **support_link** (relay; L5094-5144): if `d < 1.45` → flee straight away. Else with a nearest living non-relay ally: face it; approach when farther than 1.35, back off at 0.58 when closer than 0.8, otherwise orbit at 0.52. With no ally and `d > 2.3` → approach the player at 0.44. Melee attack when ready, `clear`, `d <= attackRange + 0.08`. Does not use the flow field.
- [x] **shield_advancer** (bulwark; L5146-5171): `shielded` while ready and `d > 0.94 × attackRange`; moves at `braceMoveScale` 0.74 while shielded. Attack when ready, `clear`, `d <= attackRange + 0.18`, timer ≤ 0; otherwise advance while `d > 0.9 × attackRange` (straight if `clear`, else `flow`). Turns at 2.6 rad/s.
- [x] **hazard_thrower** (seeder; L5173-5210): preferred = `hazardCastRange` 4.8. Seed when ready, `clear`, hazards below the cap, `d <= preferred + 0.45`, timer ≤ 0, targeting the player's current position. Otherwise: not `clear` or `d > preferred + 0.75` → `flow`; `d < preferred − 1.05` → back away; else strafe at 0.58 while ready or recovering. Deals no contact damage.

## 14. Projectiles, hazards, relay links

- [x] Ranged resolve (L4970-4983): spawn a projectile from the enemy along the stored `aimAngle` at `projectileSpeed` (3.95), radius 0.08, damage = enemy damage, life 3.4, colour = elite accent or enemy colour.
- [x] Projectile tick (L5435-5458): move; entering a wall destroys it (burst of 4); within `0.2 + 0.08` of the player → damage the player (source = the projectile), destroy, burst of 4.
- [x] **[data]** Hazard cap: 2 before wave 9, then 3 (L4775-4777).
- [x] Seed resolve (L4945-4951, L4813-4835): if under the cap, place a pod at the nearest floor-cell centre to the stored target (search radius check `0.32 × hazardRadius`, up to 4 rings, else a random floor cell): radius 0.56, life 3.6, damage 4, tick 0.38, slow 0.68, `tickTimer = 0`; burst of 8. Then recover; `strafeDir` randomly flips.
- [x] Hazard tick (L5421-5433): life and tick timer count down; while the player is inside and the tick timer ≤ 0 → 4 damage (through damage reduction, source = the hazard), timer = 0.38, burst of 4 at the player. Removed at life ≤ 0.
- [x] Relay links, rebuilt every tick (L4847-4886): each living relay links its `relayMaxLinks` (2) nearest living non-relay enemies within `relayRadius` (2.9). Each link multiplies the target's speed by 1.12 and its telegraph and recovery by 0.88; links from several relays stack. Links to dead ends are dropped after the enemy update.

## 15. Foundry and saves

- [x] **[data]** Upgrades (L558-601): Vitality Calibration `+6` max health per level, costs 10, 18; Grip Tuning fireRate `× 0.96^level`, costs 12, 20; Aggression / Survival / Utility Licence, cost 18 each, unlocking 3 modules each.
- [x] Purchase (L3094-3110): needs a next level and enough marks; plays `moduleSelect`; deduct; level `+1`; save; recompute stats; redraw; hint `<Label> stamped. New <lane> modules can surface later.` (licence) or `<Label> complete. The frame holds tighter.`
- [x] Storage keys **[data]**: `roguecaster-best`, `roguecaster-deepest-wave`, `roguecaster-banked-points`, `roguecaster-upgrades` (L79-84). v2 keeps them so progress carries over.
- [x] Load (L873-887, L903-905): numbers default to 0; upgrades JSON parsed defensively (bad JSON → empty) and each level clamped to `[0, costs.length]`.
- [x] Save points: marks + upgrades after every kill and every purchase (L2411-2414); deepest wave at wave start; best score at run end only. — **v2: fixed on purpose.** Best score is saved at run end, restart and return to menu.
- [x] The Foundry is reachable from the start menu only.

## 16. Overlay modes and menus

All copy **[data]** `copy.OVERLAY_MODES`, verified against v1 by the test.

- [x] `start`: eyebrow `Endless Descent`, title `Roguecaster`, body `Each descent casts fresh ground. Hold the killbox. Strip marks. Outlast the breach.`, hint `Start a descent or route through the Foundry, Archive, or Controls.`; buttons `Start Run`, `Foundry`, `Archive`, `Controls`, `Quit` (L2771-2785). — **v3:** a `Music: On / Off` button before `Quit`. On a save that has bought nothing and holds the marks for its first licence, the hint points at the Foundry and the cursor starts on it.
- [x] `foundry`: `Foundry` / `The Foundry` / `Recovered marks temper the frame. Calibrations harden it. Licenses widen what the Relay can surface.` / `Return to the main menu to route elsewhere.`; button `Back To Menu` (L2787-2802).
- [x] `wiki`: `Archive` / `Field Archive` / `A stripped archive of cast-sites, hostile chassis, and frame systems.` / `Read the file, then route back through the main menu.`; `Back To Menu` (L2804-2819).
- [x] `controls`: `Controls` / `Frame Handling` / `Keep the frame moving, keep the lane clear, and fire with intent.` / `Bindings for movement, combat, swap logic, and menu control.`; `Back To Menu` (L2821-2835).
- [x] `pause`: `Run Paused` / `Systems On Hold` / `The cast is still hot. Step back in when ready.` / `Resume, restart, or return to the Foundry.`; stats Wave, Score, Health (rounded up); buttons `Resume`, `Restart Run`, `Main Menu` (L2837-2854). — **v3:** `Archive` and `Music: On / Off` after `Resume`; stats gain the wave's directive and the seal when there is one.
- [x] `intermission`: eyebrow `Field Refit`; title `Field Refit` or `Socket The Module` (module primed); body and hint each have three variants (primed / armament on offer / default); button `Skip Refit` (L2856-2882).
- [x] `gameover`: `Descent Lost` / `Frame Collapse` / `This descent is lost. Your marks remain.` / `Cast fresh ground or return to the Foundry.`; stats Wave, Score, Kills; buttons `Start New Run`, `Main Menu` (L2884-2899). — **v3:** shown after the death sequence; a Marks stat; the hint lists what the run met for the first time; a `Foundry` button comes first on a save being pointed there.
- [x] Layout flags: pause and game over are compact and hide the content panel; Foundry, Archive, Controls and refit are wide (L2761-2769).
- [x] Actions (L3281-3301): `start-run`/`restart-run` → begin run; `open-foundry`/`open-wiki`/`open-controls`; `back-menu` → start; `resume-run`; `main-menu` → return to main menu; `quit`; `skip-buff`.
- [x] Quit (L3272-3279): hint `Attempting to close the chamber...`, try `window.close()`, after 250 ms hint `The browser refused the shutdown. Close the tab or window to leave the chamber.`
- [x] Controls panel **[data]** `copy.CONTROLS` (html 148-185): Move `WASD`; Aim `Mouse or Q / E`; Fire `Mouse 1 or tap Space`; Melee `F or Mouse 2`; Swap Weapon `Tab, 1 / 2, or Wheel`; Pause `Esc`; note `Click the frame to lock view control. Press Esc to release it and open the pause hold.` — **v3:** Move `WASD or Arrows`; Aim `Mouse, Q / E, or Left / Right`; Fire `Mouse 1 or Space; hold for the rifle`; Melee `V or Mouse 2`; a Grenades entry and a Menus entry; a second set of bindings for touch.
- [x] Foundry panel **[data]** `copy.FOUNDRY`: headings `Foundry` / `Permanent Upgrades`, `Banked Points` + value; per upgrade: label, description, `Lv N / M`, button `Buy <cost>` (disabled when unaffordable) or `Maxed` (L2507-2533). — **v3:** these five are the Calibrations shelf, one of six (Calibrations, Directives, Licenses, Armaments, Kit, Seals), and the screen keeps one size on all of them. A row bought at any level has an On / Off switch; a maxed row shows the switch alone in place of `Maxed`.
- [x] Refit panel **[data]** `copy.REFIT` (L2654-2755): heading `Live Refit`, stage title `Prime A Module` / `Select A Socket`, `Slots N / 3`; note `Prime one module. Click again to clear it.` (+ ` Armaments rig live.`) or `<Name> selected. Pick a socket.`; three slot cards (`<Lane> Slot`; empty: `Open socket` + `Built for <lane> modules.` or `Seat the selected module here.`; occupied: name, power label, drawback or `Seat <Name>. <power label>`); slots are clickable only while a module is primed and show a preview of the primed module's power in that slot. — **v2 (2026-12-08, menu pass): changed on purpose.** Rebuilt as one decision at a time. Kept: title, v1's instruction line (the overlay body), `<Lane> Slot`, `Open socket`, power labels, sockets clickable only while a module is primed. Dropped: `Live Refit` heading, stage title, `Slots N / 3`, the note bar, `Built for <lane> modules.` / `Seat the selected module here.`, the refit eyebrow and hint. Primed, each socket shows the power label the module would get there and a seated module is struck through.
- [x] Offer cards: module → tag `<Lane> Module`, `Selected` mark, name, `N% bias`, summary, drawback, description, button `Prime Module` / `Select Socket`; armament → tag `Armament`, weapon label, `Rare surface`, summary, drawback, description, button `Acquire Armament`. Cards are tinted by lane colour (armament: `#f05aa6`). — **v2 (2026-12-08, menu pass): changed on purpose.** The whole card is the control (no inner button; oddity 12 is gone). Shown: lane tag, module label, `<Variant> // N% bias`, summary, drawback. Dropped: `Selected` mark, description line, buttons.

## 17. HUD

**[data]** `copy.HUD`.

- [x] Top row: `Wave` N; `Hostiles` = living enemy count; `Score`; `Best` = `max(bestScore, score)` live (L5525-5528).
- [x] Health bar: text `ceil(health) / maxHealth`, fill = `health / maxHealth` (L5530-5532).
- [x] Regen bar: fill = `clamp((time − lastDamageAt) / regenDelay, 0, 1)`; text `Disabled` when `regenRate <= 0`, `Regenerating` when past the delay, else remaining seconds to 1 decimal + `s` (initial markup `Stable`) (L5534-5542).
- [x] Status line: one sentence, replaced by each new status (initial `Cast fresh ground. Hold the killbox.`). — **v2 (2026-12-08, HUD pass): changed on purpose.** It is no longer a standing line in the health plate. Each status shows as one line under the banner's place for 2.2 s + 0.045 s per character (at most 6.5 s) of game time, then fades. There is no initial status.
- [x] `Powerups` panel: three slot chips in lane order (`<Lane>` + `Open`, or `<Lane>` + `<Module label> // N%` outlined in the module colour); then live field tools sorted by soonest expiry (`<Label>` + remaining seconds to 1 decimal); `No field tools.` when none (L5544-5575).
- [x] Weapon rack: shown only once the shotgun is owned; Rifle then Shotgun, each `Live` or `Stowed` (L1450-1470).
- [x] Wave banner: centred, 2.1 s (L3867-3871, L5512-5517).

## 18. Status and banner strings (verbatim)

**[data]** `copy.STATUS`, `copy.BANNERS`.

- [x] `<Weapon> ready.` (L1483)
- [x] `Hidden seam opened.` / `Hidden cache breached.` (L2961)
- [x] `<Weapon> rigged. Tap 2 or Tab to bring it live.` (L3180)
- [x] `<Module> seated in <Lane>. <power label>.` / `<Old> stripped. <Module> seated in <Lane>. <power label>.` (L3206-3210)
- [x] `Refit skipped. Wave N is already moving.` (L3217)
- [x] `Foundry quiet. Cast fresh ground when ready.` (L3267)
- [x] `Ground is hot. N hostiles are live. Threat B.` (L3858)
- [x] `Wave N is live. Threat B.` + ` Cast-space widened to WxH.` (L3862)
- [x] ` Elite pressure from A, B, C.` and ` First sighting: <Type>. <summary>` suffixes (L3845-3855) — **v2 (2026-12-08, HUD pass): changed on purpose.** First sighting lists type labels: ` First sighting: <Type>, <Type>.`
- [x] `Back in the site. Wave N remains live.` (L3912)
- [x] `<Tool> applied.` / `<Tool> discharged.` / `<Tool> is live.` (L3931, L3946, L3963)
- [x] `Shotgun rig forced live.` and banner `Boomstick override` (L155-156)
- [x] Banners `Wave N • New hostile sighted` / `Wave N • Elite pressure` / `Wave N • Hold the line` (L3838-3844)

## 19. Audio

- [x] **[data]** `AUDIO_LIBRARY` (L117-138): 12 sounds with volume, pool size and per-sound cooldown; 4 music tracks with volume.
- [x] `playSfx(id, { volumeScale, playbackRate })` (L1166-1191): silent until audio is unlocked; dropped if the sound's cooldown has not elapsed; volume `clamp(def.volume × volumeScale, 0, 1)`; when all voices of a sound are busy one is stolen round-robin and restarted.
- [x] Triggers:
  - [x] `rifleShot`, `shotgunShot` on fire; `meleeSwing` on melee; `swapWeapon` on swap.
  - [x] `enemyHit`: shot that hit and killed nothing; melee or aux damage the target survived.
  - [x] `enemyKill` on every kill; `playerHurt` on every damage instance.
  - [x] `footstep` per section 3; `pickupCollect` on pickup and on the cheat.
  - [x] `fieldRefit` when the refit opens.
  - [x] `moduleSelect`: Foundry purchase, priming a module, seating a module, taking an armament (full volume); overlay buttons (0.55).
  - [x] `uiHover` per section 2.
- [x] Music start: the first interaction plays `main` (menu included). Starting a run never restarts a playing track and resumes a paused one. With nothing loaded, the first run of a session plays `main` and later runs pick a random alternate; in practice something is always loaded (L1136-1148, L1300-1322).
- [x] When a track ends, a random alternate (`hs`, `sd`, `yrttc`) other than the current one starts; `main` is not in that pool (L1125-1133, L1193-1199).
- [x] **[data]** Fades (`MUSIC_FADES`), eased `1 − (1 − t)²`: new track fades in over 0.45 s from 0; switching fades the old one out over 0.2 s first; pause fades out over 0.22 s then pauses the element; resume plays and fades to the track volume over 0.38 s (L1217-1298).
- [x] Music pauses on manual pause, pointer-lock pause and run end; it keeps playing during refit. Returning to the menu resumes it.

## 20. Visual feedback cues (v2 needs an equivalent for each)

Camera and screen
- [x] View bob `sin(8t) × 2.5 px`, time-based; plus shake `(random − 0.5) × screenShake × 28 px` (vertical); plus `recoilKick` px (L6358-6361). — **v2 equivalent, retuned:** bob follows the stride and stops at rest; shake also moves the view sideways.
- [x] `screenShake` sources and caps: rifle `+0.028` (cap 0.2), shotgun `+0.04` (0.28), melee `+0.038` (0.24), damage `+scaled × 0.008` (0.3); decays 1.2/s (L5519). — **v2 equivalent, retuned:** shake decays 0.9/s; the strike adds 0.02 on the swing and 0.03 on contact; kills and sinking walls add their own. Rifle, shotgun and damage values are v1's.
- [x] `recoilKick` decays 72/s; `recoilTilt` eases to 0 at `clamp(10 dt, 0, 1)` (L5497-5498).
- [x] Damage flash: full-screen `rgba(255, 98, 98, hitFlash × 0.12)`, `hitFlash = 0.28` on damage, decays 1.8/s (L6377-6380, L5520).
- [x] Damage indicators: up to 8, life 0.68, strength `sin(progress × π) × 1.08`; red edge glows on the top/bottom/left/right according to the hit direction relative to facing (front = top) (L3966-3979, L6288-6354).
- [x] Depth cue: walls darken with distance, `shade = clamp(1 − d / 28, 0.12, 1)`; one wall axis is drawn darker (0.72 vs 0.95) (L5674-5676).

Weapon
- [x] Idle sway `sin(7t) × 8 px` (L6014).
- [x] Recoil offset `muzzleFlash × 48 + recoilKick × (1.22 shotgun | 0.42 rifle)` px; tilt by `recoilTilt` (L6013, L6030).
- [x] Swap: weapon drops `swapTimer / swapTime × 56 px` and rises back (L6020-6025).
- [x] Melee swing over 0.2 s: `arc = sin(progress × π)`; weapon moves `+54 px` x, `−26 px` y, rotates `0.48 × arc`; a bright arc slash is drawn (L6015-6019, L6082-6101). — **v2 (2026-12-08, blade pass), rebuilt on request:** a hook punch with a knife in a reverse grip (`js/render/rigs/blade.js`). The left hand is a balled fist with the blade out of its little-finger end; the arm is one rigid piece turning about a pivot at the body, so the fist comes round a flat curve from the left, across the front and off to the right, the forearm trailing level behind it to an elbow, the upper arm running from there back to the body and out through the bottom of the frame (so no loose end of the arm is ever in view), and the blade pointing away from the player, edge leading. Nothing turns in the hand and the point never leads. 0.29 s in all, about `MELEE_SWING_DURATION` of it in frame, already moving when it appears because the hit is instant. The edge glows and leaves a thin level streak, the gun rolls aside, the view rolls with the hook. A hit draws a cut across the target from the player's left to right and throws sparks to the right. (Earlier v2 attempts, all rejected: a punching forearm, a swing with the blade standing out of the top of the fist, a forward-grip stab, a tip-first sideways stab.)
- [x] Muzzle flash: `muzzleFlash` 0.12 rifle / 0.18 shotgun, decays 4.5/s; warm white for rifle, pink for shotgun (L6065-6080). — **v2 equivalent, retuned:** the flash runs its full 0.12 s / 0.18 s with flare geometry and a light.
- [x] Rifle and shotgun have distinct silhouettes; shotgun carries the armament accent `#f05aa6` (L6031-6063).

Shots and hits
- [x] Shot traces: from the muzzle to the impact, life 0.12 (shotgun 0.1, melee 0.08), widths per section 4, at most 24; impact dot coloured by what was hit (enemy colour, elite accent, brace blue, wall `#ffb563`, secret gold) (L2464-2485, L6103-6144). — **v2 equivalent, retuned:** tracers live 0.75 of the sim life and travel head-first; the strike shows flash and sparks, not a line. — **v2 (2026-12-08, pellet pass): shotgun pellets changed on purpose.** v1 drew each pellet as a screen line from the bottom of the view to the horizon, a wide fan. In 3D the same fan sits just above the muzzle and was hidden by the flare and sparks, and a blast that hit drew all eight lines to the target's centre. Now each pellet's trace carries its `angle`; a pellet that hit is drawn where its own line meets the target; each line is a spike that holds its width on screen (3 mrad per unit of trace width), lasts 2.2 times the trace life and ends in a glow that stays 0.45 s; pellets scatter in height with range; the muzzle flare falls off as `k^2.5`; a blast throws fewer sparks (wall 1, hit 2 per pellet, muzzle 6).
- [x] Hit confirm on the crosshair: 0.12 s white on hit, 0.2 s `#ffb563` on kill; decays at 1.8× (L2481-2484, L5496, L6162-6178).
- [x] Crosshair: four ticks that spread by `muzzleFlash × 18 + recoilKick × 0.26` px (L6146-6160).
- [x] Damage numbers: at most 24; life 0.52; rise `rand(18, 26) px`; drift `rand(±0.08)`; value `max(1, round)`; fade `1 − 0.92 × progress`; kill numbers are `#ffb563` and larger; colours: rifle `#fff0cf`, shotgun `#ff8bc7`, melee `#ffd7a2`, elite accent on elites (L2487-2505, L5976-6009).
- [x] Bursts (`createBurst`, L4001-4014): N particles, speed `rand(0.4, 2.2)`, life `rand(0.12, 0.35)`, in the given colour. Counts: rifle wall 5, rifle hit 6, shotgun hit `6 + pellets`, shotgun miss 6, melee hit 8, melee whiff 4, aux 4, kill 12, secret 6/9, shock ampoule 10, hazard pod 8, hazard tick 4, projectile end 4, cheat 10. — **v2 equivalent, retuned:** burst sparks live 0.18-0.5 s under gravity and drag; counts and colours are v1's. — **v2 (blade pass):** no melee whiff burst.
- [x] Enemy hit flash: `flash` 0.14 rifle / 0.17 shotgun / 0.18 melee / 0.12 aux; while flashing the enemy glows harder and its visor goes white (L5847-5868).

Enemies
- [x] Each type is identifiable by colour (scout `#68f0ff`, brute `#ff8663`, spitter `#bca6ff`, skulker `#7ef7c5`, relay `#f5cf7e`, bulwark `#98d8ff`, seeder `#ff8fb6`) and size (`0.9 + size` tall in v1).
- [x] Telegraph: visible for the whole windup, progress `1 − attackTimer / telegraph` (1 during `burst_pause`); colour by kind: lunge `#8effc8`, seed `#ff9ec2`, elite accent, else white; lunges add a direction cue (L5815-5845).
- [x] Seeder target marker on the ground at the stored target point during the seed windup (L5906-5927).
- [x] Elite: accent outline and glow; with Threat Reader an extra mark above elites, strength `0.45 + 0.55 × markedIntensity` (L5853-5859, L5890-5903).
- [x] Relay: ring on the body; beams to each linked ally in the relay's colour (L5768-5788, L5870-5878).
- [x] Bulwark brace: shield plate fades in with `braceStrength` (L5880-5888).
- [x] Hazard pod: pulsing floor ring of the hazard radius, fading with remaining life (L5796-5813).
- [x] Projectile: glowing orb in the shooter's colour. Pickup: spinning, bobbing marker in the tool colour (L5928-5957).

Minimap (L6182-6286)
- [x] Top-right; shows the whole current stage (floor vs wall), no fog of war; cell size `clamp(170 / mapSize, 4, 6) px`.
- [x] Shows all pickups (tool colour), all hazards (ring at radius), all enemies (type colour; elites larger), the player and a facing line 1.3 cells long.
- [x] Enemy ring when elite, winding up, or marked by Threat Reader.

## 21. Archive

**[data]** `archive.*`.

- [x] Three accordion entries, only one open at a time: `World & Terms`, `Enemy Types`, `Frame Systems`, each with its note (L2616-2651).
- [x] World: the 4 lore cards (L342-359).
- [x] Enemies: one card per archetype in table order: portrait, label, `<Role> role • Windup X.XXs • Threat N` (ranged: `Telegraph`), summary, counter, `Elite tags: …` (L2543-2563). v2 replaces the SVG portrait (L284-340) with the live rig.
- [x] Frame Systems: `Armaments` (label, `Frame gun` / `Armament`, role, note); one section per lane `<Lane> Modules` with note `Relay bias can surface damped, tuned, or overclocked each refit.` and a card per module (label, `<Lane> module // Field-ready` or `// Requires <Licence>`, summary, drawback, description); `Field Tools` (label, `Field tool`, effect, note) (L2565-2614).

## 22. Cheat

- [x] **[data]** Typed letters a–z (no modifiers, no key-repeat) while a run is active and not game over append to a buffer trimmed to the longest sequence; on a match the buffer clears and the cheat applies. Works while paused and during refit (L1505-1530).
- [x] `boomstick`: grant the shotgun if missing, make it active, zero the swap timer and fire cooldown, `pickupCollect` sound, banner `Boomstick override`, status `Shotgun rig forced live.`, pink burst of 10 at 0.7 cells ahead (L144-165). — **v3:** unchanged, and ten more codes sit in V3's own table (`CHEATS` in `js/data/v3.js`): `lance`, `mortar`, `katana`, `payday`, `ironframe`, `grenades`, `purge`, `unlockall`, `tutorial`, `resetall`. On touch they are typed into the code line on the pause screen.

---

## Sim API the data hooks expect

Module hooks in `js/data/modules.js` and the cheat in `cheats.js` receive `sim` as their first argument. Every `RUN_BUFF_DEFS` hook takes it, including the 15 `apply` functions that do not need it, so the caller has one convention (v1's were `apply(stats, scale)` etc. reading globals).

| Member | Signature | Used by |
|---|---|---|
| `sim.state.time` | number, seconds of sim time | kitingProtocol, slipstreamBaffles, piercing, disruptor, shockWeave |
| `sim.state.player` | `{ x, y, angle, lastShotAt, fireCooldown }` | same modules, shockWeave fallback point, cheat |
| `sim.state.enemies` | array of enemy objects with `x, y, health, slowUntil, slowFactor` | reverbChamber, shockWeave |
| `sim.state.activeWeaponId`, `sim.state.weaponSwapTimer` | writable | cheat |
| `sim.applyAuxDamage(enemy, damage, color)` | v1 L4016 semantics, returns true on kill | reverbChamber |
| `sim.hasWeapon(id)` | boolean | cheat |
| `sim.acquireWeapon(id)` | boolean, max 2 weapons | cheat |
| `sim.emit(name, payload)` | fire-and-forget presentation event | cheat |

Hook call contract the sim must honour:
- `def.apply(sim, stats, scale, slotKey)` for each slot in lane order, every tick.
- `def.onHit?.(sim, enemy, damage, scale, slotKey, shotContext)` after damage is applied, before kill handling.
- `def.onDamage?.(sim, source, scaledDamage, scale, slotKey, entry)` after the player takes damage, before the death check.
- `def.onKill?.(sim, enemy, slotKey, scale)` and `def.onAcquire?.(sim, previous, slotKey, scale, offer)`: called by v1, defined by no module.

Pure helpers that take no `sim` (already tested): `RC.data.waves.*`, `RC.data.modules.{getRunBuffScale, getRunBuffOutputScale, getAvailableRunBuffIdsForLane, scaleShotDamage, getRunBuffDisplayName, getSlotPowerLabel, formatPercent, emptyRunBuffLoadout}`, `RC.data.powerups.{pickupTypeForRoll, POWERUP_STAT_EFFECTS}`, `RC.data.upgrades.PERMANENT_UPGRADES[id].apply(stats, level)`, `RC.data.enemies.ELITE_MODS[id].apply(enemy)`. Functions that drew from `Math.random` in v1 take the draw as an argument (`pickWeighted(entries, unitRoll)`, `pickupTypeForRoll(roll)`).

Load order: `core/namespace`, `core/rng`, `core/math`, then `data/constants`, `weapons`, `powerups`, `enemies`, `upgrades`, `modules`, `waves`, `archive`, `audio`, `cheats`, `copy`.

## Events emitted by data hooks

| Event | Payload | v1 call it replaces |
|---|---|---|
| `sfx` | `{ soundId }` (sim-side callers should add `options: { volumeScale, playbackRate }`) | `playSfx` |
| `banner` | `{ text }` | `showBanner` |
| `status` | `{ text }` | `updateStatus` |
| `burst` | `{ x, y, color, count }` | `createBurst` |

Only the cheat emits from data. The sim itself will need the same four plus `damageNumber { x, y, amount, options }` and `shotTrace { x, y, options }` for v1's `addDamageNumber` and `addShotTrace`. Presentation randomness (burst directions, number drift) must not draw from the sim's seeded generator.

## v1 oddities (listed; see the audit line for what v2 did with each)

**v2 (audit 2026-12-08):** kept 1, 4, 5, 7, 8, 11, 13-16, 18, 21-24, 26-28 (balance or harmless). Fixed on purpose 2, 10, 12, 25 (no design intent, no balance value), 9 in the traffic pass (the stuck test is now relative to the step asked for), and 17 in the menu pass (`Enter` acts on the menu cursor). Gone with the new picture and interface: 3, 6, 19, 20.

1. `deepestWave` is saved and loaded but never shown.
2. Best score is written only on death; leaving through Main Menu or Restart Run discards it.
3. The Foundry/Archive/Controls tab bar is always hidden (`setDirectoryMode` ignores its argument); its click handlers are dead.
4. `stopMusic()` is never called, so the "random alternate track on later runs" branch of `startRunMusic` cannot be reached; tracks only change when one ends.
5. `onKill` and `onAcquire` hooks are invoked but no module defines them; `apply` is passed a `slotKey` nothing reads.
6. Room `kind` is always `"room"` (`stamp.kind` is never set) and is unused.
7. Scavenger Protocol's text says the bonus mark comes from brutes and spitters; the code gives it for every type except scout.
8. `enemy.slowFactor` is never reset when a slow expires, and new slows take `min(old, new)`, so a later weak slow reuses the strongest factor ever applied.
9. The "blocked" test (`moved < 0.012` per frame) depends on frame rate. A braced bulwark moves about 0.0143 per frame at 60 Hz, so it reads as permanently blocked above roughly 70 Hz, and at 60 Hz whenever it is also slowed; brutes cross the line near 130 Hz. A v2 fixed step must be 60 Hz or rescale this threshold.
10. Shots and melee run in event handlers and dead enemies stay in the list until the next tick, so a melee in the same frame as a killing shot can kill the corpse again (double reward).
11. `ArrowUp` moves forward and `ArrowLeft`/`ArrowRight` turn, but `ArrowDown` does nothing. `P`, `Enter` and the arrow keys are not listed in Controls. — **v3:** `ArrowDown` walks back, and the arrow keys are listed.
12. In refit, a primed card's button reads `Select Socket` but clicking it does nothing.
13. The same module can be seated in several slots; nothing prevents it.
14. Melee is a flat 28: it ignores the damage stat, Execution/Sunder scaling and the bulwark brace. Reverb echo damage also ignores the brace.
15. After every refit the wave-start status (threat, elites, first sighting) is overwritten in the same call by the refit status, so only wave 1's is ever readable.
16. Seeder hazard damage (4) does not scale with wave; all other enemy damage does.
17. `Enter` starts a run from any menu screen, including Foundry and Archive.
18. The pause hint says "return to the Foundry" but the pause menu has no Foundry button.
19. Shot traces are projected to the screen once and do not follow the view while they fade.
20. View bob is driven by clock time, so the view bobs while standing still; shake is vertical only.
21. Execution and Sunder damage rules are hard-coded by id in `getShotDamage`; `execution.apply` is empty.
22. Stats are fully recomputed every tick, which is what makes the three time-dependent `apply` functions work.
23. Threat Reader promises to mark elites, but on the minimap it rings every enemy spawned while it is seated.
24. Barrier's text says 40% but total damage reduction is capped at 45%, so with Aegis Lattice it adds less.
25. The spawn sector sort uses `Math.random() − 0.5` as a tie-break inside a comparator (inconsistent ordering).
26. Relays ignore the flow field and walk straight at allies, relying on the unstick and traffic logic at walls.
27. Reaper Loop at Overclocked (scale 1.18) makes `regenRate` negative; harmless because regen only runs above 0.
28. Hidden rooms are only kept clear of each other, not of existing corridors, so an opened cache can touch normal floor on more than its gate.

## Dropped by plan decision (not parity gaps)

- Music echo/reverb graph (L1025-1105): only ran over `http://`; v2 plays music dry (REBUILD_PLAN 3.5).
- SVG enemy portraits (L284-340): replaced by live rigs in the Archive (M6).
- 960×540 fixed canvas, 320-column raycast, per-column sprite occlusion (L48-55, L5577-5728): replaced by the WebGL2 renderer; FOV stays 60° horizontal.
