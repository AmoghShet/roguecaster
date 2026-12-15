# Measurement: depth/from7-no-sockets

150 seeded runs from seed 1. Options: max-wave 20, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 0, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 7, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 7.42 (standard error 0.05), median 7, middle half 7 to 8, range 7 to 9.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 37%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 28 s, middle half 17 to 73 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: scout 34%, brute 21%, skulker 18%, spitter 8%, pod:seeder 7%, bulwark 7%, ram 5%, relay 1%.
- Where the last blow came from: in view 57%, out of view, marked 35%, underfoot 7%, out of view, unmarked 1%.
- Refits per run: median 0. Different modules offered in a run: median 0. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 150 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 150 | 94 | 15 | 6 | 2.1 | 56.5 | 100% | 77% (66% to 100%) | 8.9 / 15.9 | 0.0 |
| 8 | 56 | 49 | 16 | 6 | 2.1 | 62.7 | 83% | 70% (43% to 94%) | 12.0 / 20.0 | 0.0 |
| 9 | 7 | 7 | 28 | 7 | 3.1 | - | 81% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1022 | 16% / 43% / 41% | 21% / 56% / 23% | 29% / 55% / 15% | 13% / 56% / 31% | 3% | 2.7 |
| 8 | 1181 | 16% / 43% / 42% | 24% / 58% / 18% | 33% / 53% / 13% | 16% / 55% / 29% | 2% | 2.8 |
| 9 | 1223 | 15% / 41% / 44% | 17% / 65% / 18% | 18% / 65% / 18% | 19% / 36% / 45% | 2% | 3.4 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 9 | 3% | 8% | 5% | 2% | Foundry 68%, Quench Hall 32% | Foundry 72%, Quench Hall 28% | Foundry 74%, Quench Hall 26% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 115 | strike 88%, shot 6%, floor 4%, other 1% | scout 39%, brute 16%, skulker 14%, bulwark 11%, spitter 6% | 42% | 2% | scout 50%, brute 14%, skulker 11%, bulwark 8% | 83% / 14% / 3% / 0% |
| 8 | 115 | strike 79%, shot 11%, floor 9%, other 1% | skulker 31%, brute 24%, scout 17%, spitter 11%, pod:seeder 9% | 35% | 3% | brute 31%, skulker 27%, scout 20%, spitter 10% | 82% / 15% / 3% / 0% |
| 9 | 128 | strike 88%, shot 11%, floor 0% | skulker 38%, brute 23%, scout 23%, spitter 11%, bulwark 4% | 26% | 2% | brute 39%, scout 33%, spitter 18%, skulker 11% | 77% / 18% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 10% | 25% | 7% | 0.7 |
| 8 | 12% | 26% | 16% | 2.8 |
| 9 | 11% | 15% | 9% | 1.1 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 6.4 | rifle 86%, shotgun 12%, lance 1%, mortar 1% | rifle 58%, shotgun 24%, melee 11%, lance 7%, aux 0% |
| 8 | 6.5 | rifle 81%, shotgun 16%, lance 3%, mortar 0% | rifle 42%, shotgun 31%, lance 15%, melee 11%, katana 1%, aux 0% |
| 9 | 7.7 | rifle 87%, shotgun 8%, lance 4%, mortar 1% | rifle 55%, lance 19%, melee 15%, shotgun 12% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 38%, ram 17%, brute 12%, skulker 10%, spitter 9%, relay 6%, bulwark 5%, seeder 3% |
| 8 | brute 23%, skulker 19%, scout 18%, spitter 16%, bulwark 10%, relay 9%, seeder 6% |
| 9 | mite 43%, skulker 18%, scout 13%, spitter 9%, brute 8%, bulwark 5%, seeder 3%, relay 2% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 12 | 0 | 0 |
| ablativePlates | 12 | 0 | 0 |
| execution | 10 | 0 | 0 |
| piercing | 9 | 0 | 0 |
| scavenger | 8 | 0 | 0 |
| chokeChamber | 8 | 0 | 0 |
| disruptor | 8 | 0 | 0 |
| burstChamber | 8 | 0 | 0 |
| fractureRail | 7 | 0 | 0 |
| threatReader | 7 | 0 | 0 |
| reaperLoop | 7 | 0 | 0 |
| barbMesh | 7 | 0 | 0 |
| kitingProtocol | 7 | 0 | 0 |
| strideProtocol | 6 | 0 | 0 |
| shockWeave | 6 | 0 | 0 |
| reverbChamber | 5 | 0 | 0 |
| glassChamber | 5 | 0 | 0 |
| anchorCradle | 5 | 0 | 0 |
| aegisLattice | 5 | 0 | 0 |
| slipstreamBaffles | 5 | 0 | 0 |
| magClamp | 5 | 0 | 0 |
| nanosplice | 5 | 0 | 0 |
| deflectorMantle | 4 | 0 | 0 |
| mortar | 4 | 0 | 0 |
| katana | 4 | 0 | 0 |
| dorsalSheath | 4 | 0 | 0 |
| sunderArray | 4 | 0 | 0 |
| counterCircuit | 3 | 0 | 0 |
| shotgun | 3 | 0 | 0 |
| wakeLattice | 3 | 0 | 0 |
| lance | 3 | 0 | 0 |
