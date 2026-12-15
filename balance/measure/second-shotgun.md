# Measurement: second-shotgun

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second shotgun, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.15 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 10.
- Share of runs entering wave: 2: 98%, 3: 92%, 4: 83%, 5: 72%, 6: 48%, 7: 18%, 8: 4%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 157 s, middle half 106 to 198 s. Share of all play time spent in waves 1 and 2: 30%.
- What dealt the last blow: brute 40%, scout 23%, skulker 15%, spitter 10%, pod:seeder 6%, bulwark 5%.
- Where the last blow came from: in view 53%, out of view, marked 39%, underfoot 6%, out of view, unmarked 3%.
- Refits per run: median 4. Different modules offered in a run: median 7. Runs ending with three sockets full: 83%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 7 | 7 | 2 | 0.0 | 20.5 | 100% | 100% (88% to 100%) | 2.7 / 5.2 | 0.0 |
| 2 | 293 | 17 | 8 | 3 | 0.0 | 25.2 | 100% | 100% (86% to 100%) | 2.8 / 6.8 | 0.0 |
| 3 | 276 | 27 | 10 | 4 | 0.0 | 30.7 | 100% | 100% (87% to 100%) | 3.0 / 6.7 | 0.0 |
| 4 | 249 | 34 | 11 | 5 | 0.0 | 41.9 | 100% | 100% (81% to 100%) | 9.1 / 16.0 | 0.0 |
| 5 | 215 | 72 | 12 | 6 | 1.0 | 46.4 | 100% | 89% (67% to 100%) | 9.4 / 16.0 | 0.0 |
| 6 | 143 | 89 | 13 | 6 | 1.0 | 44.0 | 96% | 86% (64% to 100%) | 7.1 / 16.2 | 0.0 |
| 7 | 54 | 42 | 16 | 6 | 2.0 | 56.7 | 90% | 81% (75% to 100%) | 9.7 / 29.9 | 0.0 |
| 8 | 12 | 9 | 18 | 7 | 2.0 | 75.6 | 92% | 73% (70% to 87%) | 15.6 / 18.0 | 0.0 |
| 9 | 3 | 2 | 19 | 7 | 3.0 | 76.0 | 75% | 88% (88% to 88%) | 12.7 / 12.7 | 0.0 |
| 10 | 1 | 1 | 21 | 7 | 3.0 | - | 94% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 60% / 24% | 12% / 56% / 32% | 5% | 3.3 |
| 2 | 559 | 18% / 49% / 33% | 14% / 60% / 26% | 17% / 59% / 25% | 12% / 53% / 35% | 5% | 3.5 |
| 3 | 733 | 23% / 51% / 27% | 17% / 58% / 26% | 20% / 59% / 21% | 14% / 52% / 34% | 4% | 3.2 |
| 4 | 744 | 23% / 51% / 27% | 19% / 58% / 23% | 25% / 58% / 16% | 18% / 52% / 30% | 6% | 3.2 |
| 5 | 908 | 18% / 47% / 34% | 28% / 57% / 15% | 38% / 53% / 9% | 20% / 56% / 24% | 3% | 2.9 |
| 6 | 946 | 17% / 46% / 37% | 26% / 58% / 16% | 34% / 54% / 12% | 18% / 57% / 25% | 2% | 3.0 |
| 7 | 1048 | 16% / 43% / 41% | 24% / 58% / 19% | 31% / 55% / 14% | 16% / 52% / 32% | 2% | 2.8 |
| 8 | 1184 | 16% / 42% / 42% | 20% / 55% / 25% | 24% / 45% / 31% | 17% / 32% / 51% | 2% | 2.9 |
| 9 | 1146 | 16% / 41% / 43% | 42% / 55% / 3% | 55% / 45% / 0% | 14% / 86% / 0% | 2% | 2.7 |
| 10 | 1325 | 13% / 40% / 47% | 28% / 42% / 29% | 25% / 50% / 25% | 0% / 75% / 25% | 3% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 4% | 4% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 6 | 5% | 3% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 91%, Quench Hall 9% | Foundry 90%, Quench Hall 10% |
| 7 | 7% | 3% | 4% | 4% | Foundry 72%, Quench Hall 28% | Foundry 87%, Quench Hall 13% | Foundry 84%, Quench Hall 16% |
| 8 | 6% | 0% | 0% | 0% | Foundry 71%, Quench Hall 29% | Foundry 73%, Quench Hall 27% | Foundry 54%, Quench Hall 46% |
| 9 | 3% | 0% | 0% | 0% | Foundry 66%, Quench Hall 34% | Foundry 100% | Foundry 100% |
| 10 | 13% | 0% | 0% | 0% | Foundry 58%, Quench Hall 29%, Slag Deep 14% | Foundry 60%, Quench Hall 40% | Foundry 75%, Quench Hall 25% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 64%, scout 36% | 76% | 2% | brute 66%, scout 34% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 85%, shot 15% | brute 47%, scout 38%, spitter 15% | 67% | 5% | brute 56%, scout 38%, spitter 6% | 92% / 8% / 1% / 0% |
| 3 | 20 | strike 92%, shot 8% | brute 47%, scout 32%, skulker 12%, spitter 8% | 55% | 3% | brute 55%, scout 37%, spitter 5%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 35 | strike 94%, shot 6% | brute 41%, scout 27%, skulker 15%, relay 11%, spitter 6% | 50% | 4% | brute 42%, scout 31%, relay 18%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 82 | strike 89%, shot 11% | brute 30%, bulwark 20%, skulker 19%, scout 17%, spitter 11% | 34% | 3% | brute 27%, scout 25%, bulwark 18%, skulker 11% | 88% / 11% / 1% / 0% |
| 6 | 89 | strike 72%, floor 15%, shot 13% | brute 27%, skulker 23%, pod:seeder 15%, spitter 13%, scout 12% | 30% | 3% | brute 28%, scout 23%, skulker 20%, spitter 17% | 85% / 13% / 2% / 0% |
| 7 | 99 | strike 88%, shot 10%, floor 2% | skulker 28%, brute 24%, scout 18%, bulwark 16%, spitter 10% | 39% | 2% | brute 28%, skulker 27%, bulwark 20%, scout 16% | 82% / 15% / 3% / 0% |
| 8 | 108 | strike 93%, floor 7% | scout 33%, skulker 22%, bulwark 17%, brute 12%, relay 9% | 44% | 1% | scout 36%, brute 19%, bulwark 17%, skulker 17% | 83% / 15% / 2% / 0% |
| 9 | 132 | strike 92%, shot 5%, floor 2% | scout 30%, skulker 26%, brute 24%, bulwark 9%, spitter 5% | 27% | 8% | scout 57%, brute 30%, relay 13% | 79% / 19% / 2% / 0% |
| 10 | 123 | strike 100% | skulker 42%, scout 32%, brute 26% | 0% | 0% | - | 66% / 27% / 7% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 42% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.0 |
| 3 | 14% | 38% | 8% | 1.4 |
| 4 | 10% | 42% | 9% | 2.5 |
| 5 | 10% | 29% | 11% | 2.6 |
| 6 | 11% | 24% | 9% | 2.0 |
| 7 | 11% | 23% | 9% | 1.8 |
| 8 | 10% | 33% | 15% | 1.1 |
| 9 | 8% | 15% | 5% | 1.1 |
| 10 | 13% | 11% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 4.5 | rifle 78%, shotgun 22% | rifle 59%, shotgun 40%, melee 1% |
| 2 | 5.7 | rifle 81%, shotgun 19% | rifle 63%, shotgun 35%, melee 1%, aux 0% |
| 3 | 7.1 | rifle 78%, shotgun 22% | rifle 57%, shotgun 40%, melee 2%, aux 0% |
| 4 | 8.3 | rifle 76%, shotgun 24% | rifle 55%, shotgun 42%, melee 3%, aux 0% |
| 5 | 9.4 | rifle 74%, shotgun 26% | shotgun 48%, rifle 46%, melee 6%, aux 1% |
| 6 | 8.2 | rifle 75%, shotgun 25% | rifle 49%, shotgun 43%, melee 8%, aux 0% |
| 7 | 7.6 | rifle 75%, shotgun 25% | shotgun 47%, rifle 45%, melee 8% |
| 8 | 5.4 | rifle 77%, shotgun 23% | shotgun 51%, rifle 47%, melee 2% |
| 9 | 12.7 | rifle 73%, shotgun 27% | rifle 45%, shotgun 34%, melee 21% |
| 10 | 10.0 | rifle 50%, shotgun 50% | shotgun 50%, rifle 25%, melee 25% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 26%, skulker 15%, spitter 13%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 24%, spitter 19%, skulker 13%, seeder 7%, bulwark 4%, relay 3% |
| 7 | brute 25%, scout 24%, spitter 16%, skulker 16%, relay 8%, bulwark 7%, seeder 3% |
| 8 | brute 22%, scout 20%, spitter 15%, skulker 12%, relay 11%, bulwark 10%, seeder 10% |
| 9 | brute 27%, scout 20%, skulker 16%, spitter 13%, bulwark 11%, relay 9%, seeder 5% |
| 10 | scout 33%, brute 14%, skulker 14%, bulwark 10%, seeder 10%, spitter 10%, relay 10% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reverbChamber | 434 | 113 | 18 |
| slipstreamBaffles | 432 | 96 | 17 |
| reservoirMesh | 430 | 123 | 14 |
| glassChamber | 415 | 114 | 21 |
| disruptor | 414 | 110 | 22 |
| ablativePlates | 413 | 102 | 29 |
| nanosplice | 403 | 111 | 17 |
| kitingProtocol | 400 | 98 | 16 |
| burstChamber | 397 | 125 | 20 |
