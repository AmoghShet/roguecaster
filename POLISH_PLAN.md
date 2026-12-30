# Polish plan: presentation, idle life, and reading the fight

*30 December 2026. Written as a plan for the owner to read and rule on. It was approved that day and every item in it has since been built: section 11 says what each one is now, in plain words, and where it differs from what is written below.*

## 0. What this is

Two things, and only these:

1. **The five changes you chose on 30 December** after the fresh-eyes review: a field-of-view slider, a hurt cue that grows with damage, a death screen that names what hit you, a map that shows where a wave lands, and a slight change to how melee hostiles crowd you.
2. **A round of polish** that gives the game presentation and personality: how a run starts and ends, what moves when nothing is happening, how the menus answer you, and what the world remembers.

**What it rests on:** five new research reports written for this (`research/23` to `27`, about 42,000 words, each sourced), the fresh-eyes review (`reviews/fresh-eyes-opus-5-5.md`), and the code as it stands. Every number here is a first value to try. It is tuned by eye, in the game, and kept only if you like it.

**Pictures made for this plan** (in `screenshots/polish-plan/`):

- `1-field-of-view-60-75-90.jpg`: the same moments at 60, 75 and 90 degrees across.
- `2-melee-spacing-today-and-proposed.jpg`: five Scouts round you, today's spacing and the proposed one.
- `3-run-start-today-and-proposed.png`: the first second and a half of a run, as a timeline.
- `4-melee-spacing-from-above.png`: the same spacing drawn from above.

## 1. What I understand you to be asking

A run starts in one frame: menu, then you are standing in the level with everything already on. The run *ends* with 1.6 seconds of authored presentation (the picture breaking up, the instruments failing) and *begins* with none. And the things you see a hundred times a run (hostiles standing in front of you, kills, pressing a button) are the least individual parts of the game. Its character is in its words and its death, which you see once.

So the ask is not "more effects". It is that the game should have a manner at every moment, including the quiet ones.

Three things the research changed in how I would go about it:

- **The waits already exist; the beats do not.** Before the first hostile of a run exists, 11 seconds pass (an 8-second countdown, a 3-second cast-in). Nothing needs to be added to ease you in. The start needs something to *happen* inside time that is already there, with your controls live. Where a game holds the player at the start of a run, players cut it when they can: a Risk of Rain 2 mod for starting a new run quickly has 1.5 million downloads, and another removes its opening drop-in.
- **The hostiles already have idle motion. You almost never see it, and it looks away from you.** A Scout's head sweeps 23 degrees either side on a clock, not toward you. And a melee hostile only stands still for 0.26 to 0.7 seconds between blows. The gain is in making them watch you, not in adding more motion.
- **"Juice" is the wrong tool for this game.** By its own authors' account it exists to make the player feel powerful. The studies are few and disagree: one (3,018 players) found a medium amount beat both none and extreme; a later pre-registered one (1,699 players) found amplified feedback lowered the motivation it was meant to raise. What fits the pillars is a world that notices you and carries on: hostiles that look at you, a death that turns to what did it, a floor that remembers the wave.

## 2. Rules every item keeps

1. **No new waits.** Nothing blocks your controls or adds time before you can act.
2. **Nothing praises you.** Weight goes on the hostile and the world, never on a win.
3. **Cheap.** No new render pass. Anything that could cost frame time is measured before and after.
4. **One way of moving.** The interface already moves in short mechanical steps. New motion uses the same.
5. **Holds up the hundredth time.** Anything seen every run is judged by restarting twenty times in a row.
6. **The first game's mode is untouched.** Changes to hostiles go through the tuning layer only.

## 3. Reading the fight (your five decisions)

### R1. Field-of-view slider

**What you would see:** a new row in Settings, "Field of view", from 60 to 90 in steps of 5. The gun stays the size it is at every setting, because it already has a lens of its own. Boss films keep today's lens, because they were framed for it.

See `1-field-of-view-60-75-90.jpg`. At 60 (today) a Scout at striking distance is 1.7 times the height of the picture, so you see a visor and a chest. At 75 it is 1.3 times. At 90 it just fits, feet included.

- **Range:** 60 to 90. Every other shooter's default the research found sits between 80 and 107, so 60 is the narrowest. Below 60 would break the test that keeps close hostiles on screen.
- **Default (your call, decision D1):** the report says keep 60, the game as made. I recommend **75**. The review's complaint was about what a new player sees, and a new player never opens Settings. At 75 a hostile in your face still looms; at 90 the oppression thins.
- **What counts as "seen" (decision D2):** some rules ask whether you are looking at a hostile. A Shade all but stops while watched, and some modules care whether a blow was seen. Today that is a fixed cone of 35 degrees either side, whatever the picture shows. I recommend it **follows the picture**. I leaned the other way last time; the report changed my mind for two reasons. The fixed cone is already wrong on very wide screens today (a Shade can be on screen and count as unseen). And a Shade that is plainly on screen but still moving at full speed reads as a bug. The cost is real: at 90 a Shade is easier to hold. It gets measured.
- **Cost:** the game draws the whole level every frame whichever way you face, so a wider view adds little. Measured on the laptop at 60, 75 and 90 in a crowded wave; on your phone after a push.

### R2. The hurt cue grows with the damage

**What you would see:** today a hit shows a band pointing at its source for 0.35 seconds, or 0.9 if it is heavy (15% of your health or more), and only a heavy hit washes the picture red. Proposed: one sliding scale. A graze gives a short thin band; a Brute's maul gives a wide one that stays for over a second.

- **First values:** band from 0.45 s (a hit of 5% of your health) to 1.2 s (25% or more). Its width and brightness grow the same way. Red wash on every hit, from barely visible up to today's heavy strength, never stronger than today.
- **Hits that land together** extend the band already showing, as now; they do not stack washes.
- **Risk:** red that hides the fight. The wash stays at or under today's strongest. The Flashes setting scales it.

### R3. The death screen names what hit you

**What you would see:** one line on the game-over card: "Broken by a Brute's maul. Wave 6."

- Every one of the 22 places in the code that hurt you gets a name: each hostile's blow, each kind of shot, a Seeder's pod, a Ram's charge, a Sighter's beam, the slag, closing ground, your own grenade, and each boss's attacks.
- I will draft the full list of names for you to read before it goes in.
- Not included unless you want it: a second line for what did the *most* damage over the run.

### R4. The map shows where a wave lands

**What you would see:** during the 3-second cast-in, the outlines of the arriving hostiles show on the map wherever they are, through the fog. After the wave lands they fade over 2 seconds. Then the map's fog works as today.

- The map still does not draw the unwalked ground itself, only the outlines on black.
- On large maps the plot is a window that follows you; a landing just outside it is marked on the window's edge.

### R5. Melee hostiles: a slight change

You said "just a little". Two levers, both in the tuning layer:

| Lever | Today | Proposed |
|---|---|---|
| Where a melee hostile stops | 0.9 of its reach (Scout 0.88 cells from you) | Its full reach (0.98) |
| How close two may stand | 0.84 of their two bodies (Scouts 0.37 apart) | The full two bodies (0.44) |

See `2-melee-spacing-today-and-proposed.jpg` and `4-melee-spacing-from-above.png`.

- **It is slight, and the pictures show it.** Neighbouring Scouts overlap by a fifth of a width, not a third. About 14 fit round you, not 15. You are still swarmed.
- **It cannot fix the full screen by itself.** For a Scout to fit the picture at 60 it would have to stop 1.5 cells away, beyond its reach. The lens does that job (R1).
- **How it is judged:** 300 scripted descents each way. If damage taken per wave drops by more than a few percent, it is not slight and I bring it back to you. Also counted: the most melee hostiles within reach at one moment.
- **Left out:** heavy hostiles holding back and stepping in to strike. It changes when a blow can land, which is more than slight.

## 4. Seams: the start, the death, the refit

### S1. A run starts

See `3-run-start-today-and-proposed.png`.

**What you would see:** you press Start Run. The picture is dark and broken into blocks, and assembles over about a second: the death's break-up, run backwards. The gun comes up into view. The instruments power on one plate after another. You can move and turn from the first frame, and the 8-second countdown is already running, so nothing can hurt you while it happens.

- **First values:** picture whole by 1.0 s; gun raised between 0.15 and 0.6 s; instruments on between 0.3 and 1.1 s.
- **Length (decision D3):** the report's first value is 0.45 s. You asked for a slow fade in, and since your controls are live it costs no time, so I propose 1.0 s. If it wears on the twentieth restart, it shortens.
- **Look (D3):** the assemble-in ties the start to the death and to the game's own words ("each descent casts fresh ground"). The plainer version is a fade from black. I would build both and film them for you; they share the same code.
- **Sound (D3):** a low start-up sound under the first second, made the way the game's other sounds are. Not a sting, no rising note. Optional.
- **Cost:** none added. The break-up is already in the final pass; the death pays for it today.

### S2. The death turns to what did it

**What you would see:** as the frame slumps, the view turns toward what killed it. The hostiles keep moving in the picture (breathing, finishing the blow) instead of freezing. The simulation stays stopped, so nothing can deal damage or make a sound.

- **First value:** turning at up to 150 degrees a second over the 0.9 s slump (Doom turns at 175, Wolfenstein 3D at 140).
- First person only. The overhead view's death is its own.
- Needs the same record of what hit you as R3, so they are built together.
- **Check:** a paused frame at 0.9 s of a death from each kind of damage. Is the killer in view?

### S3 to S7

| | What you would see | First value | Cost and risk |
|---|---|---|---|
| **S3** Say the death once | The game-over card says it three times today (eyebrow, title, body) and its hint repeats its buttons. Keep the title, the new cause line (R3), "Your marks remain", the stats, the buttons | Text only | The title carries the voice; trim the repeats, not the voice |
| **S4** No text that is false on repeat | "New hostile sighted" and "First sighting: Scout" show at wave 1 of every run, because the game forgets what you have met. Say it once per save. A skipped refit says the next wave "is already moving" when it is held 8 s: say what is true | Text and one saved list | Decision D6: waves 2 to 6 also say "New hostile" every run today |
| **S5** The instruments come back the way they left | When a refit closes, the HUD returns in one frame. Bring it on with the start's power-on, shorter | 0.3 s, play already live | Seen four or more times a run. If it wears, keep it for the start only |
| **S6** Screens leave; cards are dealt | A screen that closes into play drops out over the view instead of vanishing. The refit's three cards arrive one after another inside the 0.45 s that already ignores presses | Leave: 0.08 s in 2 steps. Cards at 0.08, 0.12, 0.16 s | The refit is the most repeated screen. Judged on the twentieth pass |
| **S7** The restart stays fast | Death to the next run is two presses and about a second today. Nothing in this plan adds to it | A rule, not a change | Decision D5 below |

**D5, the held key.** If you are still holding Space (firing) when you die, the key's repeats skip the death at 0.5 s and you miss most of it. The menus already ignore held keys. One line fixes it. I recommend fixing it.

## 5. Idle and ambient life

### I1. Warnings take light before furnaces do

This is a correctness fix more than polish. The game can light 12 moving lights at once and keeps the 12 nearest to you. On a first map a floor cell has a median of 10 furnace flickers within range, so a hostile winding up 9 to 12 cells away, or a third kill light in a burst, can lose its light to a furnace.

- **Proposed:** lights are ranked by what they are (a warning, then a hit or kill, then your gun, then ambience), and furnaces take at most 4 of the 12.
- **Cost:** it should *save* frame time. Measured before and after, along with how many warning lights were dropped per wave.
- **Risk:** far furnaces stop flickering in first person. Near ones keep it.

### I2. Hostiles look at you

**What you would see:** every hostile's head, scope or hull turns to face you and stays on you. Every few seconds it glances aside for half a second, each on its own timer. At the start of a wind-up it snaps back to you, which is one more tell.

- **First values:** on you for 1.5 to 4 s, away for 0.4 to 0.8 s by up to 15 degrees. Turning toward you in 0.2 s, away in 0.6 s.
- The Shade keeps its own look; it stalks.
- **Risk:** a room of synchronised stares if the timers are not each hostile's own. If the glances read as inattention, they are the first thing cut, and the heads simply watch.

### I3 to I7

| | What you would see | First value | Cost and risk |
|---|---|---|---|
| **I3** Rest you can see, and a pack out of step | From overhead a hostile's breath is under a pixel. Let its eye glow rise and fall with the breath, and give each hostile its own breathing rate so two Scouts drift apart | Glow ±0.1; rate ±10% | A glow pulse too big reads as a warning. Kept under an eighth of a wind-up's rise |
| **I4** The weapon's rest | All five weapons breathe alike today (±3.6 pixels every 3.7 s) and never change. Give each its own: the mortar slower and heavier, the katana held still. After a fight the breath is faster and eases back | Mortar 0.7 of the rate; breath up to 2.3 times faster after fighting, half gone in 3 s | Could read as fatigue you cannot act on. It changes nothing but the picture |
| **I5** The Archive shows the whole model | A hostile there rests for 0.6 s of each loop and never shows its back. Let it rest longer and turn fully | Rest 2.5 s; a full turn in 30 s | The face is turned away more of the time. Judged on film |
| **I6** Settings govern ambient motion | On a device that asks for reduced motion: the menu view holds still, the Archive model holds still, the weapon's breath stops. The Flashes setting also scales the furnaces' fast flicker | No new setting | None for play |
| **I7** A weapon check in long lulls (optional) | After 6 s without input in the countdown, the gun turns to show its side once, for 0.8 s. Never with a hostile alive | Once per lull | Gives the frame a personality that can read as cool. Last, and I would hold it |

**Considered and left out:** random fidgets for hostiles during a wave (a sudden movement is what a wind-up must own), camera sway at rest (the whole view moving is where sickness lives), more or larger ambient particles (overdraw on phones).

## 6. The interface answers you

| | What you would see | First value | Cost and risk |
|---|---|---|---|
| **U1** Every press is answered at once, refusals included | Today a press on something you cannot afford does nothing at all, and neither does a press past the end of a settings bar or inside the 0.45 s lock. Proposed: the plate jolts sideways, the cost flashes furnace red, a short dull sound. The cursor can land on what you cannot buy | Jolt 0.15 s in 3 steps; pressed look held 80 ms | A refusal that nags. Kept quieter and shorter than a confirm |
| **U2** A changed value glows, then settles | After a purchase or a setting change the new value is written at once with a hot copy over it that fades. An amount spent leaves a dim ghost that falls away, like the health bar's | 0.3 s in 3 steps | Two things glowing at once breaks "the choice is the only bright thing" |
| **U3** A sound for each kind of answer | One click serves everything today, and it arrives 96 ms after the plate moves. Proposed: move, confirm, back, purchase, refuse. Move sounds for keys and controller, not for mouse hover | Five short sounds; the click trimmed to land within 10 ms | Clutter for the ear. A purchase sound that rises would celebrate; this one is a low stamp |
| **U4** The motion written down | The durations and steps become named values in one place, so every screen uses the same ones | Housekeeping | An offer inside it: chunkier wipes that survive at 30 frames a second. Only if you like them on film |
| **U5** The start screen powers on (optional) | On first load only, the start screen's plates come on like the instruments. Any press finishes it | 0.6 s, once a session | On a phone the page reloads often, so "once" is still often. I would hold it |

**Considered and left out:** counting results up with ticks (a device for making a result feel larger), typing text out letter by letter, bounce or overshoot (reads as cheerful and generic), moving menu backgrounds, animating the glyph strips.

## 7. The world and the voice

| | What you would see | First value | Cost and risk |
|---|---|---|---|
| **W1** The kill light is for heavy kills (decision D4) | Every kill flares a 5-cell light for 0.32 s today, which is what flooded the reviewer's view at point-blank. The shake is already reserved for a heavy blow "so that a hard one means something". Do the same with the light; ordinary kills keep their sparks | One condition | Saves frame time. The rifle's ordinary kills lose their punctuation. Judged on film and in play |
| **W2** The floor remembers the wave | Scorches fade in 9 s and broken pieces in 2.4 s, so nothing of a fight is left. Where a hostile breaks, one dark scorch stays until the refit | At most 64 marks, oldest goes first | Clutter from overhead; confusion with floor marks that matter. Drawn under every warning. Frame time measured at wave 15 |
| **W3** The words drop their tuning numbers | The status line says "Threat 4.0" and "Cast-space widened to 23x21": internal figures spoken aloud. Rewrite the lines already shown in one attitude: your wins noted flatly, losses expected, the hostiles as the subject | Text only | Teaching text stays plain, as you ruled |
| **W4** Rare breaks (optional) | About one kill in fifteen breaks differently: the eye stays lit a second after the body falls, or one part stands a beat longer. Quieter than a normal break | 1 in 15, never twice in 30 s | Can read as a bug. One or two variants, each clearly made |
| **W5** The frame strains when hit hard | On a heavy hit, a short mechanical strain from the frame itself. Not breath: the frame is a machine | Three takes, at most once in 3 s | Repetition if takes are few |
| **W6** One call per wave (optional) | The first hostile of a wave to see you gives its own call, once, without slowing | One sound per kind of hostile | Adds to a mix with little room; must not sound like a wind-up. Last |
| **W7** A district's name as you walk in | Its name shown small for 2 s the first time you cross into it | | The report's own lowest-confidence item, and close to clutter. I would drop it |

**Considered and left out:** a narrator, slow motion or a sting on the last kill of a wave, kill streaks or any celebration, a hostile that remembers your last death (a feature, not a touch).

## 8. Decisions I need from you

| | Decision | My recommendation |
|---|---|---|
| **D1** | Field of view the game starts at: 60 (as made) or 75 | 75, with the slider from 60 to 90 |
| **D2** | Does "seen" follow the picture, or stay a fixed cone | Follows the picture; measure the Shade at 60 and 90 |
| **D3** | The run start: assemble-in or plain fade; about 1.0 s or 0.45 s; a start-up sound or none | Assemble-in, 1.0 s, with the sound. Both looks filmed for you first |
| **D4** | Kill light only on heavy kills (W1) | Yes |
| **D5** | A held key no longer skips the death (S7) | Yes |
| **D6** | "New hostile sighted" once per save, not once per run (S4) | Yes |
| **D7** | New sounds: five for the interface (U3), the frame's strain (W5), the start-up (S1) | Yes to all three groups |
| **D8** | The optional items: I7 weapon check, U5 start screen, W4 rare breaks, W6 call, W7 district name | W4 in. I7, U5 and W6 held for later. W7 dropped |

## 9. Order of building

Each step is built locally, then: the 30 test suites, the full audit, before and after films from the same seed and moment for you to look at. I push only on your word. Your phone can only be tested after a push, so each step's phone check follows it.

| Step | What | Why this order |
|---|---|---|
| 1 | R1 to R5, S3, S4 | Already decided. R3's record of what hit you is needed by S2. R5 is measured over 300 descents before you see it |
| 2 | S1, S2, S5, S6, S7 | The start and the death: what you asked for first |
| 3 | I1 to I6 | I1 first, because it is measured and it frees light for the rest |
| 4 | U1 to U4 | The interface, with its sounds |
| 5 | W1 to W5 | The world and the words |
| Later, if wanted | I7, U5, W6 | The optional items |

**What gets measured, not judged by eye:**

- Frame time at 60, 75 and 90 degrees in a crowded wave (R1).
- Damage taken per wave and hostiles within reach, 300 descents each way (R5).
- Time a Shade takes to reach you at 60 and at 90 (D2).
- Frame time and warning lights dropped, before and after I1.
- Frame time with 64 floor marks at wave 15 (W2).
- Frames between pressing Start Run and your first movement being accepted: zero (S1).
- Time from the killing blow to control in the next run: must not grow.

## 10. Not in this plan

**Options from the earlier brainstorm you did not pick:** edge marks pulsing toward a landing wave, revealing hostiles after a quiet spell, landing waves nearer, a landing sound, a full map. A cap on attackers and a grace period after a hit are out on your word.

**Things the review noticed that nobody has asked me to fix:** tutorial prompts sitting mid-screen during the first fight; a timed power-up picked up in the countdown running out before the wave; two Foundry tabs highlighted at once; the Archive's how-to entries looking like placeholder art.

**What the research could not tell us:** no study varies a start-of-run delay, measures idle motion against threat reading, or ranks polish by return. How much any of this is *felt* can only be judged in the game, by you.

## 11. What was built (30 and 31 December 2026)

Everything in sections 3 to 7 is in the game. The first half (the five decisions, the start and the death, idle life) went to `main` on 30 December. The rest was built overnight on the owner's word ("Implement everything that's there in the polish plan markdown") and is committed on the `depth` branch, not pushed.

### What each item is now

| | In plain words | Where it stands |
|---|---|---|
| R1 | Field of view setting, 60 to 90, starting at 75 | On `main` |
| R2 | A hit's red band and wash grow with the damage | On `main`. Owner: "Love it." Not to be touched |
| R3 | The game-over screen says what broke the frame | On `main`, as the owner corrected it: "Frame Collapse" stays the headline, the cause is a large line under it |
| R4 | The map shows where a wave is landing | On `main` |
| R5 | Melee hostiles stop a little further off and stand a little further apart | On `main` |
| S1 | A run starts by the picture assembling | On `main`: about 0.95 s on a page's first run, 0.5 s after. Owner: "perfect". The gun does not rise into view: the owner ruled that out |
| S2 | The dying view turns to what killed it | On `main` |
| S3, S4, S6, S7 | The death said once; no false "first sighting"; screens leave; a held key no longer skips the death | On `main` |
| S5 | The HUD powers back on after a refit | Removed on the owner's word after playing it: "The flicker should only happen at the start of a new run." The HUD is back whole in one frame |
| I1 to I6 | Warning lights rank above furnaces; hostiles look at you; breathing shows; each weapon rests its own way; the Archive turns the whole model; reduced motion is respected | On `main` |
| **I7** | Left alone for six seconds with nothing alive, the frame turns its weapon over to look at its side, once | Built overnight |
| **U1** | Every press is answered: what you cannot buy or set jolts and knocks; the cursor can rest on it; a press shows for 80 ms | Built overnight |
| **U2** | A value a press changed is drawn hot and settles; marks spent fall away beside the total | Built overnight |
| **U3** | Five menu sounds: move, confirm, back, purchase, refuse. No sound on mouse hover | Built overnight. Nobody has heard them |
| **U4** | The interface's timings are named in one place in the stylesheet | Built overnight. No timing changed |
| **U5** | The start screen powers on, once, when the page first opens | Built overnight, then removed on the owner's word: "That just makes it look like the game is bugged out in the first interaction" |
| W1 | Only a heavy kill lights the room | On `main` |
| **W2** | The floor keeps a dark stain where each hostile broke, until the wave is over | Built overnight |
| **W3** | The wave's status line says how many hostiles are live, not its threat figure or the ground's size | Built overnight |
| **W4** | About one kill in fifteen breaks differently | Built overnight |
| **W5** | A heavy blow is heard in the frame's own body | Built overnight. Nobody has heard it |
| **W6** | The first hostile of a wave to see the frame calls out, once | Built overnight. Nobody has heard it |
| **W7** | A district's name shows small at the foot of the map the first time you walk into it | Built overnight |

### Where the build differs from the plan, and why

- **A press that comes too soon is refused without a sound (U1).** The plan gave every refusal a sound. A refit comes up while the player is still firing, and Space is also fire, so that press would knock at every refit. It jolts and is silent. A press on something that cannot be bought, and a press past the end of a settings bar, both knock.
- **The old slide when a Foundry row is bought is gone (U2).** It held the row at 40% for its first step and moved the button under the pointer. The plan has the new value written at once, so the pip and the level now glow where they stand.
- **Only one line of words changed (W3).** Every line the game speaks in a run was read. Only the wave's line spoke tuning figures, and none praises the player, so nothing else was touched.
- **The floor's marks are stains, not shapes (W2).** They are drawn by the pass that already draws the soft shadow under a body, so the floor's own surface shows through them and they cost no new pass. Drawn as dark shapes laid on the floor, which was the first attempt, they read as plates.
- **Two rare breaks, each made to be unmistakable (W4).** Either the part that carries the eye comes away whole and lies there after the rest is gone, its eye still lit, until the light gutters out; or the legs stand for half a second while the top is thrown off them. Both are quieter than an ordinary break: half the sparks, no light, no shake. Never a Mite, never one of a burst of kills, never one the frame is not looking at.
- **Not every hostile calls (W6).** A Shade stalks and a Mite is one of a swarm, so neither has a call. A boss and the Hunter have their own sound.
- **The chunkier wipes are not applied (U4).** The plan made them an offer for the owner's eye. Each is now one value in the stylesheet (`--move-wipe-banner`, `--move-wipe-status`, `--move-wipe-boss`), and both versions are drawn frame by frame at 30 frames a second in `screenshots/polish/overnight/10-the-chunkier-wipes-offered.jpg`.

### Found and fixed on the way

- A frame that had ever walked could never be idle: its walk dies away but never reaches zero, and the weapon check tested for zero. It tests against a small threshold.
- On the smallest phones held on their side (667 by 375), the Hunter's warning band ran under the plates on both sides. The audit had been measuring the band while it was still opening, at no height. The audit now measures every notice at its full size, and the band's words are set smaller on those phones.
- On a phone held upright, the district's name was placed against the second screen and not against the map, so it lay off the map's foot. It is anchored to the map there too.
- A shot fired while the weapon was turned over would have left from where the turned muzzle was. A shot, a cut or a throw now finds the weapon at the ready.

### Measured

| What | Result |
|---|---|
| Frame time at wave 15 with all 64 floor marks in view, piled within a few cells of the lens | 5.06 ms with them, 4.69 ms once they have gone (three rounds each; this machine's noise is about 0.5 ms) |
| Frame time of a fight, first person, before and after the whole overnight build | 4.24 ms before, 4.04 ms after (three rounds, alternating) |
| The same from overhead | 4.59 ms before, 4.65 ms after (five rounds, alternating) |
| Menu sounds: delay from the press to a tenth of the sound's peak | 0 ms for all five; the old click took 100 ms |
| The wave's call | One in each of waves 1 to 4, 6 and 7 of a scripted descent, none in the boss's wave, none in the first game's mode |

Frame times are from headless Chrome on the laptop's own GPU at 1280 by 720. Nothing was measured on a phone.

### Not yet judged by anyone

- **Every new sound.** They are made from arithmetic and levelled by measurement against the old click, not by ear.
- **Anything on a phone.** The layouts pass the audit at phone sizes; nothing has been played on one.
- **Whether a rare break reads as made or as a fault.** The plan's own test is to show it without saying what it is.
