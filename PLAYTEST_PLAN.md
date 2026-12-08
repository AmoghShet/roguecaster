# Roguecaster V3: playtest plan, round 3

Written 2026-12-09 from the owner's notes while playing the `v3` branch to wave 19. **Nothing in this plan is built yet.** It replaces nothing in `V3_PLAN.md`; it is the list of what to change next.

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
