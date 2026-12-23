# Roguecaster: boss and difficulty plan

Status: proposed 2026-12-24. Nothing here is built and no game code has changed. The seven intro films stand as the owner left them ("All of these work for now"). Section 9 lists what needs the owner's word; everything else I would build as written.

## 1. What is asked, and what the game is today

**In the owner's words.**
- Bosses: "capstones ... milestones ... events that you work towards." "When the wave starts, you get like a mini cutscene, or even when you ... go to an optional boss, like you enter the room, you get a cutscene. They should feel epic. They should be hard, but the reward should also be good for it."
- Optional ones: "in hidden areas of the map ... we don't call out that explicitly, or they can even be randomized, but you can optionally go and seek them out to get better equipment or better stat upgrades."
- "Each boss encounter has to be unique, both from the other mobs ... as well as each other."
- Difficulty: "the power upgrade curve is a lot less steep compared to the difficulty curve." A module at the refit does not "give that noticeable of ... an improvement." "It's just very easy for me to be overwhelmed, and it just feels a little too relentless." Three ideas, none decided: buff the base frame "just a teeny tiny bit", make the upgrades "more worthwhile", "maybe ... dial the difficulty down a little bit."

**The roster (settled).**

| When | Boss | Kind | What it asks of the player |
|---|---|---|---|
| Wave 5 | The Riser | capstone, the easy one; opens Quench Hall | keep moving off your last spot |
| Wave 10 | The Black Heat | capstone; opens Slag Deep (the wave is my placing) | turn with it, keep fire on it |
| Wave 15 | The Assay | capstone; opens the Synod Vault | keep ahead of your own trail |
| Wave 20 | The Die | capstone | read cover that changes; get to its mould |
| Hidden | The Mill | optional | give ground and aim |
| Hidden | The Swarf | optional | corner it, step off its line |
| Hidden | The Salamander | optional (hidden, with its own lake, is my placing) | choose ground and routes |

**What the measurements say** (`balance/measure/depth/base.md` and its neighbours: 300 runs by the scripted player on a new save, 15 Dec. It is a script, not a person, and the rules have changed since: see 4.2).
- Runs end at wave 5 or 6. Mean last wave 5.4. Half of all runs are over before wave 7 and **no run reaches wave 10**. On a full save begun at wave 7 the mean is 7.4.
- **Three of the four capstones sit past where runs end.** That is the reason the difficulty work comes first (section 2).
- A module is worth nothing to the script: three sockets filled 5.22, no sockets 5.34. Single modules range from 0.34 of a wave worse to 0.19 better.
- Deaths are bursts inside one fight. Health is full at the start of the median wave, and a free full heal every wave changes nothing (5.23).
- Each wave costs about one and a half times the last. A frame that cannot die takes 43 damage in wave 4 and 2,078 in wave 12.

**What the code says** (read this week; file and line references are in WORKING_NOTES).
- Nothing knows what a boss is. A wave ends when no hostile is left. There is no "wave ended" signal, no boss schedule, no health readout for a hostile, no cutscene state, no scripted camera, no black bars, no skip on a controller.
- Damage to a hostile is written in seven separate places, and the katana and lance kill whatever they touch. A boss needs one place where a hit can be refused or capped.
- Hostiles are circles under half a cell wide, on a flat floor, steered by one shared path field. Nothing is bigger than a cell, under the floor, or in the slag.
- The map can only be opened while a run is going. Nothing closes a cell or raises a wall, and every change redraws the whole map (about a sixth of a second on this Mac; never timed on a phone).
- The hidden rooms the map planner has code for never appear (0 in 600 maps); only one-cell shortcuts do.
- The films were staged by hand at fixed cells of one map (seed 7, wave 11), two of them in rooms cut for the purpose.

## 2. Order of work

Each step ends in something that can be played or measured without the next.

| Step | What | You can then | Size |
|---|---|---|---|
| 0 | Measure today's game again; add what the reports lack; keep a private log of your own runs | see where runs really end, yours included | small |
| 1 | Difficulty pass: modules, the base frame, the slope, one at a time | play a curve that lets a run reach 10 and beyond | medium |
| 2 | Two changes underneath that alter nothing in play (5.1) | nothing new; the old suites prove nothing moved | small |
| 3 | Everything a boss needs, built once, with the Riser | fight the Riser at wave 5, film and all, in both views | very large |
| 4 | The Black Heat | fight it at 10 | medium |
| 5 | The Assay | fight it at 15 | medium |
| 6 | Walls that rise in a fight; the Die | fight it at 20 | large |
| 7 | Hidden grounds and their gates; the Swarf, then the Mill, then the Salamander | find and fight each | large, medium, large |
| 8 | Measure whole runs with bosses in; tune; phone and controller checks | decide whether to publish | medium |

**Why difficulty first.** Every boss number (its health, how hard it hits) is set against what a frame can do at that wave. Tune after and all seven are tuned twice. And until runs go deeper, the bosses at 10, 15 and 20 would be built for almost nobody to meet.

**Why the Riser carries the machinery.** It is the first one a player meets, the easy one, and it needs nearly every shared piece (a boss wave, its own ground, the film player, a hit that can be refused, a reward). If any of those is wrong it shows on the cheapest boss.

After each step: all 29 suites, `dev/audit.sh`, pictures at desk and phone size in first person and from overhead, and a typed code to reach the new thing at wave 1.

## 3. What does not change

- Classic mode and every suite that compares it with the first game. All of this is V3's, beside the old tables, as the depth work was.
- Waves 1 to 4 on a new save. The start stays oppressive.
- Three sockets. Every module keeps a gain and a price.
- A crowd on screen. The difficulty pass does not thin waves (your words: "a large part of the game is having a lot of enemies at the same time").
- Threat still rises every wave, and no build is made safe.
- A fight never takes the controls away. The frame is never pulled, held or turned by a boss.
- The films: no player figure, no words on the picture.
- Overhead stays a real way to play: every boss is built, read and checked in both views, and nothing done for overhead changes the first-person picture.

## 4. Difficulty

### 4.1 Where runs end today

| Wave | Runs still going | Of those, end here | Hostiles | Health lost in the wave (frame has 90) |
|---|---|---|---|---|
| 1 | 100% | 1% | 7 | 0 |
| 3 | 94% | 7% | 10 | 20 |
| 4 | 87% | 12% | | 43 |
| 5 | 77% | 35% | 12 | 79 |
| 6 | 50% | 57% | | 98 |
| 7 | 22% | 58% | 16 | 100 |
| 8 | 9% | 81% | | 113 |
| 10 | 0% | | 21 | |

A script that turns slowly (a stand-in for keys, touch, or a new player) averages 3.7.

### 4.2 My reading (to be tested, not settled)

- Every wave the hostiles get three things: more of them (threat up 2.9), tougher (16%), harder-hitting (11%). The frame gets a swap. That is why each wave costs one and a half times the last.
- So strength buys little depth. A frame twice as strong gets under two waves further. Small buffs move the median by fractions of a wave.
- Your three ideas therefore do three different jobs:
  - **Modules worth more** makes a pick something you feel. It is your main complaint and it is real: prices cancel gains.
  - **A small base buff** softens the first wall, at 5 and 6.
  - **Neither can carry a run to 15 or 20.** Only the slope can: how much tougher and harder-hitting each wave is than the last.
- Not known: how deep your own runs go. The script is weaker than you. Step 0 fixes that.

### 4.3 Step 0: measure first

- Run the same reports again on today's rules (they predate the muster from wave 1, field tools carried by hostiles, the cache card and the Hunter at 10).
- Add what they do not report: the most hostiles alive at once in each wave; shots to kill each chassis at each wave; what one module is worth to a frame that can die.
- A run log in your own save: for each of your last 50 runs, the wave it ended on, what struck the last blow, how long it lasted, what was seated. It stays on your device; a typed code prints it. Your runs are then evidence beside the script's.

### 4.4 The three levers, one at a time

Each is measured alone against the new baseline, then together. All three are V3 tables laid over the old ones; classic mode and its suites are untouched.

| # | Lever | What changes | First value | What I expect | What would make me drop it |
|---|---|---|---|---|---|
| 1 | Modules worth more | Each module's gain goes up and its price stays. Then each is set by measurement so that the pick crosses something you can see: one shot fewer to kill a Scout or a Brute at the wave you take it, a hit that took a third of your health taking a quarter | gains ×1.35 across the board, then one by one | three seated modules worth about one wave together (today: nothing); every module at least +0.2 alone, none negative | a module that is the right pick in every wave |
| 2 | The base frame, a little | health 90 to 100 | +10 | about a third of a wave (the Foundry's +12 health and 8% faster rifle together measure +0.45) | no measurable change |
| 3 | The slope | From wave 5, hostiles grow 12% tougher a wave (not 16%) and hit 7% harder a wave (not 11%). Counts are not touched | as given | a wave costs about 1.3 times the last, not 1.5; this is what moves runs past 10 | runs that stop feeling pressed: damage taken must still rise every wave |

Held in reserve, because they change how a wave feels and you have not asked for them: landing a wave in two groups, and letting only a few hostiles wind up a strike at once.

Suites that pin the numbers I would change, and will be updated on purpose: `modules.test.js`, `refit.test.js`. The first game's numbers (`data-parity`, `sim`) are not touched.

### 4.5 What "tuned" means: targets for you to set

Share of scripted runs that are still going when a wave begins. The right-hand numbers are my proposal; they are yours to change, and your own run log should overrule the script wherever the two disagree.

| | Wave 5 | Wave 8 | Wave 10 | Wave 15 | Wave 20 |
|---|---|---|---|---|---|
| New save, today | 77% | 9% | 0% | 0% | 0% |
| New save, proposed | 85% | 40% | 15% | | |
| Full save, proposed | 95% | 70% | 45% | 15% | 4% |

And for the slow-turning script: a mean of 5, so that a new player usually meets the Riser.

## 5. What is built once, for every boss

Built with the Riser in step 3, except 5.1 (step 2) and 5.7 (step 6).

**5.1 Two changes underneath, with no change in play.**
- One function through which every weapon hurts a hostile, in place of the seven places that write health today. It is where a boss says "not now" (the Riser under the floor), where the lance and katana rule for bosses lives, and where a hit is reported.
- A "wave ended" signal.
- Proof: classic mode still matches the first game tick for tick.

**5.2 A boss wave.** At 5, 10, 15 and 20 the wave is the boss. No ordinary hostiles are cast unless the boss brings its own. The refit before it names it, where the formation is named today ("Next wave // The Riser"). It ends when the boss dies. Things that assume an ordinary wave are switched off for it: elites, the cache, the Hunter, the Arrestor (see 9.6).

**5.3 Its own ground.** Every boss gets a piece of map made for it, the same on every seed, built from the very cells its film was shot on, so the film looks as it does now. It is added at the edge of the map the way annexes are, and it is shut until its time. This also gives the Black Heat and the Die the open floor they need: neither fits the Foundry's one-cell passages.

**5.4 How the frame gets there.**
- Capstone: the muster ends, the film plays, and when it ends the frame stands at the mouth of that ground with the door shut behind it. The frame does not have to open anything (you ruled out the player opening the next ground), and there is no safe place to stand and wait. This is the one moment the frame is moved, and it is during the cut, not the fight.
- Hidden: you find its gate and go in; the gate shuts; the film plays.
- On the kill the doors sink open. For a capstone that is when the district is announced.

**5.5 The film player.**
- The game holds still: nothing moves, nothing is hurt, no clock runs, no input reaches the frame. The HUD, the weapon and the crosshair go; black bars come in.
- Each film's code moves over from the concept harness nearly as it is, staged on the boss's own ground. Proof for each: frames laid against the mp4 you approved, with the same number check used during the film rounds.
- The picture's look values are set for the film and put back after (the harness films with a softer glow than the game uses).
- When it ends: held keys are cleared, and the boss does nothing for a second and a half.
- From overhead the film still plays through its own lens, then the view goes back to yours.
- On a phone held upright the film plays as a wide band across the screen. I expect that to be small; it needs your eye on the phone.
- Sound: the films' sound was made outside the game. In the game it is rebuilt from short sounds fired by the film, plus one looping low bed (the game has no looping sound today). Seven baked soundtracks would add about 9 MB to a page that carries 7.5 MB of sound now; this way the budget is about 1 MB. I cannot hear any of it. You judge it.

**5.6 The boss itself.** Each boss is its own two files, one for what it does and one for how it is drawn, written from its own idea. Nothing is shared except what must be: its bodies sit in the hostile list (so every weapon can hit them and the wave knows when it is over), and hits go through 5.1. The models and the staged fights already exist in the harness; they are ported, not redesigned.

**5.7 Ground that changes in a fight** (the Die's blocks, the Salamander's bites). Walls and slag laid over the map for the length of a fight, obeyed by everything that walks or shoots, drawn as loose blocks so the whole map is not redrawn, and gone when the fight ends. Something standing where a block comes up is hurt and pushed clear.

**5.8 Seeing its health.** Nothing shows a hostile's health today. Proposal: during a boss wave the hostile count in the HUD (which would only ever read 1) becomes one thin bar. A sketch at phone size comes before any code.

**5.9 What it pays** (section 9.4).

**5.10 For each boss also:** an Archive file, a first-time note in plain words at the start of its first fight, a typed code to reach it at wave 1, and a suite of its rules.

## 6. Each boss

Every number is a first value, to be set after step 1. Where the design goes past what you approved, it says "mine".

**The Riser (wave 5).**
- Ground: an open hall about 13 by 11, bare floor.
- Does: travels under the floor as a glow, quicker than you walk. The floor cracks for a second where you stood about 1.2 s before, and it comes up through that cell. It stays up 3 s, then goes under.
- Hurt: only while up.
- Needs that nothing else has: a body under the floor; a warning that reads in first person, where your own feet are out of sight (the crack is behind you by then; a rising sound and a mark at the bottom edge of the view cover the rest).
- First numbers: health about 1,300 (a wave-5 wave's worth); its strike 30; a fight of about a minute.
- Check: a frame that stands still is hit every time; one that keeps walking, never.
- Not applied unless you say: hurt at half while under the floor.

**The Black Heat (wave 10).**
- Ground: the long hall of its film, about 25 by 7, five lamps down the middle.
- Does: the lamps are out for the whole fight. It is seen by your gunfire, by its scars (a plate glows where it was hit, and cools), and before it strikes all of it heats from underneath.
- Your three conditions:
  1. A clearer warning in first person: the heat is a red light on the floor and walls a second or more before, a sound that rises with it, and a hot line on the floor down the path it will take.
  2. More than circling you (mine, to be shown before it is built): it lunges down that line; it goes cold and comes from another side, heard before seen; it swings wide if you hug it.
  3. The kill brings the lamps back, one by one down the hall, and Slag Deep opens.
- Needs: a body wider than a cell, moving by its own rules in its own hall; the lights cut in one place.
- First numbers: health about 3,200; lunge 40; a minute and a half.

**The Assay (wave 15).**
- Ground: a hall about 15 by 11 with pillars.
- Does: no hostiles. A black cast of the frame walks your own path 4 s behind you and makes every shot you made, from where you made it: a thin pale line, then the shot. More casts at 7 s and 10 s as it is worn down. It copies what you did, never your build.
- Hurt: any cast, any time; they share one health (mine). A cast that falls is cast again where the trail starts.
- Needs: a record of your last 12 s of path and shots.
- First numbers: health about 5,500 shared; a replayed shot 22.

**The Die (wave 20).**
- Ground: the hall of its film, about 21 by 9, the Die at one end.
- Does: marks light on the floor and blocks of wall come up out of them, and sink again. A block crushes what stands there, its own included. It pours a line of metal: a thin line first, then the metal, then a strip that burns. Its own blocks stop the pour.
- Hurt: only at its open mould, which is where it pours.
- Needs: 5.7.
- First numbers: health about 4,000 (it can be hurt about a third of the time); a block 45; the strip 12 each half second.

**The Swarf (hidden).**
- Ground: the room of its film, 11 by 6, one way in.
- Does: 240 filings moving as one body. Its size is its health: every shot cuts some away and they lie where they fell. It is heavy and swings wide at a turn. It draws into a spear and lunges down a line marked on the floor.
- Needs: nothing new past step 3; that is why it is the first hidden one.
- Not applied unless you say: quicker as it is cut down.

**The Mill (hidden).**
- Ground: a sealed straight gallery, about 24 long, no side passages (your rule).
- Does: a wall of iron as wide as the gallery, coming on at about three quarters of a cell a second. Three lamps; shooting one throws it back. The far wall is the clock.
- One thing to settle (9.9): its fan of swarf with one gap needs a gallery three cells wide to step into, and the film was shot in one cell.

**The Salamander (hidden).**
- Ground: its own lake of slag, about 21 by 13: two islands and a causeway.
- Does: swims the slag and cannot climb out. As it passes it bites the outer row of cells off the island you stand on, and it takes causeways. The ground is the clock.
- Hurt: whenever its back is above the slag (mine).
- Needs: 5.7, for slag; a body in the slag.

## 7. Hidden bosses in a run

All of this is mine except where marked; it is the least settled part.

- **Which.** A run has one hidden boss, drawn from the three by the seed, never the one the last run had. (Yours: "they can even be randomized".)
- **When.** Its ground is added at a set wave: the Mill from 8, the Swarf from 12, the Salamander from 13 once Slag Deep is fully open.
- **How it is found.** Never announced, not on the forecast, not on the plot until it is opened. Its gate shows the way a secret wall already does, and each boss can be heard through its gate from a few cells off.
- **Opening it.** A shot or a blade on the gate, as secret walls open today.
- **Going in.** The gate shuts behind you and the film plays. What is left of the wave outside cannot follow and waits; the muster clock stops. It is not a place to rest: you cannot leave until one of you is dead.
- **What it pays.** Section 9.4.

## 8. Predictions and checks

Stated before building, so they can be wrong.

1. After step 1, seating three modules is worth about a wave to the script; today it is worth nothing.
2. After step 1 the new-save script reaches wave 10 in about 15% of runs; today, never.
3. Damage taken still rises every wave after step 1. If it does not, lever 3 went too far.
4. Putting the Riser at wave 5 does not raise the share of runs that end on wave 5. If it does, the easy boss is a wall and its health or strike comes down.
5. Each film in the game matches its approved mp4, frame against frame.
6. The film player's costs are hidden: the map redraw when a door shuts falls inside the cut. Measured on your phone, not assumed.
7. In first person and from overhead, every boss attack gives a second or more of warning that can be seen without looking at the floor by your feet.

How bosses are judged: rules by test (a frame that does the right thing is not hit; one that does not, is). Feel by you, with the typed code. The script is taught a boss only where that is cheap; it cannot judge whether a fight is good.

## 9. Decisions for you

What I will do unless you say otherwise is in bold.

1. **Difficulty before bosses** (section 2).
2. **The three levers and their first values** (4.4), and the targets in 4.5. Tell me your usual and best wave if you know them.
3. Where a capstone is fought. **In its own ground, with the frame put at its mouth when the film ends (5.3, 5.4).** The other way is for the boss to come to wherever you stand. The Black Heat and the Die are too big for the Foundry's passages, so that way means redesigning both, and the films would no longer match the place.
4. What a boss pays. **Capstone: its district, full health, and a refit whose three cards are all Overclocked. First kill on a save: a bounty of marks (60, 120, 180, 300) and its Archive file. Hidden: full health and one free tempering of a seated module, licence or not; first kill a larger bounty.** An item only a hidden boss gives is a later pitch, not in this build.
5. Lance and katana against a boss. **They do not kill it. A lance hit is worth 8 rifle shots; a katana cut is worth 6.** That makes the lance about twice the rifle against a boss, and stays true whatever the tuning does to the rifle.
6. The Hunter and the Arrestor. Both land on boss waves today (Hunter on 10, 15, 20; two Arrestors on 20). **The Hunter comes unbidden from wave 25, every fifth wave; the Arrestor pair moves to wave 21.**
7. Entries at 5, 10 and 15. A descent that begins there would begin with that boss. **Leave them where they are.**
8. The film on later meetings. **The first time a save meets a boss the film plays whole. After that, holding any button for half a second skips it.**
9. The Mill's gallery. **One cell wide, as filmed, and the fan of swarf goes: the fight is retreat and aim.** The other way is three cells wide with the fan, and the film re-staged.
10. The boss's name. **On the forecast before the wave and on the wave banner when the film ends. Never on the film.**
11. After wave 20. **Nothing new: the four capstones come once, and waves go on as now.**
12. **The health bar in 5.8**, after its sketch.

## 10. Risks

- **The Riser as a wall.** A first boss ends more runs than any other even when it is the easiest, because every run meets it. Prediction 4 is the guard.
- **The script cannot fight a boss.** Boss tuning rests on rule tests and on you. That is thinner evidence than the waves have.
- **Films in a live game.** They were made in a harness that owns the picture. Moving them is most of step 3's risk: look values, sound, the phone held upright.
- **Room on the map.** Seven grounds, two of them over 20 cells long, on a map that already grows by annexes.
- **The phone.** A whole-map redraw has never been timed on it. Seven films' sound has to stay small.
- **Sound.** I cannot hear it. Every film's sound will need a round with you.
- **Suites that will fail on purpose** and be rewritten: formations on 10, 15, 20; the Hunter's waves; the Arrestor on 20; the cache and muster on 5, 10, 15; one model per chassis.
- **Size.** Step 3 is about half of all of it. If it has to be cut, the health bar and the upright-phone framing go last.

## 11. Not in this plan

- New bosses, or the capstones returning past wave 20.
- An item or weapon only a hidden boss gives.
- Landing waves in groups, or limits on how many hostiles strike at once.
- Any change to the films themselves.
- Publishing. Nothing is pushed without your word.
