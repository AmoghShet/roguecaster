# Overhead view: what the research changes

Written 2026-12-17, overnight, from reports `research/04-overhead-view-camera-and-controls.md` and `research/05-overhead-movement-and-attacks.md`. The owner's brief: take what serves the game, leave what does not, build it without changing anything about first person, in keeping with the pillars and tone, and have a test build ready by morning.

Status of each item is at the end (section 6), filled in as the night goes.

## 1. What the two reports say, in six lines

1. **The camera is right and should stay.** Fixed 45 degree turn, no rotation or zoom, rigid follow, bright rooms, the chest-height aim plane, no dodge: each has sourced reasons (04, "Keep as they are").
2. **Corridors are the weak spot.** At 38 degrees a wall hides the whole floor of a one-cell corridor. The cut circle shows about 1.2 cells each way, which a Scout crosses in half a second. First person sees down that corridor; the overhead view does not (04, recommendation 1).
3. **Three hostiles attack from outside the picture.** The Sighter (7 to 12 cells), the Ram (9) and the Arrestor (5 to 7) start their attacks beyond what the picture shows (7.3 cells up, 3.5 down, 5.3 to a side). Being hit from off the picture is the best-evidenced unfairness complaint in the genre (04, 6.2; 05, A1).
4. **Some marks say less than the truth.** A Brute's wind-up ring shrinks onto its body while its hit lands 1.34 cells out. Grenades show no landing point. The knife's drawn swing is half its real reach (05, A2 to A4).
5. **Phones have no precedent for turning with a wheel or drag.** Every touch game surveyed points with a stick (04, 4.6 to 4.9).
6. **The view is probably easier than first person, for one reason above all:** backing away while firing is free and the ground behind is in view. By the game's own melee rule a chaser cannot hit a player running straight away (05, 5.3). Neither report says how much easier; both say measure first.

## 2. The rule every change follows

- **Nothing is read, drawn or decided differently unless the view is overhead.** Sim changes sit behind `sim.overhead`; render changes sit in code only the overhead view runs, or behind the same switch.
- **Shared shaders are not edited for an overhead effect** unless the first-person picture test passes afterward. One edit this week moved first-person pixels by adding a branch to a shared vertex shader.
- **The check is the same as every step so far:** the first-person picture at three fixed seeds is byte-identical before and after; every node suite passes; the audit is clean, including the upright checks run without pointer lock.
- **Show before changing a rule.** Where a report offers a way to show something and a way to change a rule, the showing is built first. One rule change is taken (F1 below) and it is named as such.

## 3. What is taken

### A. See what the figure can see

| | Change | Why it belongs | Source |
|---|---|---|---|
| A1 | In a corridor, the wall between the lens and the figure is cut along the straight run of floor the figure stands in, not only in a circle round it. In a room nothing changes. | It shows what a first-person eye sees down the hall and no more: side passages stay hidden. Without it the first district is played through a keyhole. | 04 rec. 1 |
| A2 | A hostile's attack line (the Ram's lane, the Sighter's line, the Skulker's lunge) and the figure's own line of aim show through walls, in the pass that already shows an attacking hostile through them. | The owner's rule is that an attack is never the thing a wall hides. Today the attacker is shown and its line is not. | 04 rec. 1; 05 A1 |

### B. Attacks begun off the picture

| | Change | Why it belongs | Source |
|---|---|---|---|
| B1 | The Sighter's line is drawn wide enough to read from seventeen cells. While one aims, a ring in its colour closes on the figure and snaps at the lock. | The line is 2 to 3 pixels today, from a hostile the picture never shows. The answer to a Sighter (cross the line, or fire back along it) needs the line. | 05 A1 |
| B2 | A pointer at the picture's edge toward each hostile that is attacking the figure from off the picture, in that attack's colour. | Says where, which the edge bands cannot. Only for attackers, so it is quiet most of the time. | 05 A1; 04 5.4 |
| B3 | The readout counts hits by whether the attacker was on the picture when its wind-up began. | The decision the reports leave open (should those three hostiles be changed for this view) needs this number. | 04 rec. 3(a) |

### C. Marks that tell the truth

| | Change | Why it belongs | Source |
|---|---|---|---|
| C1 | A Brute's or Bulwark's wind-up ring settles where its hit really lands. The Scout's and Mite's stay small. | The slow swings can be walked out of, so the mark is honest. The fast ones cannot be reacted to, and a mark would promise an escape that does not exist. | 05 A4 |
| C2 | A knife swing or katana cut flashes the sector it really tests, at its real reach. | Reach is learned from the drawn swing, and the drawn swing is first person's, which is not to scale from above. | 05 A3 |
| C3 | The line of aim dims past the first hostile a shot would stop at. The shotgun's edges fade as its damage falls off. The lance's wind-up draws two guides that close on the line. | Each makes the line say what the shot will do. No new marks. | 04 rec. 9; 05 A6 |
| C4 | A grenade shows where it will land, with its blast, while its key is held, and is thrown on release. | Every sourced lobbed weapon is placed or shown. The self-damage stays and becomes readable, which is the game's "every gain has a price". | 05 A2 |

### D. Framing

| | Change | Why it belongs | Source |
|---|---|---|---|
| D1 | The lens looks at a point one cell down the picture from the figure: 6.3 cells of floor above it and 4.5 below, in place of 7.3 and 3.5. | The pitch gives half the warning from the bottom edge. One cell is the report's starting value. It is my call to take it unmeasured: the lopsidedness is arithmetic, and the cost if wrong is one number. | 04 rec. 5 |

### E. Phone

| | Change | Why it belongs | Source |
|---|---|---|---|
| E1 | Fire is an aim stick. Hold Fire and push the thumb the way the shot should go on the picture; the figure points there. The rifle fires as it aims. A weapon that fires once fires when the thumb lifts. The wheel and the drag still turn. | Pointing with a stick is the one thing every touch game surveyed does. This adds it without a new control or a new layout, so first person's pad is untouched. | 04 rec. 2, in part |

### F. One rule change, overhead only

| | Change | Why it belongs | Source |
|---|---|---|---|
| F1 | With a mouse, a grenade or mortar shell lands at the cursor's distance along the aim, no farther than it flies today and short of the first wall. With keys or a phone it lands where it does today. | Six cells sideways or downward is off the picture: the player cannot see where their own grenade lands. This is the genre's norm. It does make the tool more precise, so the view gets a little easier; flight time and self-damage are kept. **Flagged for the owner.** | 05 B2 |

## 4. What is not taken, and why

**Needs the owner's word (each touches a ruling or a pillar):**

- **Hiding hostiles by the figure's line of sight** (04 rec. 4). The strongest precedent for tension from above, and it would make "walls still hide things" true in rooms as well as corridors. But it is sight masking, which the plan leaves out, and the owner ruled for bright rooms. Worth a decision once the view has been played.
- **Aim help** of any kind: snapping the aim to the hostile under the cursor (04 rec. 6), a narrow shown snap for keys and touch (04 rec. 7), a wider hit circle on phones (05 B4), turning to the nearest hostile for the knife (05 B3). The mildest of them only resolves what the player meant, and the reports make a fair case, but "do not empower the player too much" is the owner's line to move.
- **Changing hostiles for this view** (04 rec. 3(b)): letting the Sighter and Ram start an attack only when on the picture. Wait for B3's numbers.
- **A second colour for the player's marks** (04 rec. 9, 11). The line of aim is ember, as the figure is; on the first district's orange floor a different colour would read better. It is the figure's approved look.

**Waits for measurement (the reports say so themselves):**

- **Slowing the figure while it fires** (05 B1). The one lever with shipped code behind it for the free retreat, and it fits the pillars: a price on a gain. The number is a guess, and it should answer a measured problem.
- **Friction on weapons, or separate wave tuning** (04 rec. 12; 05). Only if the view measures easier.
- **The Shade** (04 rec. 14). Its rule works from above but costs aim by input. Measure first.

**Not now:**

- **A second stick on the pad** (04 rec. 2). E1 gives stick aim on Fire with no new layout. A full second stick, and hold-and-drag grenades on a phone, follow if E1 plays well.
- **Keys that set the facing in eight directions** (04 rec. 8). The owner asked for first person's keys. The report found no precedent for turn keys either way; test the alternative later.
- **A shake setting** (04 rec. 10). Right, and cheap, but it is a row on a settings page both views share.
- **A wider picture on upright phones** (04 rec. 13). Touches "no zoom".

**Rejected, with the reports:**

- A dodge or dash: where makers explain one, enemies were rebuilt for it, and it makes the easier view easier.
- A steeper pitch, rotation, zoom, smoothing: each reverses a ruling or has sourced costs. The steeper pitch is the fallback if A1 fails.
- Darkness or a light on the figure: the owner rejected it, and the sources split.
- Tap to fire at the nearest hostile, auto-fire, a hidden pull: they pick the target or the moment.
- Lower walls, or outlines of every hostile through every wall: both end "walls still hide things".
- More hostiles as the answer to an easier view: the nearest thing to a power fantasy.

## 5. What to measure once it is played

Predictions, written before play, so the results can disagree:

| | Prediction | Read from |
|---|---|---|
| R1 | Most hits from attackers that were off the picture at wind-up come from the Sighter and the Ram. | B3's count in the readout |
| R2 | After A1 and A2, corridor deaths from above are no higher than first person's on the same seeds. | Five runs each view |
| R3 | The view is still about two waves easier on a desk, and not easier on a phone. | Wave reached, desk and phone counted apart |
| R4 | With E1, facing a hostile behind the figure takes under a second on a phone. | By feel first; a timer if it is close |

If R3 holds on a desk, the next change is the slow while firing (05 B1), starting at 0.8.

## 6. Status

Filled in as built. "Checked" means: first person byte-identical at three seeds, suites pass, and the change seen in a picture or a harness check.

| | Built | Checked | Note |
|---|---|---|---|
| A1 | yes | yes | Corridor seen before and after on seed 9. The run eases open over about a third of a second. |
| A2 | yes | yes | Through a wall a line shows as its outline, a hollow dash. |
| B1 | yes | yes | Sighter staged aiming from off the picture and from behind walls. |
| B2 | yes | yes | A chevron on the floor by the figure, not at the picture's edge: the HUD's plates sit in the corners, and the eye is on the figure. |
| B3 | yes | sim events only | Last line of the readout from overhead. Not yet seen counting in a real run. |
| C1 | yes | yes | Brute and Bulwark (0.4 s of wind-up or more). |
| C2 | yes | yes | An arc at the blade's reach, for a fifth of a second. |
| C3 | yes | yes | The lance's guides were built but not pictured. |
| C4 | yes | yes | F and G on a desk, Frag and Shock on a phone: hold shows, release throws. |
| D1 | yes | yes | One cell. Unmeasured, as the plan says. |
| E1 | yes | harness | Six new upright checks pass. Not felt on a real phone: that is the owner's to judge. |
| F1 | yes | yes | Eleven sim checks. First person's throw is the old arithmetic exactly. |
