# Measurement: depth/from7-cache-intercept

150 seeded runs from seed 1. Options: max-wave 20, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 7, cache 1, intercept 1. Scripted player: tools/balance/pilot.js.

- Last wave: mean 7.71 (standard error 0.06), median 8, middle half 7 to 8, range 7 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 59%, 10: 3%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 64 s, middle half 17 to 82 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: scout 32%, skulker 23%, brute 18%, bulwark 12%, pod:seeder 4%, ram 4%, spitter 3%, mite 2%.
- Where the last blow came from: in view 49%, out of view, marked 44%, underfoot 4%, out of view, unmarked 3%.
- Refits per run: median 1. Different modules offered in a run: median 4. Runs ending with three sockets full: 43%. Different socket sets at the end: 115 in 150 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 150 | 61 | 15 | 6 | 2.1 | 52.5 | 100% | 100% (79% to 100%) | 8.4 / 19.5 | 0.0 |
| 8 | 89 | 76 | 16 | 6 | 2.1 | 61.3 | 100% | 69% (59% to 82%) | 8.6 / 18.8 | 0.0 |
| 9 | 13 | 8 | 28 | 7 | 3.1 | 61.7 | 100% | 91% (87% to 100%) | 11.6 / 21.4 | 0.0 |
| 10 | 5 | 5 | 19 | 7 | 3.4 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1022 | 16% / 43% / 41% | 5% / 44% / 51% | 2% / 45% / 53% | 2% / 22% / 76% | 5% | 3.8 |
| 8 | 1153 | 16% / 43% / 42% | 21% / 66% / 12% | 26% / 66% / 9% | 17% / 68% / 15% | 3% | 2.6 |
| 9 | 1191 | 15% / 42% / 43% | 9% / 48% / 43% | 7% / 36% / 57% | 2% / 29% / 70% | 4% | 3.9 |
| 10 | 1418 | 13% / 41% / 46% | 12% / 45% / 44% | 0% / 24% / 76% | 5% / 38% / 57% | 1% | 3.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 33% | 52% | 38% | Foundry 72%, Quench Hall 28% | Foundry 23%, Quench Hall 77% | Foundry 7%, Quench Hall 93% |
| 8 | 6% | 53% | 73% | 70% | Foundry 70%, Quench Hall 30% | Foundry 98%, Quench Hall 2% | Foundry 99%, Quench Hall 1% |
| 9 | 3% | 18% | 30% | 19% | Foundry 68%, Quench Hall 32% | Foundry 35%, Quench Hall 65% | Foundry 15%, Quench Hall 85% |
| 10 | 13% | 48% | 90% | 71% | Foundry 60%, Quench Hall 27%, Slag Deep 13% | Foundry 43%, Slag Deep 57% | Foundry 5%, Slag Deep 95% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 100 | strike 94%, shot 4%, floor 1%, other 1% | scout 43%, bulwark 15%, brute 11%, skulker 11%, ram 11% | 46% | 2% | scout 48%, brute 12%, bulwark 12%, skulker 10% | 83% / 14% / 3% / 0% |
| 8 | 122 | strike 84%, shot 10%, floor 6%, other 0% | skulker 31%, scout 22%, brute 20%, spitter 10%, bulwark 10% | 37% | 2% | scout 32%, brute 31%, skulker 18%, spitter 9% | 83% / 14% / 3% / 0% |
| 9 | 111 | strike 89%, shot 8%, floor 2% | skulker 31%, mite 15%, bulwark 15%, brute 12%, scout 12% | 34% | 4% | mite 31%, skulker 24%, relay 15%, scout 12% | 83% / 13% / 3% / 1% |
| 10 | 109 | strike 83%, shot 12%, floor 5% | skulker 32%, brute 26%, scout 25%, spitter 12%, slag 4% | 56% | 4% | brute 41%, skulker 40%, scout 19% | 78% / 14% / 7% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 9% | 23% | 5% | 0.0 |
| 8 | 11% | 37% | 20% | 3.9 |
| 9 | 9% | 24% | 8% | 0.2 |
| 10 | 18% | 28% | 18% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 7.4 | rifle 91%, shotgun 6%, lance 2%, mortar 0% | rifle 66%, shotgun 17%, lance 12%, melee 5%, aux 0% |
| 8 | 5.7 | rifle 79%, shotgun 18%, lance 2%, mortar 0% | rifle 44%, shotgun 33%, lance 12%, melee 10%, aux 1% |
| 9 | 11.6 | rifle 80%, shotgun 16%, lance 3% | rifle 53%, shotgun 19%, melee 16%, lance 10%, aux 2% |
| 10 | 5.6 | rifle 74%, shotgun 14%, lance 12% | lance 57%, rifle 24%, melee 14%, shotgun 5% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 38%, ram 17%, brute 12%, skulker 10%, spitter 9%, relay 6%, bulwark 5%, seeder 3% |
| 8 | brute 22%, skulker 21%, scout 16%, spitter 15%, bulwark 10%, relay 8%, seeder 7% |
| 9 | mite 43%, skulker 18%, brute 10%, scout 9%, spitter 7%, relay 5%, seeder 4%, bulwark 4% |
| 10 | brute 22%, skulker 20%, spitter 18%, scout 14%, bulwark 13%, relay 7%, seeder 3%, ram 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| execution | 24 | 6 | 5 |
| glassChamber | 22 | 6 | 5 |
| fractureRail | 21 | 10 | 5 |
| wakeLattice | 20 | 10 | 0 |
| magClamp | 19 | 4 | 2 |
| barbMesh | 18 | 1 | 2 |
| sunderArray | 17 | 8 | 9 |
| counterCircuit | 17 | 6 | 6 |
| ablativePlates | 16 | 1 | 2 |
| shotgun | 16 | 0 | 0 |
| anchorCradle | 16 | 0 | 1 |
| aegisLattice | 16 | 2 | 2 |
| threatReader | 15 | 7 | 1 |
| piercing | 14 | 7 | 3 |
| deflectorMantle | 14 | 5 | 1 |
| kitingProtocol | 13 | 3 | 0 |
| dorsalSheath | 13 | 9 | 3 |
| scavenger | 13 | 3 | 0 |
| burstChamber | 12 | 3 | 7 |
| strideProtocol | 12 | 1 | 2 |
| reaperLoop | 12 | 2 | 7 |
| reverbChamber | 11 | 3 | 5 |
| reservoirMesh | 11 | 2 | 2 |
| nanosplice | 11 | 0 | 3 |
| disruptor | 10 | 2 | 1 |
| chokeChamber | 10 | 3 | 6 |
| mortar | 8 | 0 | 0 |
| katana | 8 | 0 | 0 |
| slipstreamBaffles | 7 | 0 | 1 |
| shockWeave | 7 | 3 | 1 |
| lance | 2 | 0 | 0 |
