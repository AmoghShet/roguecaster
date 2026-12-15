# Roguecaster: depth plan

Status: approved by the owner on 2026-12-15 ("I like all of these. Build it in a separate branch") and built on branch `depth` the same day, steps 1 to 5 of section 9. Section 12 says what was built, where it differs from sections 1 to 11, and what the measurements say. No number is final; each is a place to start measuring from (V3_PLAN.md 5.6).

## 1. The problem, and the one idea

**In the owner's words:** "around wave 7 onwards, it starts getting a little stale ... there's no reason to switch ... any other modules after you pick up your 3."

**What the measurements say** (`balance/measure/`, WORKING_NOTES 2026-12-15; a scripted player, not a person):

- From wave 7 every wave is the same mix of hostiles. Only the count and the numbers grow until the Arrestor at 12.
- No module is worth more in one wave than in another. Seating none all run changes nothing, and 300 runs on a full save ended on 173 different socket sets with the same result.
- The fight does not move. New floor is 18 to 25% of the map and gets 1 to 5% of the fighting. The newest district is the safest ground and nothing takes the player there.

**The idea.** From wave 7 each wave is a different kind of problem, and the player is told which one is coming. The three sockets are how they answer it, the ground is where they answer it, and both are chosen in the calm before the wave. A module that was right for the last wave is wrong for the next one, which is the reason to swap.

More modules, hostiles and districts all follow from that. Added without it they are more of the same wave.

## 2. What does not change

- Waves 1 to 6 for a new save: the same hostiles in the same order, the same numbers. The start is right as it is.
- Three sockets. Every module keeps a gain and a price. Another lane still halves both.
- The curve. Nothing here lowers threat. A player who ignores all of it should do no better than today.
- Districts open at 5, 10 and 15 in every run. Waves land near the frame.
- The first game's tables and the suites that compare against them. All of this is V3's, beside them, and none of it exists with `sim.v3.classic` on.
- New equipment is gated by depth and by Foundry licence, never met in a first run.

## 3. Formations and the forecast

**A formation is a wave led by one kind of hostile.** From wave 7 the Relay casts each wave in one formation. The lead takes about 45% of the wave's threat (its cap is lifted for that wave); the rest is drawn as today.

| Formation | Led by | What it asks | From |
|---|---|---|---|
| Breach | Rams, Scouts | Get off the line; do not fight in a passage | 7 |
| Siege | Bulwarks, Brutes, a Relay | Flank, or bring something that kills heavy plate | 7 |
| Gunline | Spitters, a Seeder; Sighters from 11 | Close the distance or fight from cover | 7 |
| Hunt | Skulkers; Shades from 14 | Guard your back; pick ground with one way in | 7 |
| Swarm | Mites, Skulkers | Bring spread or a funnel | 9 |
| Mixed | Nobody (today's mix) | The rest between two peaks | 7 |

- **A new hostile always arrives in its own formation, on a fixed wave.** Wave 7 is always a Breach, wave 9 always a Swarm, wave 11 a Gunline, wave 14 a Hunt. The order can be learned, as waves 2 to 6 can.
- **Between those, the formation is drawn** from the ones met so far, never the same twice running. From wave 15 a wave may have two leads, as directives may stack from 15.
- **The forecast.** The refit names the wave ahead: one line, "Next: Gunline", with the lead's portrait. That is what makes the card on the table a decision. A directive, where one is owed, still has its own screen first.
- **Why tell them.** A surprise the player cannot answer is noise. A known wave they must prepare for is a decision (research 01: a choice counts when the situation changes the right answer and the player can read it). What stays unknown is where and when it lands.

## 4. New hostiles

Each is one problem no other chassis poses. Each gets a sketch of how it moves before any rig is built, a first-time note in plain words, an Archive file, and a typed code to cast one in at wave 1.

### 4.1 Ram (wave 7)

- **Does:** walks slowly. With a straight clear line to the frame it plants for 0.9 s, the line is painted on the floor, and then it charges down that line at about 7.5 cells a second until it meets the frame or a wall. Its direction is fixed when it plants.
- **Asks:** step off the line. In open floor that is one step. In a passage one cell wide there is nowhere to step.
- **Gives back:** a Ram that hits a wall is stunned for 1.8 s, and hostiles in its path are knocked down. Bait it through its own wave.
- **Stops it:** hurt for a quarter of its health while planted (the Arrestor's rule), dazed, or out of its line.
- **Start from:** health 105, walk 1.35, strike 20 (33 at wave 7), threat 2.8, two a wave (three in a Breach).
- **Why:** corridors are the safest place in the game (the scripted player moves into them as waves rise). This is the hostile that makes open ground the right answer.

### 4.2 Mites (wave 9)

- **Does:** cast in as a clutch of six small, fast bodies (eight from wave 12, ten from 17) that spread out and bite.
- **Asks:** more bodies than single shots. A rifle kills one every 0.38 s; six arrive in about two seconds.
- **Answers:** the shotgun, the mortar, a grenade, a passage that lines them up for the lance or Piercing Chamber, Reverb Chamber's echo.
- **Rules that keep it honest:** a Mite's health does not rise with the wave (there are more of them instead), so one rifle shot always kills one. A clutch pays the marks of one Brute and counts as two kills toward a grenade.
- **Start from:** health 12, speed 2.7, bite 4 (scaled by wave), clutch threat 2.2, two clutches a wave at most.
- **Why:** a second weapon is worth nothing to the scripted player today. This is the wave where the weapon in hand decides it.

### 4.3 Sighter (wave 11)

- **Does:** keeps 7 to 12 cells off with a line of sight. It paints a beam on the frame for 1.4 s, fixes its aim a quarter second before firing, then hits along that line at once, at any range.
- **Asks:** leave its sightline or step across it at the right moment. A Spitter's shot can be dodged after it is fired; this cannot.
- **Stops it:** breaking the line for 0.3 s, a quarter of its health, a daze.
- **Start from:** health 46, speed 1.5, shot 14 (about a third of the frame's health at wave 11), 3.5 s between shots, threat 2.4, two a wave.
- **Why:** it is the Ram's opposite. A Ram punishes the passage; a Sighter punishes the open floor. Between them, where to stand depends on the wave.

### 4.4 Shade (wave 14)

- **Does:** moves faster than the frame while it is outside the frame's view, and at a crawl while watched. It strikes on contact after a 0.45 s wind-up.
- **Asks:** where you look. Every other hostile is a question of where you stand or what you shoot.
- **Reading it:** always on the map, always on the edge marks, and it makes a rising sound while it moves unseen.
- **Start from:** health 64, speed 3.2 unseen and 0.5 watched (neither rises with the wave), strike 15, threat 2.3, two a wave.
- **Risk, and the owner's call:** it is close in spirit to the Shunt, which was dropped. It differs in that it walks, can be seen coming on the map and the edge marks, and stops when looked at. On a phone, turning is slow, and the scripted player that turns at keyboard speed already takes more damage from outside the view. If it reads as unfair it should be cut, not softened.

### 4.5 Mast (wave 16, optional)

- **Does:** stands still on the newest ground, far from the frame, shown on the map. Every 8 s a Scout is cast in beside it until it is destroyed.
- **Asks:** go to it. It is the only thing in a plain wave that runs on a clock.
- **Why optional:** it is a stick. The pull into new ground should be a reward first (section 6). One formation in six at most, never every wave.

### 4.6 What arrives when

| Wave | Today | Proposed |
|---|---|---|
| 1 to 6 | Seven chassis, one a wave | The same |
| 7 | Directives (licensed) | Formations begin. **Ram**, in a Breach |
| 8 | First annex; katana may be offered | The same; formation drawn |
| 9 | Siegebound elites | **Mites**, in a Swarm |
| 10 | Slag Deep | The same; formation drawn |
| 11 | Nothing | **Sighter**, in a Gunline |
| 12 | Arrestor | The same |
| 13 | Nothing | Formation drawn |
| 14 | Nothing | **Shade**, in a Hunt |
| 15 | Synod Vault; directives may stack | The same; two leads may share a wave |
| 16 | Nothing | Mast (optional) |
| 17 | Splitfeed elites | The same |
| 20 | Mixed ground; annex every wave | The same |

This breaks an earlier rule of mine (no new thing on the wave of another) at waves 7 and 9. Directives are licensed and drawn by chance, and Siegebound is one elite in three, so I think the clash is small. The owner may prefer Ram at 7 and the rest two waves later each.

## 5. Modules

### 5.1 The rule

**Every module is right somewhere and wrong somewhere, and the forecast says which is coming.** The gain belongs to one situation. Where it can, the price bites in a different one. Both stay on the card in plain words, and another lane still halves both.

A price that is a flat stat cut is paid whether or not it matters. The measurements show two ways that goes wrong: a cut to move speed is free to a player who stands still, and a gain in regen buys nothing because health is won back inside a fight anyway.

### 5.2 The eighteen today

Most of them already answer a formation. They measure as equal only because every wave is the same wave.

| Formation | Already answers it | Already wrong for it |
|---|---|---|
| Breach | Kiting Protocol, Slipstream Baffles, Disruptor Rounds | Ablative Plates (slower), Glass Chamber |
| Siege | Sunder Array, Glass Chamber | Reaper Loop (few kills), Reverb Chamber |
| Gunline | Aegis Lattice, Threat Reader, Mag Clamp, Execution Circuit | Burst Chamber (double spread at range) |
| Hunt | Shock Weave, Threat Reader | Glass Chamber |
| Swarm | Reverb Chamber, Piercing Chamber, Burst Chamber, Reaper Loop | Sunder Array, Execution Circuit (little to gain) |

- **Retune by measurement, not by guess.** Once formations exist, each module is run alone through each formation. A module with no formation where it clearly helps has its gain raised until it has one. Its price is left alone.
- **Two reworks, because what they sell is not needed.** Regen between fights is worth nothing (a free full heal every wave changed no result).
  - Nanosplice: regen also runs at half rate while under fire. Right against Mites, pods and slag; wrong against one heavy hit.
  - Reservoir Mesh: hits for less than 8 no longer stop regen. Right in a Swarm; no use in a Siege.
- These are V3's numbers beside the first game's; classic keeps its own.

### 5.3 Nine more, three a lane

Each is built for a problem section 3 or 4 creates. Names are for the owner to rule on.

| Lane | Module | Gain | Price | Right in | Wrong in |
|---|---|---|---|---|---|
| Aggression | Choke Chamber | +40% damage within 3 cells | -25% damage past 6 cells | Swarm, Breach | Gunline |
| Aggression | Counter Circuit | +60% damage to a hostile winding up a shot, a throw or a charge | -15% damage to anything within 2 cells | Gunline, Breach (the planted Ram) | Swarm |
| Aggression | Fracture Rail | +60% damage to a dazed, staggered or stunned hostile | -12% damage otherwise | Siege (kill the Relay first), Breach (a Ram in a wall) | Any wave with nothing to daze |
| Survival | Deflector Mantle | -40% damage from shots and beams | +20% damage from strikes | Gunline | Breach, Swarm |
| Survival | Barb Mesh | A hostile that strikes the frame takes 12 damage | +15% damage from shots | Swarm (a Mite dies biting) | Gunline |
| Survival | Dorsal Sheath | -40% damage from outside the view | +20% damage from inside it | Hunt | Siege |
| Utility | Anchor Cradle | Slows, pods and slag slow half as much; a ring holds half as long; a charge does not throw the frame | -12% move speed | Slag Deep, Breach, an Arrestor | Gunline |
| Utility | Wake Lattice | Hostiles outside the view within 4 cells are slowed 35% | -15% damage past 5 cells | Hunt, Swarm | Gunline |
| Utility | Stride Protocol | +20% move speed on open floor | -10% move speed in passages | Quench Hall, Breach | The Foundry |

- **Where they come from:** a second licence for each lane in the Foundry, offered once the save has reached wave 7. Never in a first run.
- **Why nine and not thirty:** each one has to be a different answer. Thirty flat trades would be thirty versions of the same decision.

### 5.4 The reason to swap

- **The intercept.** A card cut for the wave ahead: a module from the save's pool that answers the forecast formation, marked as such, offered beside the three lane cards.
- **It is earned on the ground, not given** (section 6.2). A player who stays home still sees the forecast and still gets three cards by chance.
- **Seating it costs a module you liked.** That is the decision the owner asked for: what you are willing to give up for the next wave. Another lane takes it at half strength and half price, which now has a use: a half answer that costs you a weaker module instead of your best.

## 6. Ground

### 6.1 The muster

- **What:** from wave 5, about 8 seconds between leaving the refit and the wave being cast in. A thin countdown; one key or tap calls the wave early.
- **Why:** the forecast is read at the refit, and the wave lands near the frame three seconds later. Without time to walk, where to fight is not a choice. It is also why walking to Quench Hall costs so much today: in the scripted runs, 63% of runs that walked there during wave 5 ended in it, against 42% that stayed.
- **Cost:** up to 8 s a wave of nothing happening. It is the breath between peaks, and it can be skipped. If it reads as dead air it should shrink, not go.

### 6.2 The cache

- **What:** from wave 5, each wave the Relay marks one ring on the newest ground. It shows on the map through uncharted floor and as a beacon in the world. Kills made while standing in it open it: about a third of the wave's hostiles.
- **Pays:** the intercept at the next refit. In Quench Hall it comes overclocked. In Slag Deep it may be an armament. In the Synod Vault it may be a tempering.
- **Why a ring and kills, not a pickup:** the point is to move the fight, not to send the player on an errand. The Killbox directive already works this way, so it is one rule the player has met.
- **What it replaces:** the refit odds that follow whichever district a wave was "mostly fought in", and the 10% more threat for fighting on the same ground twice. Both are rules the player cannot see. One visible reward takes their place.
- **Risk and reward, stated plainly:** the risk is fighting where the Relay chose instead of where you like. The reward is the one card that fits the next wave. The research says people take a bet like this only when it pays about two to one, so the card must be worth clearly more than the walk.

### 6.3 What each district is for

The new hostiles key on how long and how wide the sightlines are. The four districts already differ in exactly that.

| District | Ground | Good against | Bad against |
|---|---|---|---|
| Foundry | Narrow halls, corners | Gunline (cover), Swarm (a funnel) | Breach (nowhere to step) |
| Quench Hall | Open floor, pillars | Breach, Siege (room to flank) | Gunline (long lines), Hunt (open on every side) |
| Slag Deep | Platforms and causeways in slag | Siege, Breach (slag slows them too) | Swarm on a causeway; anything while crossing |
| Synod Vault | Ring, spokes, one chamber | Hunt (the chamber has few ways in) | Gunline down a spoke |

The Archive file for each formation names the ground that suits it, in one line.

### 6.4 More districts

Two candidates, at the two ends the map does not have yet. Both are structure only: a generator and a look, no new rule.

- **Wire Row:** long parallel lanes with few cross-cuts. The longest sightlines in the game along a lane, none across. Lance and Sighter country; a Ram is lethal along a lane and harmless across one.
- **Pattern Loft:** a forest of single pillars. No long line anywhere. Shades and Mites thrive; shotgun and katana ground; a Sighter is useless.

Not before the cache is shown to move the fight. Today a new district would get the same 1 to 5% the existing ones get. Visuals for the owner before either is built.

## 7. Two loose ends the measuring found

- **The last hostile.** From wave 4 about a fifth of a wave is spent finding the last one or two. Proposed: when three or fewer are left they come straight at the frame, a quarter faster.
- **A lone Relay keeps its distance and never attacks.** With nothing to feed, it should close in like a Scout.

## 8. Predictions and tests

Each is run with `tools/measure.js` before the owner plays it. The scripted player needs three new habits first: step off a painted line, take the intercept, and go to the cache.

| # | Prediction | Pass mark |
|---|---|---|
| 1 | The start is untouched | Waves 1 to 4 identical for a new save; waves 5 and 6 differ only by the muster and the cache |
| 2 | Formations make modules differ | Run alone through each formation, at least twelve of the eighteen take 15% less damage than no module in their best formation and 10% more in their worst |
| 3 | Answering pays | From wave 7, a pilot that seats the intercept lasts at least one wave longer than one that ignores it |
| 4 | Ignoring it does not | A pilot that never swaps does no better than today's |
| 5 | Ground depends on the wave | In a Breach, holding the Foundry takes 1.5 times the damage of holding Quench Hall; in a Gunline the reverse by 1.3 times. Today Quench Hall is safer in every wave |
| 6 | The weapon in hand matters | In a Swarm, rifle alone takes 1.4 times the damage of rifle and shotgun. Today a second weapon is worth nothing |
| 7 | The cache moves the fight | Time on the newest ground rises from 1 to 5% to 30% or more for a pilot that goes for it, and that pilot lasts longer than one that does not; if not, the prize is too small |
| 8 | Each new hostile is its own problem | Taking it out of its formation changes the damage of a pilot that does not answer it by 10% or more. Today, taking out any chassis changes nothing |
| 9 | The curve holds | For a pilot that answers nothing, the share of runs ending in each wave from 7 is no lower than today's |

**What only people can answer:** whether a player can say, after ten runs, what each formation asks; whether swaps after wave 7 rise from today's (about one swap in three runs for the script); whether the Shade is fair on a phone; whether the muster feels like a breath or a wait.

## 9. Order of work

Each step can be played and measured without the next.

1. **Formations and the forecast, with today's eight chassis** (Siege, Gunline, Hunt, Mixed). No art. It tests the whole idea (prediction 2) for the least work, and if modules still do not differ across formations, the rest of this plan changes.
2. **Ram and Mites,** each after its sketch. Breach and Swarm with them.
3. **The muster and the cache.** The intercept. The two unseen ground rules go.
4. **Modules:** retunes from the measurements, the two reworks, the nine new ones, the second lane licences.
5. **Sighter, then Shade.** The Mast if wanted.
6. **A district,** after visuals.

After each: every suite, the interface audit, the measurements in section 8, and photographs at desk and phone size.

## 10. Decisions for the owner

1. **Formations from wave 7,** each new hostile arriving in its own on a fixed wave.
2. **The forecast** as one line on the refit screen, or on its own screen as a directive is.
3. **Each new hostile, on its own merits:** Ram (7), Mites (9), Sighter (11), Shade (14), Mast (16, optional).
4. **The module rule:** a gain in one situation, a price in another; existing modules retuned by measurement; Nanosplice and Reservoir Mesh reworked.
5. **The nine new modules** and their names, behind a second licence per lane.
6. **The cache** as the reward for new ground, in place of the refit odds and the 10% threat for fighting on the same ground twice.
7. **The muster:** 8 seconds from wave 5, skippable.
8. **New districts:** Wire Row and Pattern Loft, decided after visuals, built last.
9. **The two loose ends** in section 7.

## 11. Risks

- **Too much to read at once.** Wave 7 would bring a formation, a new hostile and perhaps a directive. Each needs its one-line note, and step 1 ships formations alone so they are learned first.
- **The refit screen.** A forecast line and a fourth card on a phone. It needs a sketch at phone size before it is built.
- **Bodies.** Two clutches of ten Mites on top of a full wave is about fifty hostiles. Unmeasured on a phone.
- **Answers that become defaults.** Dorsal Sheath may be good in every wave for a clumsy player (half to three quarters of early damage comes from outside the view). Prediction 2's "worst formation" mark is what catches this.
- **The script cannot judge feel.** It says what the rules reward. Whether a Ram is fun to sidestep is the owner's to judge, at wave 1, with a typed code.

## 12. As built (branch `depth`, 2026-12-15)

Built: sections 3, 4.1 to 4.4, 5.3, 5.4, 6.1 and 6.2. Each has its tests, its Archive file, its first-time note and its typed code. Twenty-four suites pass; the interface audit is clean at four sizes; a bot plays ten waves through the real page to the game-over screen.

### 12.1 Where it differs from the plan

- **The forecast** is the small line above the refit's title ("Next wave // Siege"), not a strip of its own.
- **A formation's fixed chassis joins only from its wave** (a Gunline before wave 11 holds no Sighter), and a drawn wave is never the formation the next wave is fixed to.
- **Breach** is led by Rams and Scouts; **Swarm** holds 12 Mites (16 from wave 12, 20 from 17) and Skulkers; the lead stops at the roster's limit of 36.
- **Barb Mesh** deals 15, not 12, so that a Mite does die biting.
- **The cache's ring is sometimes in an annex**, since an annex is new ground too.
- **The Synod Vault's likelier wager is gone** with the rest of the old ground rules; its cache opens tempering.
- **The scripted player's code for a Ram is `ramrod`**: `ram` sits inside `ironframe`.
- **Countermeasures licenses** (120 marks each) cannot be bought before a descent has reached wave 7.
- **Mites fly** (changed after play on a phone). The view cannot look down: within a cell of the frame it shows nothing lower than a shin, so a Mite that crawled was unseen exactly when it bit and had to be read off the map. It is a rotor-borne body a little under eye height; `tests/models.test.js` holds every chassis that strikes from close to the band the view shows at its reach.
- **The cache's card takes the place of its own lane's card**; a refit is always three cards. A fourth made every card narrower and taller, and on a 667 px phone the refit ran into Skip Refit.

### 12.2 Not built

- The retune of the first game's eighteen modules by measurement (5.2), beyond the two reworks.
- The Mast (4.5), the two districts (6.4, visuals first), and section 7 (the last hostiles closing in; the lone Relay).
- Look sketches for the four models; a sound for Mites; README and V3_PLAN.

### 12.3 What the measurements say

Scripted player, not a person; figures and arms in WORKING_NOTES (2026-12-15) and `balance/measure/depth/`.

| # | Prediction | Result |
|---|---|---|
| 1 | The start is untouched | Holds: with nothing seated, waves 1 to 6 are the old game to the count |
| 2 | Formations make modules differ | Failed its mark at step 1 (0 of 18): worth moves with the formation, but what speeds killing helps everywhere and what costs it hurts everywhere |
| 3 | Answering pays | Fails: going to the cache is worth +0.28 waves; the card it pays adds nothing |
| 4 | Ignoring it does not pay | Holds |
| 5 | Ground depends on the wave | Fails: the newest district is the better ground in a Breach and in a Gunline alike |
| 6 | The weapon in hand matters | Fails: a shotgun does not help the pilot in a Swarm |
| 7 | The cache moves the fight | Holds: 33 to 53% of the time on new ground, from 0 to 4% |
| 8 | Each new hostile is its own problem | Not run as designed; a Ram is 16% of wave 7 and 7% of its damage |
| 9 | The curve holds | Fails at wave 7, narrowly: the pilot's wave 7 is easier than it was |

The ground half of the idea measures as designed. The kit half does not yet: nothing seated moves how far the pilot gets, so a card cut for the wave ahead cannot either. Part of that is the pilot (it aims perfectly, reads a painted line at once and always faces the nearest hostile, so Mites, Rams and Shades are soft against it); part is the retune in 12.2, which is the next piece of work and needs the owner's hands as well as the script.
