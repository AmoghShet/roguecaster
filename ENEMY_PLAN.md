# Roguecaster: hostiles plan

Written 2026-12-09 from a brainstorm with the owner. **Status: a plan. Nothing here is built.** Sections 2 and 3 are agreed; sections 4 and 5 are proposals that need the owner's yes, and section 8 lists the decisions.

## 1. Why touch the hostiles at all

Measured on the published game (four seeds, each wave's roster counted):

| Wave | Hostiles | Elites | Health against wave 1 | Damage | Speed |
|---|---|---|---|---|---|
| 6 | 12 to 16 | 1 | 1.8 | 1.6 | 1.1 |
| 10 | 21 to 22 | 3 | 2.4 | 2.0 | 1.2 |
| 15 | 31 | 6 | 3.2 | 2.5 | 1.3 |
| 20 | 31 | 8 | 4.0 | 3.1 | 1.4 |
| 30 | 31 | 13 | 5.6 | 4.2 | 1.6 |
| 40 | 31 | 18 | 7.2 | 5.3 | 1.8 |

- **The roster freezes at wave 15.** Every type is at its cap from then on: 10 Scouts, 8 Brutes, 4 Spitters, 3 Skulkers, and 2 each of Relay, Bulwark and Seeder. The threat budget keeps rising and is simply not spent (52 of 65 at wave 20, 52 of 123 at wave 40).
- **After that, only numbers grow**: health, damage, speed, and how many are elite. There are three elite modifiers for what becomes half the wave.
- **This is where V3's content begins** (the Vault at 15, mixed ground at 20), and it makes the weapons that kill outright (katana, lance) better every wave while everything that deals damage gets worse.

So the work below is aimed at the late game, not at the seven chassis, four of which are left exactly as they are.

## 2. Three small changes (agreed)

Each follows the Relay's daze: a cause the player can read, and a consequence the player can use.

| Chassis | Change | Why |
|---|---|---|
| Seeder | Its pod slows hostiles as it slows the frame (it still burns only the frame). | Vents and mortar patches already treat both sides alike. A pack can be kited through the Seeder's own pod. |
| Spitter | Killed during its wind-up, its shot bursts where it stands: hostiles within about a cell are staggered. | Its Archive card already says "delete it before the cast lands". This pays for doing it. |
| Bulwark | While dazed (a shock grenade, a Relay's death) it cannot brace. | Today a dazed Bulwark still turns away 72% of what hits its front, so the shock does little to it. |

Scout, Brute, Skulker and Relay: no change. Hostiles do not flee: a pack that runs has to be chased, and the daze already pays for the kill.

Size: small, one pass. Each needs its own picture (the pod's effect on a hostile, the burst, the dropped brace).

## 3. Two new elite modifiers (agreed)

| Modifier | What it does | Its price | From wave |
|---|---|---|---|
| Siegebound | Cannot be dazed, staggered or knocked back. | 12% slower. | 12 |
| Splitfeed | When it dies, a plain Scout is cast in where it stood, after a short cast-in. | None needed: the Scout pays marks and counts toward the grenade belt like any other. | 14 |

- **Who can carry them.** Siegebound: Brute, Bulwark, Seeder. Splitfeed: Brute, Spitter, Skulker. Never a Scout (it would split into itself) or a Relay.
- **How they are dealt.** The number of elites a wave has does not change. From its wave, an elite that could carry a new modifier takes it three times in ten in place of the one it drew.
- **Shrouded is dropped.** The owner's objection: a hostile hidden from the map is a chore to hunt once it is the last one. Today every hostile is on the map and a stuck one is moved; hiding one would undo that.

Size: medium. Each needs a trim on the rig so it reads at a glance, as the three existing ones do.

## 4. The Shunt (proposed)

**What it is for.** Holding a doorway or a hallway with a wall at your back is the safe play today, and the lance makes it safer. The Shunt is the hostile that comes out of the wall you were relying on.

**Where it bites.** In ground with walls: the Foundry's halls, the Vault's spokes, annexes cast as halls. In the open Quench Hall it never has a wall to use and is a plain melee chassis. That is on purpose (see 6).

### How it works

1. It walks toward the frame like any melee chassis.
2. **When it may recast:** it is within about six cells of the frame in a straight line, and the walk to the frame is more than twice that. The path field every hostile already follows gives the walking distance, so this costs nothing new.
3. **It plants** and breaks up over 1.2 s. It stands still for that time and can be killed if it can be seen.
4. **The mark.** At the same moment a landing mark appears: the floor outline a wave uses when it is cast in. A sound comes from its direction and a marker on the edge of the view points at it, because it is usually behind the frame.
5. **It lands** on the mark. The mark does not follow the frame: a player who has moved finds it landing in empty hallway.
6. **Still hot.** For one second after landing it takes three times the damage, and for the first 0.6 s it cannot strike. Turning round and shooting it is the intended answer and is paid for.

### Where the mark goes, and narrow hallways

The mark is put on a floor cell that is two or three cells' walk from the frame, outside the 120 degrees it is facing, dry, and empty. Of those, the one most nearly behind the frame.

| The frame is | The mark goes |
|---|---|
| In a straight hallway one cell wide | Two or three cells behind it, in the hallway. |
| At a T, watching one arm | In whichever of the other two openings is most nearly behind it. |
| At a T, standing in the stem and watching the junction | Behind it, in the stem. |
| Backed into a dead end, or with one cell or less behind it | Nowhere. There is no cell to mark, so the Shunt cannot recast and walks in with the rest. |
| On open floor | It never recasts there (rule 2 is never met). |

A dead end is therefore safe from the Shunt. It is also the worst place to be for a Seeder's pod, which cannot be walked out of, so it is not a free answer.

In a hallway one cell wide the frame cannot step aside, which is what makes "still hot" necessary: from the mark appearing to the end of the soft second is 2.2 s, enough to turn with the keyboard (1.3 s for a half turn) and fire twice. At wave 17 a Shunt has about 150 health; two rifle shots at triple damage are 156.

### Why it should not break anything

- **The map does not change.** No wall is cut. It uses the cast-in the game already has for waves, which the HUD count and the end of a wave already allow for.
- **Limits.** One at wave 17, two from wave 20. One recast in progress at a time. Eight seconds before the same Shunt may try again. Never while the frame is held by an Arrestor's ring. A dazed Shunt cannot recast.
- **It can only land** on open, dry floor at least a cell and a half from the frame.

### Numbers to start from

Health 42, speed 2.0, damage 14, a melee strike like the Skulker's. Never elite at first.

### Answers the player has

Move (the mark does not follow). Turn and kill it while it is hot. Throw a frag onto the mark. Shock it before it plants. Kill it while it is planted, where it can be seen.

## 5. The Arrestor (proposed)

**What it is for.** The other safe play is to keep backing away across open floor, and the strongest build (the unbreakable katana) kills anything that walks up to it. The Arrestor does not touch a weapon. It stops the frame leaving.

**Where it bites.** On open ground: Quench Hall, the Vault's ring, the shore of Slag Deep. Among walls a step round a corner breaks its line of sight, so in the Foundry's halls it is weak. The opposite of the Shunt, on purpose (see 6).

### How it works

1. **It keeps its distance.** It holds five to seven cells from the frame with a line of sight, backing off if approached, as a Spitter does. It has no attack of its own.
2. **The throw (1.2 s).** It plants. A ring of light appears on the floor around the frame, three cells out and closing to two, and it follows the frame while it closes. A line of light runs from the Arrestor to the ring.
3. **Stopping the throw.** Any one of: step out of its line of sight (a pillar, a corner, a doorway); hurt it for a quarter of its health; daze it; kill it. A throw that fails costs it six seconds before it may try again.
4. **The hold (4 s).** The ring stops where it closed, two cells in radius. Inside it the frame moves, fires, cuts and throws as it likes. It cannot cross the edge, which is a visible wall of light that pushes back; it does no damage. Hostiles cross it freely. The Arrestor stands still at the end of its line for as long as it holds.
5. **Ending it.** Four seconds pass; or the Arrestor is dazed (the ring drops); or it is killed.
6. **Killed while holding,** the ring discharges inward: every hostile inside it is dazed for 2.5 s. They came in after the frame, and now they are the ones held.

### What keeps it from being a nuisance

- The frame keeps every weapon and all its movement inside the ring.
- One ring at a time, whoever throws it. Four seconds at most. After any ring ends the frame cannot be ringed for three seconds.
- It is never thrown while the frame stands in slag, and never when the frame is already in a dead end.
- Every stage has a tell that can be seen: the closing ring, the line, the wall.
- There are four ways to stop the throw and two ways to end the hold.

### What it asks of a build

- **Katana and nothing else:** cannot reach a Spitter outside the ring or the Arrestor itself. This is the hostile that makes the second weapon and the belt matter.
- **Rifle:** shoot the Arrestor. A quarter of its health stops the throw: three shots at wave 22, which is all a 1.2 s throw leaves time for. This number is the first to tune.
- **Lance:** wound up toward it, the line kills it outright; a wind-up is 0.7 s against a 1.2 s throw.
- **Grenades:** a frag reaches it. A shock on it drops the ring.

### Numbers to start from

Health 58, speed 1.5, no damage. One at wave 22, two from wave 28. Never elite at first.

### The risk

Being held in place in first person can feel like an invisible wall even when the wall is visible, more so on a phone. It needs the owner's hands before any number here is trusted. If it does not survive that, the fallback is a ring that slows the frame to a crawl at its edge instead of stopping it.

## 6. How the two fit together

| | Shunt | Arrestor |
|---|---|---|
| Punishes | Standing still with a wall at your back | Backing away across open floor |
| Strong in | Halls and doorways | Open halls |
| Weak in | Open halls (it never recasts) | Halls (a corner breaks its line) |
| The answer | Move, or turn and kill it while it is hot | Break its line, or hurt it |
| Killing it at the right moment | It is soft for a second after landing | Its ring dazes what is inside |

Wherever the player chooses to fight, one of them has teeth, and neither has both. They cannot stack: a Shunt may not begin a recast while a ring is up.

## 7. How they enter a wave

- **By schedule, not by budget.** The first game's roster tables are pinned by the comparison tests and are not edited. The new chassis are added after the roster is drawn: a Shunt at wave 17 and two from wave 20; an Arrestor at wave 22 and two from wave 28. The roster's own cap of 36 has room for them (31 today).
- **The order stays known.** Scout and Brute, then one chassis a wave to the Seeder at 6, then the Shunt at 17 and the Arrestor at 22. No new thing arrives on the wave of another: the Vault opens at 15, mixed ground begins at 20.
- **Their own table.** The archetypes, like the armaments, live in V3's data file, and none of it exists with `sim.v3.classic` on.

## 8. Decisions for the owner

1. **The waves.** Shunt at 17 and Arrestor at 22, or later still?
2. **A dead end is safe from the Shunt.** Accept, or should it land in front of the frame there, ahead of the queue?
3. **"Still hot".** Triple damage for a second after a Shunt lands. Without it a hallway one cell wide is a death trap at wave 17; with it, turning round is always worth it.
4. **The Arrestor's ring.** Two cells in radius for four seconds, following the frame while it closes.
5. **New elites replace, three times in ten,** and do not add to the count of elites.
6. **The names** Shunt and Arrestor.

## 9. Order of work

1. **Section 2 and section 3** in one pass. Small, and playable the same day.
2. **Sketches of both chassis** before any rig is built: how each stands, how a Shunt breaks up and lands, how an Arrestor plants and throws. The standing rule for anything with a pose.
3. **The Shunt:** its rule and landing, the mark and edge marker, the rig, three sounds, its Archive file, a first-time note, the code `shunt` to cast one in at any wave.
4. **The Arrestor:** its rule and the ring, the ring's wall and line in the world and on the map, the rig, sounds, Archive file, first-time note, the code `arrestor`.

After each: the sixteen suites and a new one for hostiles, the interface audit, photographs of every new tell at desk and phone size.

## 10. What cannot be checked here

- The scripted player dies by wave 8 to 10 whatever it owns, so it says nothing about waves 17 and later. An unkillable scripted run can show that no wave gets stuck; it cannot say whether a Shunt in a hallway is fair.
- Fairness, the feel of the ring, every sound, and a real phone are the owner's to judge. The two codes exist so that can be done at wave 1.

## 11. Not changing

- The seven chassis' numbers, the order they are introduced in, and their caps.
- The first game's tables and the four suites that compare against it.
- Three sockets. Where a wave arrives. The districts' waves.
