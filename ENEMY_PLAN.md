# Roguecaster: hostiles plan

Written 2026-12-09 from a brainstorm with the owner. **Status: built on the `v3` branch the same day; not on the live site.** Sections 1 to 9 are the plan as agreed. Section 10 is what was built, the calls made where the plan was silent, and what is still the owner's to judge.

Dropped along the way, by the owner: **Shrouded** (an elite hidden from the map: a chore to hunt once it is the last one) and **the Shunt** (a chassis that recast itself through a wall to land behind the frame: "not convinced"). With the Shunt gone, nothing new answers holding a doorway with a wall at your back; that stays as safe as it is today.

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
| Siegebound | Cannot be dazed, staggered or knocked back. | 12% slower. | 9 |
| Splitfeed | When it dies, a plain Scout is cast in where it stood, after a short cast-in. | None needed: the Scout pays marks and counts toward the grenade belt like any other. | 17 |

- **Who can carry them.** Siegebound: Brute, Bulwark, Seeder. Splitfeed: Brute, Spitter, Skulker. Never a Scout (it would split into itself) or a Relay.
- **How they are dealt.** The number of elites a wave has does not change. From its wave, an elite that could carry a new modifier takes it three times in ten in place of the one it drew.
- **Their waves** are spaced round everything else that arrives (see 5): Siegebound in the quiet wave before Slag Deep, Splitfeed once the roster has stopped growing, where an extra body matters most.

Size: medium. Each needs a trim on the rig so it reads at a glance, as the three existing ones do.

## 4. The Arrestor

**What it is for.** The other safe play is to keep backing away across open floor, and the strongest build (the unbreakable katana) kills anything that walks up to it. The Arrestor does not touch a weapon. It stops the frame leaving.

**Where it bites.** On open ground: Quench Hall, the Vault's ring, the shore of Slag Deep. Among walls a step round a corner breaks its line of sight, so in the Foundry's halls it is weak. Where the player chooses to fight decides how much it matters.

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
- It is never thrown while the frame stands in slag.
- Every stage has a tell that can be seen: the closing ring, the line, the wall.
- There are four ways to stop the throw and two ways to end the hold.

### What it asks of a build

- **Katana and nothing else:** cannot reach a Spitter outside the ring or the Arrestor itself. This is the hostile that makes the second weapon and the belt matter.
- **Rifle:** shoot the Arrestor. A quarter of its health stops the throw: two shots at wave 12, three by wave 20, which is all a 1.2 s throw leaves time for. This number is the first to tune.
- **Lance:** wound up toward it, the line kills it outright; a wind-up is 0.7 s against a 1.2 s throw.
- **Grenades:** a frag reaches it. A shock on it drops the ring.

### Numbers to start from

Health 58, speed 1.5, no damage. One from wave 12, two from wave 20. Never elite at first.

### The risk

Being held in place in first person can feel like an invisible wall even when the wall is visible, more so on a phone. It needs the owner's hands before any number here is trusted. If it does not survive that, the fallback is a ring that slows the frame to a crawl at its edge instead of stopping it.

## 5. When it arrives

**Wave 12: one Arrestor. Two from wave 20.**

| Wave | What is new |
|---|---|
| 1 to 6 | The seven chassis, one a wave |
| 7 | Directives |
| 8 | The first annex; the katana may be offered |
| 9 | Siegebound elites |
| 10 | Slag Deep opens |
| **12** | **The Arrestor** |
| 15 | The Synod Vault opens; directives may stack |
| 17 | Splitfeed elites |
| 20 | Mixed ground; an annex every wave; a second Arrestor |

Why 12 and not 17:

- **It needs open floor to matter,** so not before Quench Hall is fully open (wave 9).
- **It should be met where a mistake can be survived.** Being held for four seconds at wave 12 means about 26 hostiles hitting 2.2 times as hard as at wave 1. At wave 17 it is 31 hostiles at 2.8 times: a first meeting there teaches nothing because it ends the run.
- **Stopping the throw is easier earlier.** A quarter of its health is two rifle shots at wave 12, with room to miss one; by wave 20 it is three, with none.
- **Waves 11 to 14 have nothing new today,** while 15 already brings the Vault and stacked directives. No new thing arrives on the wave of another.
- **Why not earlier.** Wave 9 is the one breath between the first annex and Slag Deep, and a player there may not yet hold a second weapon or a grenade, which are two of the answers.

How it gets into a wave: by schedule, not by budget. The first game's roster tables are pinned by the comparison tests and are not edited; the Arrestor is added after the roster is drawn. Its archetype, like the armaments, lives in V3's data file, and it does not exist with `sim.v3.classic` on. It is announced like any new chassis ("new hostile sighted").

## 6. Decisions for the owner

1. **The wave.** The Arrestor at 12, a second from 20.
2. **The ring.** Two cells in radius for four seconds, following the frame while it closes.
3. **The elites' waves.** Siegebound from 9, Splitfeed from 17.
4. **New elites replace, three times in ten,** and do not add to the count of elites.
5. **The name** Arrestor.

## 7. Order of work

1. **Section 2 and section 3** in one pass. Small, and playable the same day.
2. **A sketch of the Arrestor** before any rig is built: how it stands, how it plants and throws, what the ring and its line look like. The standing rule for anything with a pose.
3. **The Arrestor:** its rule and the ring, the ring's wall and line in the world and on the map, the rig, sounds, its Archive file, a first-time note in plain words, and the code `arrestor` to cast one in at any wave.

After each: the sixteen suites and a new one for hostiles, the interface audit, photographs of every new tell at desk and phone size.

## 8. What cannot be checked here

- The scripted player dies by wave 8 to 10 whatever it owns, so it says almost nothing about wave 12 and later. An unkillable scripted run can show that no wave gets stuck; it cannot say whether the ring is fair.
- Fairness, the feel of the ring, every sound, and a real phone are the owner's to judge. The code exists so that can be done at wave 1.

## 9. Not changing

- The seven chassis' numbers, the order they are introduced in, and their caps.
- The first game's tables and the four suites that compare against it.
- Three sockets. Where a wave arrives. The districts' waves.

## 10. As built (2026-12-09)

Everything in sections 2 to 5 is in the game on the `v3` branch, with the numbers given there. The rules are in `js/sim/hostiles.js`, the numbers and words in `js/data/v3.js`, and `tests/hostiles.test.js` checks each line of this plan (202 checks). None of it exists with `sim.v3.classic` on, and the four suites that compare with the first game pass unchanged.

### What each piece looks and sounds like

| Piece | Seen | Heard |
|---|---|---|
| Seeder's pod on a hostile | Sparks in the pod's colour at its feet while it wades | |
| Spitter's cook-off | A flash, a ring on the floor, an arc to each hostile it dazes; "Cast cooked off. N hostiles dazed." | A pop and a spit of charge |
| Dazed Bulwark | Its shield comes down for as long as it is dazed | |
| Siegebound | Pale trim, a steel skirt, spikes at the feet | |
| Splitfeed | Green trim, a glowing drum on its back; its Scout is cast in on a mark, as a wave is | |
| The Arrestor | A thin walker with a mast and a hoop on top. Throwing, it plants and tips the hoop at the frame | |
| The throw | A ring on the floor closing on a fainter mark, and a line from the hoop to it | A whine that climbs for 1.2 s |
| A broken throw | Sparks off the hoop; "The throw is broken." | A cut-off and static |
| The hold | A low wall of posts with a rim, sinking as the four seconds run out; the edge of the view glows blue, brighter while the frame pushes on the wall; "The ring has closed. You are held." | A clamp, then a hum; a dull buzz on each push |
| The discharge | A flash, rings on the floor, an arc from the wall to each hostile; "Ring discharged. N hostiles dazed." | A crack over a low boom |
| On the map | The ring as a circle (broken while it closes) and a line to its Arrestor | |

### Calls made where the plan was silent

- **Immunity follows only a ring that closed.** A throw that fails costs its Arrestor six seconds and gives the frame nothing. After a full hold the Arrestor also waits six seconds.
- **Slag stops a throw at both ends.** No ring is thrown while the frame stands in slag, and one that would close on a frame standing in slag fails instead. That makes stepping into slag a fifth way to break a throw, at slag's price.
- **Line of sight has a fifth of a second's grace,** so clipping a pillar's edge for one tick does not count as breaking it.
- **Hurt counts from the start of the throw.** Damage done earlier does not carry over.
- **The wall is knee-high, not head-high.** A rim at eye level drew a band across the whole view and hid what was walking in. The frame is stopped a body's width inside it, slides along it where there is floor, and is put back where it last stood where there is not.
- **No plate on the HUD for the hold.** The wall counts it down by sinking, and the view's edge shows it.
- **An elite that takes a new modifier is built again from its chassis,** so nothing of the modifier it first drew is left on it.
- **Two Splitfeeds dying together land their Scouts together,** no sooner than 0.8 s after the second.
- **The Arrestor is never the Hunter** (a chassis that is never elite is never chosen), and the `purge` code also takes the Scouts a Splitfeed leaves.
- **The Arrestor closes its own ring on itself if rushed.** It throws at any distance inside seven cells, so a frame that charges it is usually within two cells when the ring closes, with the Arrestor inside.

### Teaching and the Archive

- First-time notes, in plain words: the first ring thrown, the first ring that closes, the first wave with a Siegebound, the first with a Splitfeed. All four are in How To Play under "Enemies".
- The Archive's Hostiles tab has the Arrestor's file (an outline until one has been in a wave), a line added to the Spitter's, Bulwark's and Seeder's files, and a new group, Elite Modifiers, with all five.
- The code `arrestor` casts one into the wave at hand.

### Measured with the scripted player

Six seeded runs to wave 21 with a frame that cannot break (the scripted player does not know what an Arrestor is: it neither hunts it nor hides from it, so this is the ring at its most effective).

| Wave | Seconds | Throws | Rings that closed | Share of the wave spent held | How long an Arrestor lived |
|---|---|---|---|---|---|
| 12 | 77 | 3.5 | 1.7 | 7% | 52 s |
| 14 | 97 | 5.0 | 4.0 | 16% | 69 s |
| 16 | 100 | 5.2 | 4.0 | 15% | 68 s |
| 18 | 111 | 4.0 | 3.0 | 9% | 57 s |
| 20 (two Arrestors) | 109 | 10.3 | 7.0 | 24% | 76 s |
| 21 | 154 | 8.7 | 6.5 | 16% | 78 s |

- **No wave got stuck.** An Arrestor left as the last hostile did not drag a wave out (under a second on average, four seconds at wave 20).
- **Most throws that fail, fail on line of sight** (86 of 105): the scripted player breaks it by accident, moving among walls. A person doing it on purpose will break more.
- **Pressure.** Ten runs with everything owned and a frame kept at full health took 1,446 damage in wave 12 against 1,583 before this work, and 4,240 against 3,705 in wave 15: more from wave 13 on, as intended, and no cliff. Ten seeds against forty, so read the direction and not the figures (`balance/hostiles-pressure.md`, `balance/v3-m9-pressure.md`).
- **Two Arrestors hold a careless frame a quarter of the time.** That is the figure to watch when wave 20 is played by hand; the levers are the three seconds of immunity and the six seconds an Arrestor waits.

### Not verified, and the owner's to judge

- **Whether the ring is fair.** The scripted player cannot say. This is the number-one thing to try by hand: type `arrestor` on wave 1, then again around wave 12.
- **The look of the Arrestor.** It was built without a sketch first, against the standing rule, because the instruction was to build everything; it is the owner's to redo.
- **All seven new sounds,** which are synthesised and unheard.
- **A phone.** The hold's wall and edge glow were photographed at phone size, not played.
- **The fallback** (a ring that slows to a crawl instead of stopping) is not built. It is a small change in `holdFrame` if the hold does not survive play.
