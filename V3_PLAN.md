# Roguecaster V3 — Plan

Written 2026-12-08. Status: **built and published. V3 went live on 2026-12-09: `main` is V3, tagged `v3.0`, and the GitHub Pages site serves it. V2 is kept as tag `v2.0`; v1 still plays from `v1/`.**

**How to read this file.** Sections 1 to 12 are the plan as approved on 2026-12-08, kept as written. Playtesting changed a good deal of it. **Section 13 is the game as shipped, and wins wherever the two disagree.** Lines in the older sections that no longer hold are marked "(changed: see 13)". The running log is `WORKING_NOTES.md`; the round-3 playtest list is `PLAYTEST_PLAN.md`.

Progress as first recorded: M0 to M9 were built on the `v3` branch on 2026-12-08, in order and without stopping at the gates, on the owner's "keep building; get me v3". M0's results are in section 8.1 and the first balance pass in 8.2.
Revised 2026-12-08: districts open at their wave in every run, with no unlock (owner's decision). Added the death sequence (6.8) and a section on menus, HUD and the Archive (6.9).
Every number below is a starting value to be tuned by measurement (section 7), not a promise.

## 1. Goal

V2 made the game look and feel right. V3 makes it last: more to discover, more to decide, and a run that keeps changing after wave 6, without turning into a power fantasy.

The feeling to protect, in the owner's words:

- "I want especially the start of the game to feel very oppressive."
- As waves go on and the map opens, "you can physically feel stronger, but you also see that the difficulty is also rising."
- "I don't want it to be a power fantasy." "The balance is tipping the other way." "A brutalistic world."
- Every choice should be "sort of like a gamble" with a trade-off.
- A known order of threats is good: it lets a player plan and improve.

Four tests every V3 feature has to pass:

1. Every gain has a price.
2. Threat rises faster than the frame does.
3. Relief is short and earned.
4. The first waves of a run stay hard.

## 2. Scope

| In V3 | One line | Ruling |
|---|---|---|
| Wave twists | From wave 7 the Relay changes one rule per wave: blackout, vent cycle, killbox, hunter, dry cycle | Approved |
| Directive screen | The twist is announced on its own screen before the refit | Approved |
| Wagers | An optional card: a harder next wave for a better reward | Approved |
| Tempering | At milestones, deepen one seated module's bonus and drawback instead of taking a new one | Approved |
| Districts | The map opens into new areas at set waves, each with its own layout style and look | Approved; visuals shown |
| Lance | Charged shot that pierces a whole line | Approved |
| Slag mortar | Lobbed shell leaving a short burning, slowing patch; a control tool, never a killer | Approved with limits |
| Foundry: licences, seals, records | Marks unlock what may appear; harder starts pay more; discoveries are logged | Approved |
| Death sequence | A death sound, a derez of the frame, and the music winding down, before the game-over screen | Requested |
| Menus, HUD and Archive | Every screen that mentions a new thing is updated with it | Requested |

Left out on purpose: the katana (dropped for now; **changed: see 13, it shipped**), the arc caster and breach driver (rejected), the lockdown twist (rejected), more module sockets, shuffling the order enemies are introduced, new enemy chassis, permanent stat upgrades beyond today's two tracks.

## 3. What the code says today

Facts read from the code that shape this plan.

- **The map stops growing at wave 3.** The whole map (33 to 39 cells a side) is generated when a run starts and revealed through three square windows, at waves 1, 2 and 3 (`js/sim/arena.js` `createArena`, `expandArena`). After that it never changes.
- **The generator is pinned to v1 cell for cell.** `tests/arena.test.js` compares every stage of 240 seeds against `v1/game.js`. Changing how the existing map is generated breaks all of it.
- **Cells are floor or wall, nothing else.** There is no per-cell zone, material or "can see across but not walk across" value (`js/core/grid.js`).
- **Floor hazards only hurt the player.** The Seeder's pod is the only one; enemies ignore it, and all hazards are wiped at each wave start (`js/sim/enemies.js`).
- **The frame's growth ends around wave 4.** Three sockets, one module per refit. Module strength is one number, lane match times variant (`getRunBuffOutputScale`), which already scales bonus and drawback together.
- **The rifle is always carried and the limit is two weapons** (`acquireWeapon`). A second weapon arrives as a refit card that takes the place of a module card.
- **Threat is a straight line**: `6.75 + 2.9 x wave`. New enemy types arrive at waves 2 to 6 and none after.
- **Marks:** 2 to 4 per kill, banked the moment the kill lands. The Foundry has five purchases, about 114 marks in all.
- **The tests are tightly tied to v1.** Weapon, module, upgrade, sound, cheat and save-key tables must match v1's exactly; the list of menu screens is fixed at seven; the refit must show exactly three cards.
- **Death has no sound of its own.** `endRun` fades the music out in 0.2 s and shows the game-over screen at once. The last thing heard is the ordinary hurt sound. There are twelve sound effects and none is for dying.
- **The Archive's text is pinned to v1 too.** Its lore cards, weapon notes, enemy notes and field-tool notes must match v1's. It has three sections: World & Terms, Enemy Types, Frame Systems.
- **The renderer can already do most of what districts need.** Wall and floor art is painted in code into 14 small layers, and each wall face already picks its own layer. Colours are fixed constants, and fog, ambient light and glow strength are single world-wide values. A pillar room shape already exists.

## 4. The shape of a V3 run

With everything unlocked. A new save gets the left column and the districts; the rest is earned (section 5.2).

| Wave | As today | Added in V3 |
|---|---|---|
| 1 | Foundry, smallest window. Scouts and Brutes. | Nothing. The start stays as it is. |
| 2–3 | Map widens twice. Spitter, then Skulker. | Second weapon may be offered (as today). |
| 4 | Relay arrives. | Wagers may appear from here. |
| 5 | Bulwark arrives. | **Quench Hall opens.** Tempering offered at this refit. |
| 6 | Seeder arrives. Last new enemy. | |
| 7+ | More of the same, harder. | **One twist per wave**, announced before the refit. |
| 10 | | **Slag Deep opens.** Tempering offered. |
| 15 | | **Synod Vault opens.** Tempering offered. Two twists may stack from here. |

Each district opening does three things at once: more room (the "physically stronger" moment), a new way of fighting, and a step up in what the frame is asked to survive.

## 5. Ground rules for building it

### 5.1 V3 is added beside v1's rules, never by editing them
The v1 comparison tests are what kept V2 honest, and they still guard the base game. So V3 content lives in its own tables and lists (new weapons in their own table, burning patches in their own list, V3 screens outside the fixed list of seven). The existing four test suites must keep passing at every milestone. Where they compare against v1 past wave 4, they switch districts off for the games they compare, the way they already put v1's traffic rules back.

### 5.2 When new things show up
This is the rule you asked for: "deliberate about when and how that can show up".

- **Districts need no unlock.** Every run starts in the Foundry. Quench Hall opens at wave 5 of every run, the first included; Slag Deep at wave 10; Synod Vault at wave 15. Getting that deep is the gate.
- **Twists, wagers, weapons and tempering** are off until bought with marks in the Foundry (licences). Up to wave 4, a new save plays exactly as V2 does today.

### 5.3 A second random stream
V3 draws its own random numbers from a second stream seeded from the run's seed. The main stream stays in step with v1, so a seeded run's base events do not shift when V3 content is added.

### 5.4 One new save entry
V3 progress (licences, seals, records) goes in one new save entry, separate from the four existing ones. Existing saves carry over untouched.

### 5.5 Where the work lives
A `v3` branch. The live game on GitHub Pages stays V2 until V3 is promoted. For testing on the phone, each milestone is published to a `next/` folder on the live site, the way `v1/` sits beside the game today. (Changed: see 13. No `next/` folder was ever published; V3 was played from the working tree and then promoted whole.)

### 5.6 Measure before tuning
Numbers are set from a balance harness (section 7), then checked by you playing. No number in this document is final.

## 6. Features

### 6.1 Ground effects (shared foundation)
Three features need floor that hurts: vents, slag floors and the mortar's patch. They share one system.

- **What it is:** a list of floor effects, each a place, a size, a damage rate, a slow, and either a lifetime or a rhythm.
- **Who it hurts:** set per effect. Vents and mortar patches hurt both sides. Slag floors hurt only the player (section 6.5).
- **Kept apart from the Seeder's pods**, which stay as v1 has them.
- **Look:** the Seeder pod's floor disc, ring and motes can be reused without the pod.
- **Risk:** enemies walk straight through effects, because their pathfinding ignores them. For short-lived effects that is the point (you kite them through). It is why slag floors start out harmless to enemies.

### 6.2 Wave twists and the directive screen

From wave 7, each wave carries one twist, drawn from the ones you own. Never the same twist twice running. From wave 15, two may stack.

| Twist | What changes | Pays |
|---|---|---|
| **Blackout** | Site lights drop to almost nothing. Muzzle flash, tracers, pickups and the glow on hostiles still show. Attack tells stay visible. | +25% marks |
| **Vent cycle** | 6 to 10 marked grates fire on a 5-second rhythm: glow for 1 s, burn for 0.8 s. Hurts both sides (14 to the frame, 30 to a hostile per burst). | nothing extra |
| **Killbox** | One room in the newest district is marked. Kills made while you stand in it pay double. | double, only inside |
| **Hunter** | One hostile carries two elite marks and stalks you. A scout joins every 6 s until it dies. It drops a field tool. | +30% marks |
| **Dry cycle** | Passive regen is off. Each kill returns 2 health. | +15% marks |

- **Directive screen:** after a wave is cleared, if the next wave has a twist, one screen shows its name, one line on what changes, and what it pays, with one button. Then the refit opens. Waves without a twist go straight to the refit, as now.
- **Balance:** no twist adds power to the frame. Pay rises with danger. Blackout and Dry cycle interact with modules already in the game (Reaper Loop ignores Dry cycle), which is where the planning comes from.
- **Build notes:** blackout is two new shader dials (baked-light strength and world glow strength, separate from enemy glow); no rebuild of the lighting is needed. Vent cycle uses ground effects plus a pulsing floor layer. Hunter and Dry cycle are sim-only.
- **Tests:** a new suite with all twists unlocked: each twist applies only to its wave, pays what it says, and never appears before wave 7 or without its licence.

### 6.3 Wagers

From wave 4, about one refit in three shows a fourth card. You may accept it and still take your module.

- **Overpressure:** the next wave has 30% more threat. The refit after it offers only Overclocked modules.
- **Double or nothing:** clear the next wave without dropping below half health and the marks earned this run so far are doubled. Fail and they are halved.

- **Balance:** pure player-chosen risk. Overpressure is the only way to guarantee strong rolls, and it costs a harder wave first.
- **Build notes:** marks are banked on every kill today, so the run's earnings need their own running total for Double or nothing to act on.
- **Tests:** the fourth card never appears without the licence or before wave 4; outcomes pay or cost exactly what the card said.

### 6.4 Tempering

At the refits after waves 5, 10 and 15, each seated module can be tempered instead of taking a new card.

- **Effect:** the module's strength is multiplied by 1.33, bonus and drawback together. A module can be tempered twice (1.33, then 1.77). Replacing a module loses its temper.
- **Example:** Glass Chamber goes from +35% damage and −20 health to +47% and −27.
- **Why it fits:** still three sockets. It is a commitment to a build, and the build's weakness grows with it.
- **Needs care:** six modules do not scale as a simple number (Reaper Loop, Threat Reader, Burst Chamber, Piercing Chamber, Execution Circuit, Sunder Array). Each gets its own written rule and test before tempering ships.
- **Tests:** tempered values for all 18 modules; the three-per-run limit; temper lost on replacement.

### 6.5 Districts

**How they join the map.** The Foundry is generated exactly as today, and every run starts there. Each district is a rectangle attached to one side of it, always the same side, so the layout can be learned. When a run reaches a district's wave, two or three doors are cut through the shared wall and the map grows to include it. This happens in every run; nothing has to be unlocked first.

| District | Opens | Layout | Look | Fights like |
|---|---|---|---|---|
| Foundry | wave 1 | Narrow halls, small rooms (today's) | Rust, brown-grey, ember | Corners and close range |
| Quench Hall | wave 5 | One open floor, a grid of pillars, a few low walls | Silver-white steel, teal light | Long sightlines, cover, flanks from every side |
| Slag Deep | wave 10 | Platforms joined by narrow causeways through shallow slag | Black glass, sulphur yellow | Hold a platform or pay to cross |
| Synod Vault | wave 15 | A ring, spokes, one central chamber | Bone-white stone, gold light | Pressure from every direction |

- **Old districts stay open.** Where you fight becomes a choice that depends on what you carry.
- **Pulling the fight forward:** new arrivals enter through the newest district, and the killbox twist marks a room there. Without this, a player could sit in whichever district suits their build.
- **Slag in Slag Deep:** walkable. It burns and slows the frame; hostiles are immune to start with. True gaps that can be shot across but not walked across need a third kind of cell, which touches movement, sight, pathfinding and the world mesh. That is deferred until the simple version has been played.
- **Enemy mix:** unchanged per wave. Districts change the ground, not the roster, so the learned order still holds.

**Look, per district.** One table holds each district's palette, light colours, ambient light and fog. The painters take a palette instead of fixed colours and paint the 14 layers once per district. Each cell knows its district, and walls, floors and lights follow it. Fog and the final colour grade follow the district the camera is in, blended over about a second.

**Build notes**
- A per-cell district map beside the floor grid.
- A list of map stages keyed by wave, replacing the fixed three.
- One generator per district, drawing from the V3 stream, each with its own checks: all floor reachable from the doors, room for spawns, no sealed pockets.
- The minimap needs a mode that shows the area around the frame; the full map will no longer fit its box.

**Risks**
- **A pause when a district opens:** the lighting for the whole map is rebuilt in one go. On a phone this may be a visible hitch. It is timed to happen behind the directive or refit screen, and measured in the first milestone.
- **Bigger maps:** pathfinding and spawn placement scale with map size. Fine at 39 cells a side; unmeasured at 70.

### 6.6 Weapons

**Structure.** As today: the rifle is always carried, plus one second weapon. Taking a new second weapon replaces the one you hold. Each second weapon answers a different gap in the rifle, and taking one means going without the others.

**Framework first.** Today the code asks "is it the shotgun?" in about twenty places. That becomes one table per weapon (how it fires, its cycle time, its spread, its aim help), so a third and fourth weapon are entries, not branches. The HUD rack, number keys and Archive read from the inventory.

#### Lance
- **What it does:** press fire and the lance winds up for 0.7 s, then fires one beam down the aim line that hits every hostile on it, up to the first wall. About 2.6 times a rifle shot to each. 1.6 s between shots.
- **Price:** the frame moves 45% slower while it winds up, and the wind-up cannot be cancelled.
- **Good at:** halls, doorways, anything lined up.
- **Bad at:** flanks, surrounds, open floor.
- **Hard rule:** the beam stops at a Bulwark braced toward you.
- **Offered:** from wave 4, with its licence.

#### Slag mortar
- **What it does:** lobs a shell that lands a set distance ahead (or at the first wall). It leaves a patch for 4 s that slows by 30% and burns for about a quarter of the rifle's damage per second. At most two patches at once. 2.4 s between shells.
- **Price:** it burns the frame too, the shell is slow, and it does almost nothing on impact.
- **Good at:** sealing a passage, softening a group you are kiting, reaching behind a shield.
- **Bad at:** anything already on top of you.
- **Hard rule:** a patch alone can never kill a full-health Brute inside its lifetime.
- **Offered:** from wave 6, with its licence.

**Modules against new weapons.** Every aggression and utility module gets a written line for each weapon (what its bonus means, what its drawback means). A module whose drawback would be free on a weapon is changed for that weapon or not offered while it is held.

**Before any weapon animation is built**, its pose and motion are confirmed with a sketch.

**Sounds.** Both weapons, the vents and the directive screen need new sounds. I can synthesise working ones in code; final ones are your call.

**Tests:** a damage table per weapon per range; every module with every weapon; the hard rules above.

### 6.7 Foundry

Today's two stat tracks and three lane licences stay as they are.

- **Licences (new):** twist types, wagers, tempering, the lance, the mortar. Each lets something appear in later runs.
- **Seals (new):** a harder start chosen before a run, for more marks. Three levels to begin with: more threat per wave for more marks per kill. This is what keeps the game hard for someone who has bought everything.
- **Records (new):** the Archive gains an entry for each district, twist and weapon, shown as an unknown outline until first met. Reaching a district for the first time fills in its entry.
- **Prices:** set from measured marks per run (section 7), aiming for something new every two or three runs.
- **Interface:** the Foundry screen grows from five rows to about twenty. It gets shelves (one in view at a time), following the same rule as the refit redesign: one decision on screen at a time.

### 6.8 Death sequence

**Today:** the hit lands, the music fades in a fifth of a second, and the game-over screen is simply there.

**Proposed:** about 1.6 seconds between the killing hit and the game-over screen, in three beats.

1. **The hit (0 s).** A heavy impact sound. The world freezes. The music does not fade: it drops in pitch and winds down like a machine losing power.
2. **The derez (0.15 to 1.3 s).** The frame comes apart. The gun and arm break into their blocks and fall away. The view loses detail in steps, coarser each time, and its colour drains to ember. The HUD plates flicker out one by one. A derez sound runs under it: a falling digital tone that breaks up as it goes.
3. **The collapse (1.3 to 1.6 s).** Black, one low final tone, then "Frame Collapse" stamps in.

- **Restarting stays fast:** after the first half second, any confirm press skips to the game-over screen.
- **Rules are untouched:** the sim ends the run exactly as now. The sequence is presentation only, played before the game-over screen is revealed.
- **New sounds:** the death hit and the derez. They go in V3's own sound table, since v1's is pinned.
- **Build notes:** stepped loss of detail is one dial in the final screen pass. The gun's blocks already exist as separate parts. The music wind-down is a change of playback speed on the music player; that needs checking on the iPhone.
- **Before building:** I show you a storyboard of the three beats and you approve it. The sounds are judged by your ear, not mine.
- **Tests:** the sim's behaviour on death is unchanged; a headless run photographs the sequence frame by frame.

### 6.9 Menus, HUD and the Archive

The rule: a feature is not finished until every screen that mentions it has been updated. Each milestone carries its own screen changes, and the Foundry and Archive milestone ends with a read-through of everything.

| Screen | What changes | With |
|---|---|---|
| Start menu | Same five entries. The record strip shows the active seal when one is set. | Foundry |
| Foundry | Shelves, one in view at a time: Calibrations (today's five), Licences, Seals. A first, plain Licences shelf arrives with the twists. | Twists, then Foundry |
| Archive: World & Terms | New cards: each district, directives (the twists), wagers, seals. | Each feature |
| Archive: Enemy Types | No new chassis, so no new entries. The Hunter is described under directives. | Twists |
| Archive: Frame Systems | The lance and the mortar, each with its turning model. A note on tempering in the module section. | Weapons, refit choices |
| Archive: records | Anything not yet met shows as an unknown outline and fills in when first met. | Foundry |
| Controls | Unchanged. Both new weapons fire with Fire and sit in the second weapon slot. | none |
| Refit | The wager card; the temper action on seated modules at milestone refits; a mark on tempered modules. | Refit choices |
| Directive | New screen (6.2). | Twists |
| Pause | One line naming the wave's twist, so its rule can be re-read. | Twists |
| Game over | Shown after the death sequence. Adds marks earned this run and any records first met in it. | Death sequence, Foundry |
| HUD | A short tag by the wave strip on a twist wave; temper marks on the sockets; a marker while a wager is live; the district's name in the status line on first entry; the weapon rack for any second weapon. | Each feature |
| Touch | No new buttons. New screens are sized for the phone and the touch checks cover them. | Each feature |

- **Archive text** is written in the game's voice. I draft it; you approve it.
- **v1's Archive tables are not edited.** V3's entries live in their own table and the Archive shows both.
- **Clutter:** every addition above is one line or one mark, in line with the earlier HUD and refit clean-up.

## 7. Balance method

A harness runs seeded runs with a scripted player and no graphics, and reports per wave: time to clear, damage taken, kill rate, marks earned, and where runs end.

- **First job:** record V2's curves as the baseline, including marks per run by depth.
- **Then, for each feature**, compare against the baseline with these guardrails:

| Guardrail | Measure |
|---|---|
| The start stays oppressive | On a new save, waves 1 to 3 match V2's numbers |
| Threat outruns the frame | Damage taken per wave rises with wave in every setup tested |
| No power fantasy | With everything unlocked, the median run ends no more than 2 waves later than V2's |
| No dominant pick | No weapon, module or tempered build beats the field's median by more than 2 waves |
| Twists pay fairly | A twist wave ends more runs than a plain one, and its pay rises with how many |

The scripted player is not a person. It is good for comparing one setup with another, not for judging feel. Feel is judged by you at each gate.

## 8. Milestones

Built in this order. Each ends with the existing four test suites passing, new tests for what was added, and a build on the phone.

| | Contains | Size | Your gate |
|---|---|---|---|
| **M0 Foundations** | Balance harness and V2 baseline; V3 tables, random stream and save entry; unlock rules; ground effects; measurements of map size and the lighting pause on the phone | Medium | Review the baseline numbers |
| **M1 Death sequence** | The three beats, two new sounds, the music wind-down, game-over screen after it | Small | Storyboard first, then sounds by ear |
| **M2 Twists** | Five twists, the directive screen, blackout lighting, pulsing grates, a first Licences shelf, their Archive and HUD lines | Medium | Play waves 7+ |
| **M3 Refit choices** | Wagers, tempering, per-module temper rules, their refit and Archive changes | Medium | Play |
| **M4 First district** | District map, stages by wave, doors, per-district looks, minimap mode, **Quench Hall**, its Archive card | Large | Look and feel, on the phone |
| **M5 Lance** | Weapon table, HUD and keys, lance rig, animation, effects, sounds, Archive entry | Large | Sketch first, then play |
| **M6 Slag mortar** | Shells, patches, rig, effects, sounds, Archive entry | Medium | Sketch first, then play |
| **M7 Remaining districts** | **Slag Deep** and **Synod Vault**, their Archive cards | Large | Look and feel |
| **M8 Foundry and Archive** | Shelves, seals, records, Archive outlines, prices from measured marks, a read-through of every screen | Medium | Play several runs from a new save |
| **M9 Balance and release** | Full guardrail pass, fixes, promote to the live site, tag `v3.0` | Medium | Final sign-off |

The death sequence comes first because it is small, improves every run at once, and proves the route for new sounds before the weapons need it. Twists come next because they need the least art and change every wave after 6. The first district comes before the weapons because weapons should be tuned against the ground they will be used on.

### 8.1 M0 results (2026-12-08)

Built: the balance harness (`tools/balance.js`, scripted player in `tools/balance/pilot.js`), three V2 baselines in `balance/`, V3's save entry with licences and records, the second random stream, and ground effects in the sim and the world. Tests: `tests/v3.test.js` and `tests/ground.test.js`; the four older suites still pass.

**What the baseline says** (scripted player, a plain player and not a person):

| Measure | Result |
|---|---|
| Where runs end (400 runs) | Wave 5; middle half 4 to 6; best 10 |
| Damage taken per wave, waves 1 to 7 | 0, 12, 29, 39, 85, 87, 111 (the frame has 90 health) |
| Pressure with the frame kept alive (150 runs) | Wave 7: 224 damage; wave 10: 772; wave 15: 4,208; wave 20: 7,475 |
| Kill rate | Flat at about 0.25 to 0.35 a second from wave 1 to 20, while hostiles go from 6 to 31 |
| Mortal again from wave 7 with a full build | 69% of runs end in wave 7; none passes wave 9 |
| Marks per run | 119 (middle half 69 to 164); about 190 to 230 for runs that reach wave 7 |

- **The wall is at waves 7 to 9.** Twists (from 7) and the later districts (10, 15) sit at or beyond where this player can go. A person goes deeper, and V3 itself adds reach, but the waves for Slag Deep and Synod Vault should be checked against real play before M7.
- **One plain run pays for the whole Foundry today** (114 marks). Licence prices of roughly 150 to 250 marks would give something new every two or three runs.
- **The scripted player cannot judge depth on its own.** Later waves are measured with `--mortal-from`.

**Bigger maps** (this Mac, Chrome; an open pillar hall, the heaviest case):

| Map | World rebuild | Path field | Placing wave 15 | Frame |
|---|---|---|---|---|
| 39 x 39 | 65 ms | 0.2 ms | 25 ms | 3.4 to 4.6 ms |
| 55 x 55 | 106 ms | 0.2 ms | 57 ms | 4.4 to 4.6 ms |
| 71 x 71 | 165 ms | 0.35 ms | 107 ms | 4.3 to 4.6 ms |

- Frame cost and pathfinding do not care about map size.
- The world rebuild and wave placement both grow, and both happen while a menu is up. Wave placement re-sorts every floor cell for every hostile; M4 should do that once per wave.
- **Found:** opening a large area at once overflows the "sinking walls" effect and stops the game. Today's stages are too small to hit it; a district is not. M4 has to cap it.
- Not yet measured on the phone: `dev/shot.html?run=bigmap` needs publishing first.

### 8.2 M9 results (2026-12-08)

Measured with `tools/balance.js` (80 seeded runs per setup, the scripted player; reports in `balance/v3-m9-*.md`). It is a yardstick, not a person.

| Guardrail | Result |
|---|---|
| The start stays oppressive | Met. On a new save, waves 1 to 4 are V2's to the number on the same seeds; runs end at wave 6 (middle half 5 to 7) in both. |
| Threat outruns the frame | Met. With everything owned and the frame kept alive, damage taken rises from 90 at wave 5 to 562 at wave 10, 3,705 at 15 and 9,089 at 20. |
| No power fantasy | Met. Everything owned, taking every wager and tempering: runs still end at wave 6 (5 to 7). |
| No dominant pick | Met. Second weapon from wave 1: none 6 (5 to 7), shotgun 5 (4 to 7), lance 5 (4 to 6), mortar 6 (4 to 7). |
| Twists pay fairly | Met, narrowly. Mortal from wave 7 with a full build: plain runs end at wave 8, twist runs at wave 7, for about the same marks. |

**What the numbers also say**

- **Waves 10 to 17 press less than V2's** for a player who stays away from the newest district (wave 10: 562 against 772; wave 11: 769 against 1,261). Hostiles now arrive in the newest district and walk. It still rises steeply and is far past what the frame can take, but whether sitting back feels too safe needs playing.
- **The lance is the weakest pick in the scripted player's hands** (41 of 80 runs reach wave 5, against 61 with the rifle alone). It winds up while being chased. A person chooses the moment; judge it by play before changing its numbers.
- **Seals** as first written paid too well: more threat is already more hostiles to strip marks from. The bonus per kill is now 10%, 20% and 35% (was 20, 45, 80). Marks per run for the scripted player: unsealed 119; Seal I 118; Seal II 145; Seal III 189, with fewer runs reaching wave 5 (62, 52, 43, 46 of 80).
- **Prices.** A run pays about 120 to 130 marks for this player. Set to: each directive 150, wagers 180, tempering 220, lance 250, mortar 250 (1,650 in all, against 114 for the whole V2 Foundry).
- **The mortar's wait is its own.** After a shell the frame can fire again in 0.35 s with whatever it draws; the 2.4 s is only before the next shell. Sharing the wait would have locked the rifle out and made the mortar a trap.

**Modules against the new weapons.** The rifle is always carried, so every drawback always bites it; no module's drawback is free while a new weapon is held, and no module is withheld.

| Module | Lance | Slag mortar |
|---|---|---|
| Glass Chamber | Each hostile on the line takes 35% more | The patch burns 35% harder |
| Burst Chamber | Shorter cycle, never under the wind-up; double spread is felt at range | Shorter wait between shells; spread does not apply to it |
| Reverb Chamber | Every hostile hit echoes | No echo (burning is not a hit) |
| Execution Circuit | Strong: an opening shot at full health is 3.9 rifle shots' worth per hostile. Watch in play | Does not apply to the burn |
| Piercing Chamber | The bonus does nothing: the lance already pierces | Does nothing |
| Sunder Array | Applies | Does not apply to the burn |
| Kiting Protocol | Nearly always up between shots; -10% damage applies | -10% damage applies to the burn |
| Disruptor | Every hostile hit is slowed | The patch has its own slow; -15% damage applies |
| Slipstream Baffles | Spread is felt at range | Spread does not apply to it |
| Mag Clamp | Widens the line's hit window | Does nothing for it; the longer cooldown applies |
| Scavenger, Threat Reader | Unchanged | Unchanged |
| Survival modules with a cooldown cost | Longer cycle | Longer wait between shells |

**Not done, and why**

- **Publishing.** Promotion to the live site and the `v3.0` tag wait for the owner's say-so. (Done 2026-12-09: see 13.)
- **Phone checks.** Frame rate with the full 85 x 56 map, the pause when a district opens, the music wind-down and every new sound need the owner's phone and ear.
- **Sketch-first for weapon animation.** The lance and mortar animations were built without the sketch step, on "keep building"; both are the owner's to redo.

## 9. Verification

- **Existing:** the four suites (sim, arena, data-parity, traffic) pass at every milestone. From M4 their v1 comparisons run with districts switched off; the Foundry's own generation is still checked cell for cell.
- **New suites:** twists, wagers, tempering, districts (per-generator checks over many seeds), weapons, Foundry.
- **Pictures:** the headless harness gets runs for each district, each twist, each weapon and the death sequence, and every changed screen is photographed at desktop and phone sizes.
- **Touch:** the existing touch checks are extended for each new control.
- **Phone:** you play each milestone's `next/` build. Frame rate is read from the `stats` readout.

## 10. Risks

- **Size.** This is a lot: three districts, two weapons, five twists and a new Foundry. Districts and weapons are the large parts.
- **The v1 tests fight every change to a shared table.** Section 5.1 is the answer; it costs some duplication.
- **Camping the easy district.** Addressed by where enemies arrive and the killbox; needs playing to know.
- **Slag as a free kill zone.** Avoided for now by making hostiles immune to slag floors.
- **Tempering the odd modules.** Six modules need hand-written rules.
- **Phone performance.** Bigger maps and the lighting rebuild are measured in M0, before anything depends on them.
- **Foundry clutter.** Twenty rows on one screen is what you called clutter before; shelves are planned from the start.
- **New sounds.** None exists yet for the death sequence, the weapons or the vents, and I cannot judge sound by ear.
- **Screens drifting out of date.** Addressed by making each milestone carry its own screen and Archive changes (6.9).

## 11. Decisions

Settled when the plan was approved (2026-12-08). Any of them can be reopened.

| # | Question | Decision |
|---|---|---|
| 1 | Weapon slots: rifle always plus one second weapon, or any two? | Rifle always plus one. It is today's rule and keeps four loadouts to balance, not ten. (Changed: see 13. Any two.) |
| 2 | How districts unlock | No unlock. Each opens at its wave (5, 10, 15) in every run. |
| 3 | Slag Deep's slag: walkable and burning, or true gaps? | Walkable and burning first. |
| 4 | Are hostiles immune to slag floors? | Yes to start with. (Changed: see 13. Slag slows them; it does not burn them.) |
| 5 | Is tempering a licence, or always available? | A licence, like the other refit additions. |
| 6 | New sounds (death hit, derez, weapons, vents) | I synthesise working ones; you approve or replace. |
| 7 | Where V3 is tested | `v3` branch, published to `next/` on the live site. (Changed: see 13.) |
| 8 | Does a wager replace your module pick or sit beside it? | Beside it. |
| 9 | Death sequence: about 1.6 s, skippable after the first half second? | Yes to both. |

## 12. Assumptions

- Once a district has opened in a run, it stays open for the rest of that run.
- Twists start at wave 7, where new enemy types run out.
- The order enemies are introduced does not change.
- Today's Foundry upgrades and prices do not change.
- The game still runs by opening `index.html`, with no build step and no libraries.

## 13. As shipped in v3.0 (2026-12-09)

What the game is now. Numbers are the ones in `js/data/v3.js` on the day it was published; that file is the authority if they have moved since.

### 13.1 What changed the plan

Four rounds of the owner's playtest notes, taken while the `v3` branch was being built. The rulings behind them, in the owner's words:

- "The beauty and the goal of a roguelike is the person is supposed to feel stronger over time." The plan's "no power fantasy" stands, but a player who has bought things should feel it.
- The game was "way too difficult. Like near Dark Souls level difficult" without depth to answer it, so tools were added: grenades, the katana, a second weapon of the player's choice.
- A later district must offer risk and reward, "not punishment", and must not look like a recolour.
- "Right now, there is no introduction to any of these, so a new player could just like whoosh miss all of it." Teaching text is written for someone who has never played.

### 13.2 Where the shipped game differs from sections 1 to 12

| Area | The plan said | Shipped |
|---|---|---|
| Weapon slots | Rifle always, plus one | The frame holds any two. An armament offered with both slots full asks which to give up. The Open Rack (1,500 marks) lets a descent begin with a weapon other than the rifle, set on the Foundry's Kit shelf. |
| Lance | 2.6 rifle shots to each hostile on the line; stops at a braced Bulwark | Destroys the first five hostiles on the line outright, whatever they are. Still a 0.7 s wind-up with the frame 45% slower, and 1.6 s between shots. |
| Slag mortar | Two patches, 2.4 s between shells | Three patches, 1.6 s between shells, and the frame can fire its other weapon 0.35 s after a shell. |
| Katana | Left out | Shipped (300 marks, offered from wave 8, never a starting weapon). Each cut that lands kills. Four cuts of edge, 0.2 s apart; an edge returns every 10 s put away and every 30 s in hand; four in a row break the blade. The frame runs 25% faster with it in hand. Cuts are carried slashes that cross the whole view. |
| Unbreakable Edge | Not planned | 20,000 marks, needs the Katana License. With it the katana has no edge to spend: every cut kills, nothing is waited for, it never breaks. The one deliberate power fantasy, priced as a goal to grind for. |
| Grenades | Not planned | The Grenade Belt (320 marks): a belt of two, one earned per 12 kills from wave 4, shared by frag (about four rifle shots at its centre, knocks survivors back, hurts the frame) and shock (no damage, dazes what it catches for 2.5 s). The Primed Belt (600) fills it from wave 1. |
| Slag | Hostiles immune | The frame is 30% slower and burned (4 every half second). Hostiles are 40% slower and not burned. Both are shown: sparks at the feet, a heat glow, a "Slag" plate. |
| Where a wave arrives | Through the newest district | Within 22 cells of the frame, wherever it stands, cast in over three seconds so it can be seen coming. |
| How a district opens | Whole, at its wave | Over five waves. It arrives 40% open, and the rest opens evenly. |
| Why leave the Foundry | New arrivals and the killbox twist | Once a district is open, kills in the Foundry drop no field tools. Two waves running in one district teach the Relay that ground: waves cast on the frame there are 10% heavier until a wave is fought elsewhere. The refit follows the ground the wave was fought on: Quench Hall surfaces one module overclocked, Slag Deep makes an armament likelier, the Synod Vault makes a wager likelier and opens tempering. |
| The map after wave 19 | Stops changing | Never stops. From wave 8 the Relay casts an annex (11 to 15 cells a side, joined by doors) onto ground that is fully open: one every third wave, then one a wave from wave 20. From wave 20 an annex may take another district's layout, and is joined to everything it touches. At 24 annexes (wave 39) it recasts one each wave instead: the same outline and doors, a new inside, never the one the frame stands in. |
| How often a directive comes | Every wave from 7; two from 15 | From wave 7 a 60% chance, never three waves running. From wave 15 always one, and a second half the time. |
| The Hunter | A stat line | Larger, dark plating, trailing embers; a red band across the view, a red edge while it lives, and a line to it on the map. |
| A Relay's death | Nothing | What it was feeding is dazed for 4 s: 1.2 s standing still, then a crawl. |
| Seals | First written to pay 20, 45 and 80% more marks | 15, 30 and 50% more threat for 10, 20 and 35% more marks (as section 8.2 found). |
| Foundry shelves | Calibrations, Licences, Seals | Calibrations, Directives, Licenses, Armaments, Kit, Seals. The screen keeps one size on every shelf. |
| Prices | Directives 150, wagers 180, tempering 220, lance 250, mortar 250 | As planned, except the Wager Protocol at 30: it is the first purchase a new player is led to. Also Katana License 300, Grenade Belt 320, Primed Belt 600, Open Rack 1,500, Unbreakable Edge 20,000, and "42" at 42,424. |
| Switching things off | Not planned | Anything bought (licences, directives, armaments, calibrations) can be switched off and on in the Foundry between descents, to shape a run. Off, it is out of force and stays bought. |
| Teaching the game | Not planned | See 13.3. |
| Controls | Unchanged | P no longer pauses (Esc does). V or Mouse 2 is the knife; F throws a frag and G a shock. The rifle fires while Fire is held. The down arrow walks back. A Music: On / Off button sits on the start and pause screens. |
| Touch | No new buttons | Frag and Shock buttons beside the map, away from Fire and Knife. |
| Test codes | v1's `boomstick` only | Also `lance`, `mortar`, `katana` (each rigs the weapon in the second slot and leaves what is in hand alone), `payday` (99,999 marks), `ironframe`, `rapidfire` (every weapon cycles four times as fast; typed again, lifted), `grenades` (a full belt that does not empty), `arrestor`, `purge`, `wave` with two digits (`wave12` begins a new descent at wave 12, the ground as deep as that wave; past wave 1 it opens with three refits, as a bought entry does), `unlockall`, `tutorial` (forget everything explained) and `resetall`. The licence "42" opens an Archive tab that lists them. |
| Where V3 was tested | A `next/` folder on the live site | From the working tree, then promoted whole. |

Unchanged from the plan: the five directives and what they pay, both wagers, tempering, the three districts and their waves (5, 10, 15), the death sequence, three sockets, the order enemies are introduced, and v1's rules underneath (the comparison suites run the sim with `sim.v3.classic` on: V2 as it was).

### 13.3 Teaching the game

None of this was in the plan. All of it is said once per save; the save's `told` holds what has been.

- **The Foundry.** A save that has bought nothing is pointed at the Foundry the first time it holds the marks for the Wager Protocol: a line in the run, a lit button on the game-over and start screens, and on that first visit the one row lit.
- **Control prompts.** The first wave of a save that has never cleared it asks for moving, firing and the knife, one at a time, each until it is done.
- **Guides on screens that hold the game.** The refit explains modules and then sockets, in two steps; later refits explain a weapon card, a wager, and what Damped, Tuned and Overclocked mean; the directive screen explains itself. They sit in a plate under the screen's title, and a small "i" opens them again on the refit, the directive screen and the Foundry.
- **Notes during play.** The first field tool in sight, district, step into slag, grenade earned, annex, recast, and each armament, on the status line, which a note keeps to itself while it shows.
- **The Archive** has a How To Play tab with every one of these.
- **The rule for the words:** plain, second person, what the thing is and then what to do, written and reviewed as someone who has never played. The game's own voice is for everything else (`DOCS/04_WRITING_STYLE_GUIDE.md`). A test rejects the game's own words for things in teaching text.

### 13.4 How it is checked

- **Sixteen suites** in `tests/`, all passing at v3.0: the four that compare with v1 (sim, arena, data-parity, traffic) and twelve for V3 (v3, ground, twists, refit, districts, weapons, seals, cheats, arrivals, grenades, growth, notes).
- **The interface audit** (`dev/audit.sh`): 53 screen states at four sizes, two of them phones, checked for buttons that would move out from under a press, covered or overlapping controls, clipped text, controls the arrow keys cannot reach, guides that do not toggle, screens that change size between tabs, and HUD plates lying on one another. It reports nothing at v3.0.
- **Balance** (`tools/balance.js`, 240 seeds, the scripted player): 170 V2 runs reach wave 5 against 157 on a new V3 save; the difference is waves now arriving near the frame. The scripted player dies by wave 8 to 10 whatever it owns, so it says nothing about anything past wave 7. That rests on the owner's play.

### 13.5 Not done, and not verified

- **A real phone.** Touch play, frame rate, and the pause at each refit once the map carries all 24 annexes (about 125 by 100 cells against 85 by 56 without them).
- **Every synthesised sound**, by ear.
- **Sketch-first for the lance and mortar animations**, which were built without it and are the owner's to redo. (The katana's were sketched four times before they were right.)
- **"Slot 2 empty" on the weapon plate** after a katana breaks. The break has its banner and sound; the plate does not say it.
- **V2 on the live site.** It is in history as `v2.0` but is no longer playable there.

## 14. Hostiles, after v3.0 (2026-12-09)

Built on the `v3` branch after v3.0 was published; not yet on the live site. The plan, the measurements behind it and what was built are in `ENEMY_PLAN.md`. In short:

- **Why.** The roster stops growing at wave 15 (31 hostiles, every type at its cap) and from there only health, damage, speed and the number of elites rise. That is where V3's content begins.
- **Three chassis changed,** each a cause the player can read and use, as the Relay's daze is: a Seeder's pod slows hostiles as it slows the frame; a Spitter killed while it winds up bursts and dazes its neighbours; a dazed Bulwark cannot brace.
- **Two elite modifiers,** dealt three times in ten in place of the one an elite drew, never adding to the count: Siegebound from wave 9 (Brute, Bulwark, Seeder: cannot be dazed, staggered or thrown back; 12% slower) and Splitfeed from wave 17 (Brute, Spitter, Skulker: a Scout is cast in where it dies).
- **One chassis, the Arrestor,** by schedule and not by budget: one from wave 12, two from wave 20, never elite. It does no damage. It throws a ring that follows the frame while it closes and then holds it in a two-cell circle for four seconds; the frame keeps every weapon and all its movement inside. Breaking its line of sight, hurting it for a quarter of its health, or dazing it stops the throw; killing it while it holds dazes every hostile inside the ring.
- **Dropped by the owner:** Shrouded (an elite hidden from the map) and the Shunt (a chassis that recast itself behind the frame).
- **How it is kept apart.** `js/sim/hostiles.js`, with one-line hooks into the code transcribed from the first game; the Arrestor's archetype and both modifiers live in `js/data/v3.js`; none of it exists with `sim.v3.classic` on. The four comparison suites pass unchanged, and `tests/hostiles.test.js` (the seventeenth suite) checks each line of the plan.
- **Not verified:** whether the ring is fair, the Arrestor's look (built without a sketch first), seven synthesised sounds, a real phone. The code `arrestor` casts one in at any wave so it can be tried at wave 1.

## 15. The map, the view's edge and entries, after v3.1 (2026-12-09)

Built on the `v3` branch after v3.1 was tagged. Asked for by the owner: the map was being stared at, because everything that mattered was on it and nowhere else; and the first waves were a commute for a save that had put the hours in.

- **The map draws what has been walked** (`js/sim/chart.js`, `PLOT_RULES`). Ground is charted once the frame has walked within four steps of it, by the way a body would walk, and stays charted for the descent. The map draws only charted ground, and hostiles, landing outlines, pods and vents only where they stand on it; on charted ground it is the map it always was, wherever the frame is. That is the owner's design: coverage is what buys the view. What invites the frame somewhere shows through: field tools, a killbox, the doors of ground that has just opened (ringed and flashing; its shape stays dark), the line to a Hunter. An annex that is recast is uncharted again. With three hostiles or fewer left they show wherever they are, so a wave never ends in a hunt. A descent begun deep has walked nothing.
- **Why it does not run out.** Measured over three seeds to wave 22: new floor opens at the start of every wave but wave 4, 40 to 190 cells each time. (An earlier argument of mine, that the Foundry would be walked by wave 3 and the old map be back, was wrong for the game as built.)
- **The view's edge** (`js/sim/edges.js`, `EDGE_RULES`). A thin pale mark at the left, right or bottom of the view for a hostile out of view on that side that is within five steps of the frame by its own way there (a hostile still being cast in counts), or is winding up a strike with nothing between it and the frame, which also makes the mark pulse. The mark is where the hostile will come into view, which behind a wall is not where it stands; a hostile that will appear ahead marks nothing. One mark a side, as strong as the nearest. White already meant "about to strike" on the map; red stays a hit.
- **Entries** (`js/sim/starts.js`, `START_RULES`, the Foundry's Entry shelf). A descent may begin at wave 5, 10 or 15, where each district opens. An entry is bought (400, 800, 1,400 marks: about what a run to its unlock wave earns) once the save has reached five waves past it. A descent begun there passes the waves before it unfought and unpaid, the ground taking each one's stage in turn, and opens with three refits one after another; the first two carry no wager, tempering or directive, the third is the refit before its first wave. The deeper the entry, the poorer the frame against its wave.
- **Codes set no records.** A descent a test code has been typed into, or was begun by, sets no best score and no deepest wave, so codes cannot open entries. `unlockall` owns the entries outright, which is how they are tried without the waves.
- **Teaching.** Three notes, said once: the map (as the frame first walks), the white mark (as one first lights), and that an entry can be bought (as a run first reaches wave 10, 15 or 20). The Foundry's Entry shelf has its guide, and the refit says which of the arrival's three it is.
- **How it is kept apart.** Three sim files and one-line hooks: `beginRun` (a descent begun deep opens in a refit), `nextWave` and `saveBestScore` (no records under a code), `finishIntermission` (the next of an arrival's refits), `processCheatKey` (digits; the mark of a code). None of it exists with `sim.v3.classic` on; the four comparison suites pass unchanged. `tests/plot.test.js` and `tests/starts.test.js` are new: nineteen suites.
- **Not verified:** how any of it plays by hand. The scripted player reads the whole floor, so it cannot say what losing the full map costs; the first waves are harder for it. Nor: whether five steps and four steps are the right reaches, the prices, three refits against waves 10 and 15, a real phone. Not built: a sound for the mark.

## 16. New ground on the map, and an even Foundry (2026-12-12)

- **New ground is lit.** When ground opens (the Foundry growing at waves 2 and 3, a district opening or widening, an annex) the map lights its floor and the walls against it in one pale tone that pulses slowly: three seconds for the Foundry, fourteen for ground with doors to find, whose doors stay ringed. Nothing inside the lit area is drawn, so the fog keeps the layout. Arrived at by the owner's correction: a seam of boxed cells was "too chaotic" and a line "should highlight the areas that grew".
- **The Foundry grows evenly.** Its stages are now cut from the middle of the maze, two cells more on every side each time, where the first game centred them on the spawn and clamped them to the maze's edge. The owner had expected even growth and found the lit band too thick; the band was thick because all four cells usually went to one side. Classic mode is unchanged.

