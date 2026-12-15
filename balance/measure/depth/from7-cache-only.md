# Measurement: depth/from7-cache-only

150 seeded runs from seed 1. Options: max-wave 20, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 7, cache 1, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 7.71 (standard error 0.06), median 8, middle half 7 to 8, range 7 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 59%, 10: 4%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 59 s, middle half 17 to 83 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: scout 32%, skulker 19%, brute 17%, bulwark 15%, pod:seeder 6%, spitter 5%, ram 5%, slag 1%.
- Where the last blow came from: out of view, marked 46%, in view 45%, underfoot 7%, out of view, unmarked 3%.
- Refits per run: median 1. Different modules offered in a run: median 4. Runs ending with three sockets full: 69%. Different socket sets at the end: 127 in 150 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 150 | 61 | 15 | 6 | 2.1 | 52.5 | 100% | 100% (79% to 100%) | 8.4 / 19.5 | 0.0 |
| 8 | 89 | 77 | 16 | 6 | 2.1 | 62.5 | 100% | 90% (72% to 99%) | 9.2 / 18.3 | 0.0 |
| 9 | 12 | 6 | 28 | 7 | 3.0 | 58.6 | 100% | 100% (100% to 100%) | 11.5 / 17.9 | 0.0 |
| 10 | 6 | 6 | 21 | 7 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1022 | 16% / 43% / 41% | 5% / 44% / 51% | 2% / 45% / 53% | 2% / 22% / 76% | 5% | 3.8 |
| 8 | 1153 | 16% / 43% / 42% | 22% / 66% / 12% | 26% / 65% / 9% | 19% / 68% / 14% | 3% | 2.6 |
| 9 | 1218 | 15% / 42% / 43% | 2% / 54% / 44% | 1% / 48% / 51% | 1% / 23% / 76% | 4% | 4.5 |
| 10 | 1399 | 13% / 42% / 45% | 10% / 51% / 39% | 14% / 46% / 39% | 7% / 39% / 54% | 2% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 33% | 52% | 38% | Foundry 72%, Quench Hall 28% | Foundry 23%, Quench Hall 77% | Foundry 7%, Quench Hall 93% |
| 8 | 6% | 50% | 69% | 64% | Foundry 70%, Quench Hall 30% | Foundry 98%, Quench Hall 2% | Foundry 99%, Quench Hall 1% |
| 9 | 3% | 32% | 41% | 27% | Foundry 68%, Quench Hall 32% | Foundry 17%, Quench Hall 83% | Foundry 3%, Quench Hall 97% |
| 10 | 13% | 39% | 57% | 61% | Foundry 60%, Quench Hall 27%, Slag Deep 13% | Foundry 48%, Quench Hall 10%, Slag Deep 42% | Foundry 29%, Quench Hall 7%, Slag Deep 64% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 100 | strike 94%, shot 4%, floor 1%, other 1% | scout 43%, bulwark 15%, brute 11%, skulker 11%, ram 11% | 46% | 2% | scout 48%, brute 12%, bulwark 12%, skulker 10% | 83% / 14% / 3% / 0% |
| 8 | 119 | strike 84%, shot 10%, floor 6%, other 1% | skulker 31%, scout 22%, brute 20%, bulwark 10%, spitter 10% | 41% | 4% | scout 29%, skulker 27%, brute 27%, bulwark 10% | 83% / 14% / 3% / 0% |
| 9 | 110 | strike 90%, floor 8%, shot 3% | skulker 37%, brute 23%, scout 15%, bulwark 10%, pod:seeder 8% | 40% | 4% | skulker 44%, bulwark 21%, brute 20%, scout 11% | 81% / 14% / 4% / 0% |
| 10 | 122 | strike 89%, floor 9%, shot 2% | skulker 37%, scout 24%, brute 15%, slag 8%, bulwark 8% | 52% | 0% | skulker 49%, scout 20%, ram 11%, brute 10% | 71% / 19% / 9% / 2% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 9% | 23% | 5% | 0.0 |
| 8 | 11% | 37% | 20% | 3.7 |
| 9 | 8% | 16% | 4% | 0.0 |
| 10 | 16% | 29% | 5% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 7.4 | rifle 91%, shotgun 6%, lance 2%, mortar 0% | rifle 66%, shotgun 17%, lance 12%, melee 5%, aux 0% |
| 8 | 6.1 | rifle 77%, shotgun 20%, lance 3%, mortar 0% | rifle 38%, shotgun 33%, lance 14%, melee 12%, katana 2%, aux 1% |
| 9 | 13.2 | rifle 88%, shotgun 8%, lance 4% | rifle 60%, shotgun 15%, lance 13%, melee 9%, aux 1%, katana 1% |
| 10 | 5.2 | rifle 78%, shotgun 21%, lance 2% | shotgun 32%, katana 25%, rifle 21%, lance 14%, melee 7% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 38%, ram 17%, brute 12%, skulker 10%, spitter 9%, relay 6%, bulwark 5%, seeder 3% |
| 8 | brute 22%, skulker 22%, scout 16%, spitter 15%, bulwark 10%, relay 8%, seeder 7% |
| 9 | mite 43%, skulker 18%, scout 10%, brute 9%, spitter 8%, bulwark 5%, seeder 4%, relay 4% |
| 10 | skulker 24%, brute 23%, scout 21%, spitter 8%, bulwark 7%, seeder 7%, relay 6%, ram 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| glassChamber | 22 | 0 | 2 |
| fractureRail | 21 | 0 | 0 |
| execution | 20 | 3 | 0 |
| magClamp | 20 | 10 | 0 |
| wakeLattice | 20 | 6 | 0 |
| threatReader | 19 | 8 | 1 |
| barbMesh | 19 | 2 | 2 |
| counterCircuit | 19 | 2 | 0 |
| shotgun | 16 | 0 | 0 |
| ablativePlates | 15 | 0 | 0 |
| deflectorMantle | 15 | 2 | 0 |
| kitingProtocol | 15 | 5 | 0 |
| sunderArray | 15 | 0 | 2 |
| dorsalSheath | 15 | 1 | 0 |
| reaperLoop | 15 | 1 | 0 |
| aegisLattice | 15 | 2 | 1 |
| piercing | 14 | 1 | 0 |
| anchorCradle | 14 | 10 | 0 |
| burstChamber | 13 | 1 | 3 |
| scavenger | 13 | 6 | 0 |
| reverbChamber | 12 | 0 | 0 |
| chokeChamber | 10 | 2 | 1 |
| reservoirMesh | 10 | 1 | 0 |
| nanosplice | 10 | 0 | 3 |
| strideProtocol | 9 | 7 | 1 |
| shockWeave | 9 | 0 | 0 |
| disruptor | 8 | 4 | 0 |
| mortar | 8 | 0 | 0 |
| slipstreamBaffles | 7 | 5 | 0 |
| katana | 6 | 0 | 0 |
| lance | 2 | 0 | 0 |
