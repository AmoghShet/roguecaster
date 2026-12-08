# Roguecaster V3: playtest plan, round 3

Written 2026-12-09 from the owner's notes while playing the `v3` branch to wave 19. **Status: built, and published with v3.0 on 2026-12-09. Section 6 says what each item became and where it differs from what is written here.** Sections 1 to 5 are the plan as it was approved, kept as written. The whole game as shipped is in `V3_PLAN.md` section 13.

## 1. Answers to what you asked

| You asked | Answer |
|---|---|
| A shotgun offer replaced my katana without asking | I could not reproduce it with a katana held: the rules ask which weapon to give up. What matches your report is a katana that had already broken, which leaves its slot empty, so the shotgun simply fills it. A break is too easy to miss today. See A5. |
| A Relay directive five rounds running | By design today: with directives owned, every wave from 7 has one, and every wave from 15 has two. That is too often. See A6. |
| Do older districts keep growing when a new one opens? | No. Each district grows only during its own five waves (5 to 9, 10 to 14, 15 to 19). See C. |
| Are the doors in the Synod Vault openable? | No. They are a wall panel with an arched niche and a lamp, and they read as doors. See A9. |
| The Vault does not seem to expand | It does: 87 floor cells at wave 15, 368 by wave 19. But nothing tells you, and the new ground opens away from where you stand. See A10. |
| Where are the mixed sections at wave 19+? | Not built. Melding was a proposal you liked; it was never approved to build. After wave 19 the map stops changing. See C. |
| Is there any slowdown in slag? | Yes: you are 20% slower and hostiles 25% slower. Both are too small to feel and nothing on screen shows them. See A8. |

## 2. What to change

Sizes: S is under an hour, M is a few hours, L is a milestone of its own.

### A. Fixes and tuning

| | You said | Change | Size |
|---|---|---|---|
| A1 | P should not pause | Remove P. Esc and the touch pause button stay. | S |
| A2 | With the katana drawn, an edge should take 30 seconds | Edge returns one cut every 10 s while put away (as now) and one every 30 s while in hand (new; today it does not return at all in hand). | S |
| A3 | 10% more speed with the katana | 15% becomes 25%. | S |
| A4 | I should be able to swing much faster | Time between cuts 0.5 s becomes 0.2 s, and the cut animations shorten to fit (done with B2). This makes breaking it by getting carried away much easier, which is the point. | S |
| A5 | Shotgun replaced my katana | Make a break unmistakable (with B2): a "Katana broken" banner, its own sound, and the weapon plate showing slot 2 as empty. Also, when both slots are full, no slot is pre-selected, so a second confirm press cannot pick one for you. Add a test that drives the real refit screen. | S |
| A6 | A directive every round | See decision 2. | S |
| A7 | Learned ground needs its own icon | Its own plate beside the wave strip, separate from the directive tag: an icon, the district's name and "+10%". | S |
| A8 | Slag slowdown is not noticeable | Make it felt, not only bigger. Numbers in decision 3. On screen: sparks at the feet of anything wading, hostiles' legs glowing while in it, a "Slag" marker and a heat shimmer along the bottom of the view while you are in it, and a wading sound. | M |
| A9 | Are the Vault's doors openable? | Redraw the niche panel so it cannot be read as a door: a shallow lamp alcove at head height with no arch to the floor. | S |
| A10 | I do not see districts expand | When any district opens a slice: a banner ("Synod Vault widens"), the new cells flash on the map, and the walls that go are the ones nearest you first (they already sink; today that is often out of sight). | S |

### B. Feel passes

| | You said | Change | Size |
|---|---|---|---|
| B1 | The Hunter alert should be far more menacing | When a Hunter wave lands: a full-width red warning band with its own sound, and the screen edge pulsing while it lives. The Hunter itself looks unlike anything else: larger, black-and-red plating, embers trailing off it, and a line to it on the map. Its directive screen gets the same red treatment. See decision 1. | M |
| B2 | The katana sweep is too small; it looks like twisting. Go fully off screen. Show which sweep it is on the model | Every cut starts wholly off one side of the view and ends wholly off the other, the blade still keeping its angle and dropping as agreed. The blade shows the edge left: cold steel at full edge, glowing a third of the way after one cut, two thirds after two, and white-hot and cracked along its length with one cut left. Four marks on the guard go out one by one. | M |
| B3 | The Relay stun should be larger, with a visible animation | 2.5 s becomes 4 s: the first 1.2 s a full stagger where they stop, then a crawl. On screen: an arc from the dying Relay to each hostile it fed, sparks and dimmed eyes on them for as long as they are dazed, and a ring across the floor. Its own sound. | M |
| B4 | Grenades have no oomph and no screen shake | The blast gets a white flash, a shock ring across the floor, debris and smoke, a strong shake that falls off with distance (today's is almost nothing), a short freeze when it kills, and a heavier sound. The shock grenade gets a blue flash and arcs jumping between what it catches. The throw gets an arc trail and a release sound. See decision 4. | M |

### C. Ground that never stops growing

Today the map grows in waves 1 to 3 and 5 to 19, each district only during its own five waves, and then stops. You want every district to keep growing and, later, to mix.

- **C1. Every wave from 5 adds ground somewhere.** The newest district still opens slice by slice, but older districts grow too: about one wave in three adds to an older district.
- **C2. Annexes.** An older district grows by an annex: a new block (roughly 11 by 11 to 15 by 13 cells) joined to one of its free outer edges by doors and built by that district's own generator. The Foundry keeps getting halls, Quench Hall more floor, and so on.
- **C3. Mixed ground from wave 20.** Annexes whose layout comes from one district and whose surfaces come from another, and bridging annexes that join two districts (Foundry halls in Vault stone, a slag channel through Quench Hall).
- **C4. A limit, and what happens at it.** The map cannot grow for ever on a phone. I propose a cap of about 140 by 140 cells, reached around wave 40 at one annex a wave. Past the cap, the Relay recasts an existing annex each wave instead of adding one, so the ground keeps changing indefinitely without getting larger. It never recasts ground you are standing on or near, and never seals anything off.
- **C5. Cost.** The lighting for the whole map is rebuilt each time ground is added. That already happens for slices and takes 100 to 250 ms on this Mac at today's largest size, behind the refit screen. It needs measuring on the phone at the cap.

Before building this I will show you a map sketch of how annexes attach, since it is a spatial rule. Size: L.

### D. The flex goal

- **D1. Unbreakable Edge.** A Foundry licence at an absurd price. With it, spending the last of the edge no longer breaks the katana: it is simply out of edge until some returns. It needs the Katana License. See decision 6. Size: S.

## 3. Decisions I need from you

1. **What "the Hunter alert" is.** I have assumed you mean the moment a Hunter is in the wave, plus how the Hunter itself looks, and that the directive screen should match. If you meant only the directive screen, B1 is smaller.
2. **How often a directive comes.** Recommended: from wave 7 each wave has a 60% chance of one, never three waves running; from wave 15 always one, with a second half the time.
3. **Slag numbers.** Recommended: you 30% slower (today 20%; you found 35% too much before, when nothing on screen explained it), hostiles 40% slower (today 25%).
4. **Grenades.** Two calls. Should a frag knock hostiles back a little (about half a cell)? That is a rule change, not only a look. And should the throw show a hand? If yes I sketch the throw first.
5. **Growth.** The cap of about 140 by 140 cells, and recasting old annexes once it is reached.
6. **Price of the Unbreakable Edge.** Recommended: 12,000 marks. The test player earns about 120 a run; a good player under a seal earns several times that. For scale, everything else in the Foundry together costs about 3,500.
7. **Katana edge.** Confirming my reading: 10 s a cut while put away, 30 s a cut while in hand.

## 4. Order

1. **A1 to A7, A9, A10 and D1** in one pass: small, independent, quick to test.
2. **Katana:** A4 and B2 together, then A5's break feedback.
3. **B3, B4, A8, B1**, each with a photo run for you to look at.
4. **C** as its own milestone, starting from the map sketch.

After each step: the fourteen test suites, a photo run of anything visual, and the balance harness against V2 where a number changed (katana rate and regen, slag, directive frequency, Relay stun).

## 5. What I am not changing

- The katana's rule that four cuts in a row break it, and that which cut plays follows the edge left.
- Learned ground at a flat 10%.
- Waves arriving near you, wherever you stand.

## 6. Outcome (2026-12-09)

### The decisions, as answered

| # | Decision | Answer |
|---|---|---|
| 1 | What "the Hunter alert" is | The reading was right. The owner added: a district opening needs its own alert and a point to make for. Built: a banner, the new ground flashing on the map, an arrow to its doors, and beacons on the doors. |
| 2 | How often a directive comes | As recommended: 60% from wave 7, never three running; from 15 always one, a second half the time. |
| 3 | Slag numbers | As recommended: the frame 30% slower, hostiles 40%. |
| 4 | Grenades | A frag knocks survivors back. No hand is shown. The blast itself was the complaint ("it feels very weak. It should feel impactful"): it got a fireball, burning pieces thrown out and up, smoke, a scorch and a camera kick. |
| 5 | Growth | Not 140 by 140. A bounding box depends on which way annexes happen to chain, so the cap is a count: 24 annexes, reached at wave 39, then one recast a wave. |
| 6 | Price of the Unbreakable Edge | 20,000, not 12,000. |
| 7 | Katana edge | Confirmed: 10 s a cut put away, 30 s in hand, and it can be swung as fast as 0.2 s apart. |

### The items

| Item | Outcome |
|---|---|
| A1 to A4 | Built as written. |
| A5 | The break has its banner and sound, and no slot is pre-selected. **Not built:** the weapon plate showing slot 2 as empty, and a test that drives the real refit screen. |
| A6 to A10 | Built as written. A10's cue is a banner and the map flash; A9's niche is a lamp alcove. |
| B1 to B4 | Built. B2's sweep took four sketches: the blade keeps its angle and is carried across and a little down, from fully off one side of the view to fully off the other. |
| C1 | Not every wave from 5. An annex at waves 8, 11, 14 and 17 (chosen so that none lands on a wave a district opens), then one every wave from 20. |
| C2 | Built. Annexes are 11 to 15 cells a side. Ground beside a district is used before ground beside another annex, so the map fills in before it reaches out. The Foundry's annexes are halls on every other row and column with one small room. |
| C3 | Built. From wave 20 an annex takes another district's layout four times in ten, and is joined by a door to every block it touches. |
| C4 | Built with the cap of decision 5. A recast keeps the outline and the doors. It is chosen from the three annexes nearest the frame that are more than three cells from it, the one cast longest ago, never the same twice running. |
| C5 | Measured on this Mac only. At the cap the map is about 107 to 137 by 83 to 119 cells with about 4,500 open cells (2,800 without annexes). The phone is unmeasured. |
| D1 | Built at 20,000 marks. Then changed at the owner's request: with it the katana has no edge at all. Every cut kills and nothing is waited for. |

### Asked for after this plan, and built before v3.0

Each is in `V3_PLAN.md` section 13 and in `WORKING_NOTES.md` under 2026-12-09.

- The Primed Belt (grenades from the first wave), and licences that need another licence.
- The Wager Protocol at 30 marks, and the introduction to the Foundry.
- First-time notes, guides and control prompts in place of a tutorial, rewritten in plain words after the first version read as flavour text; an "i" to open a screen's guides again; a How To Play tab in the Archive.
- Weapon codes that never take the first slot; the codes `payday` and `tutorial`; the licence "42" and its Archive tab of codes.
- A district arriving 40% open, not a fifth.
- Switching anything bought off and on. A Foundry that keeps one size. A Music: On / Off button.
- An interface audit (`dev/audit.sh`), written after a button that would not always take a click, and the four layout faults it found.
