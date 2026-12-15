# Measurement: without-spitter

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without spitter, elites 1. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.00 (standard error 0.08), median 5, middle half 5 to 6, range 1 to 8.
- Share of runs entering wave: 2: 99%, 3: 93%, 4: 83%, 5: 75%, 6: 40%, 7: 10%, 8: 1%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 144 s, middle half 112 to 187 s. Share of all play time spent in waves 1 and 2: 31%.
- What dealt the last blow: brute 50%, scout 27%, skulker 11%, bulwark 7%, pod:seeder 5%, relay 0%.
- Where the last blow came from: in view 52%, out of view, marked 43%, underfoot 5%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 79%. Different socket sets at the end: 39 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 18 | 8 | 2 | 0.0 | 24.3 | 100% | 100% (89% to 100%) | 2.3 / 4.8 | 0.0 |
| 3 | 279 | 29 | 10 | 3 | 0.0 | 29.2 | 100% | 100% (86% to 100%) | 2.7 / 6.2 | 0.0 |
| 4 | 250 | 25 | 11 | 4 | 0.0 | 40.5 | 100% | 100% (79% to 100%) | 7.6 / 16.0 | 0.0 |
| 5 | 225 | 106 | 12 | 5 | 1.0 | 47.1 | 100% | 83% (66% to 100%) | 10.2 / 15.4 | 0.0 |
| 6 | 119 | 90 | 14 | 5 | 1.0 | 42.7 | 93% | 81% (65% to 100%) | 7.5 / 17.5 | 0.0 |
| 7 | 29 | 27 | 18 | 5 | 2.0 | 59.5 | 93% | 63% (44% to 81%) | 10.8 / 12.7 | 0.0 |
| 8 | 2 | 2 | 18 | 6 | 2.0 | - | 66% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 15% / 59% / 26% | 18% / 59% / 22% | 12% / 54% / 34% | 4% | 3.2 |
| 3 | 725 | 23% / 50% / 27% | 16% / 58% / 27% | 20% / 57% / 23% | 12% / 52% / 36% | 4% | 3.1 |
| 4 | 729 | 23% / 50% / 27% | 18% / 58% / 24% | 22% / 60% / 19% | 16% / 52% / 32% | 6% | 3.1 |
| 5 | 897 | 18% / 47% / 35% | 28% / 56% / 16% | 37% / 51% / 11% | 22% / 54% / 24% | 3% | 2.6 |
| 6 | 969 | 17% / 45% / 38% | 28% / 56% / 16% | 34% / 56% / 9% | 16% / 57% / 27% | 2% | 2.5 |
| 7 | 1007 | 15% / 42% / 42% | 39% / 49% / 12% | 54% / 39% / 7% | 22% / 57% / 21% | 2% | 2.3 |
| 8 | 1244 | 16% / 45% / 39% | 58% / 41% / 1% | 33% / 67% / 0% | 0% / 100% / 0% | 1% | 1.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 2% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 5% | 4% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 3% | 4% | 4% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 6 | 5% | 1% | 2% | 2% | Foundry 77%, Quench Hall 23% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 7 | 7% | 1% | 2% | 1% | Foundry 71%, Quench Hall 29% | Foundry 96%, Quench Hall 4% | Foundry 97%, Quench Hall 3% |
| 8 | 7% | 0% | 0% | 0% | Foundry 73%, Quench Hall 27% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 0 | strike 100% | brute 74%, scout 26% | 68% | 1% | brute 73%, scout 27% | 92% / 8% / 1% / 0% |
| 3 | 20 | strike 100% | brute 58%, scout 27%, skulker 15% | 60% | 3% | brute 63%, scout 31%, skulker 5% | 91% / 8% / 1% / 0% |
| 4 | 36 | strike 100% | brute 47%, skulker 22%, scout 19%, relay 12% | 51% | 3% | brute 54%, scout 22%, relay 17%, skulker 7% | 91% / 8% / 1% / 0% |
| 5 | 85 | strike 100% | brute 36%, bulwark 22%, scout 20%, skulker 18%, relay 4% | 35% | 1% | brute 32%, scout 26%, bulwark 21%, skulker 11% | 88% / 10% / 1% / 0% |
| 6 | 96 | strike 88%, floor 12% | brute 41%, scout 22%, skulker 20%, pod:seeder 12%, bulwark 4% | 35% | 2% | brute 41%, scout 32%, skulker 18%, bulwark 5% | 85% / 12% / 2% / 0% |
| 7 | 93 | strike 94%, floor 6% | brute 35%, skulker 26%, scout 18%, bulwark 15%, pod:seeder 6% | 37% | 2% | brute 34%, skulker 29%, scout 20%, bulwark 18% | 83% / 14% / 3% / 0% |
| 8 | 77 | strike 95%, floor 5% | brute 74%, bulwark 21%, pod:seeder 5% | 20% | 0% | brute 100% | 93% / 5% / 1% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 17% | 39% | 7% | 0.0 |
| 3 | 14% | 38% | 9% | 1.2 |
| 4 | 11% | 43% | 11% | 2.6 |
| 5 | 10% | 31% | 10% | 1.9 |
| 6 | 12% | 24% | 9% | 1.5 |
| 7 | 13% | 18% | 8% | 1.2 |
| 8 | 22% | 25% | 18% | 2.4 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 97%, shotgun 3% | rifle 91%, shotgun 6%, melee 2%, aux 0% |
| 3 | 1.9 | rifle 95%, shotgun 5% | rifle 85%, shotgun 10%, melee 4%, aux 0% |
| 4 | 3.7 | rifle 90%, shotgun 10% | rifle 76%, shotgun 20%, melee 3%, aux 0% |
| 5 | 5.3 | rifle 83%, shotgun 17% | rifle 61%, shotgun 32%, melee 7%, aux 0% |
| 6 | 5.3 | rifle 81%, shotgun 19% | rifle 57%, shotgun 36%, melee 7%, aux 1% |
| 7 | 7.4 | rifle 75%, shotgun 25% | shotgun 44%, rifle 42%, melee 14%, aux 1% |
| 8 | 2.5 | shotgun 63%, rifle 38% | shotgun 67%, melee 33% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 59%, scout 41% |
| 3 | brute 52%, scout 38%, skulker 10% |
| 4 | brute 42%, scout 34%, skulker 16%, relay 9% |
| 5 | brute 37%, scout 32%, skulker 15%, bulwark 8%, relay 7% |
| 6 | brute 40%, scout 32%, skulker 14%, seeder 7%, bulwark 4%, relay 3% |
| 7 | scout 34%, brute 32%, skulker 16%, relay 8%, bulwark 8%, seeder 3% |
| 8 | brute 39%, scout 17%, skulker 17%, relay 11%, seeder 11%, bulwark 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 399 | 108 | 4 |
| ablativePlates | 398 | 102 | 13 |
| reverbChamber | 392 | 114 | 7 |
| kitingProtocol | 388 | 83 | 7 |
| slipstreamBaffles | 386 | 89 | 10 |
| glassChamber | 382 | 103 | 9 |
| burstChamber | 382 | 108 | 13 |
| disruptor | 377 | 88 | 5 |
| nanosplice | 332 | 88 | 12 |
| shotgun | 167 | 0 | 0 |
