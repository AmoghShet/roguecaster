# Measurement: unbroken-foundry

100 seeded runs from seed 1. Options: max-wave 12, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground foundry, wagers 0, temper 0, seat none. Scripted player: tools/balance/pilot.js.

- Last wave: mean 11.90 (standard error 0.05), median 12, middle half 12 to 12, range 8 to 12.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 99%, 12: 93%, 15: 0%, 20: 0%.
- Run length: median 714 s, middle half 662 to 746 s. Share of all play time spent in waves 1 and 2: 8%.
- What dealt the last blow: brute 54%, spitter 23%, bulwark 8%, scout 8%, pod:seeder 8%.
- Where the last blow came from: out of view, marked 69%, in view 15%, out of view, unmarked 8%, underfoot 8%.
- Refits per run: median 11. Different modules offered in a run: median 10. Runs ending with three sockets full: 100%. Different socket sets at the end: 27 in 100 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 100 | 0 | 7 | 2 | 0.0 | 23.7 | 100% | 100% (100% to 100%) | 2.5 / 7.7 | 0.0 |
| 2 | 100 | 0 | 8 | 3 | 0.0 | 29.3 | 100% | 100% (100% to 100%) | 2.7 / 7.4 | 0.0 |
| 3 | 100 | 0 | 10 | 4 | 0.0 | 34.0 | 100% | 100% (100% to 100%) | 3.0 / 8.1 | 0.0 |
| 4 | 100 | 0 | 11 | 5 | 0.0 | 50.5 | 100% | 100% (100% to 100%) | 15.0 / 23.1 | 0.0 |
| 5 | 100 | 0 | 12 | 6 | 1.0 | 54.2 | 100% | 100% (100% to 100%) | 11.5 / 19.8 | 0.0 |
| 6 | 100 | 0 | 14 | 6 | 1.0 | 53.3 | 100% | 100% (100% to 100%) | 11.5 / 19.3 | 0.0 |
| 7 | 100 | 0 | 16 | 6 | 2.0 | 65.3 | 100% | 100% (100% to 100%) | 12.1 / 21.7 | 0.0 |
| 8 | 100 | 1 | 18 | 7 | 2.0 | 75.8 | 100% | 100% (100% to 100%) | 15.1 / 23.1 | 0.0 |
| 9 | 99 | 0 | 20 | 7 | 3.0 | 75.0 | 100% | 100% (100% to 100%) | 12.7 / 22.8 | 0.0 |
| 10 | 99 | 0 | 22 | 7 | 3.0 | 83.3 | 100% | 100% (100% to 100%) | 15.9 / 23.7 | 0.0 |
| 11 | 99 | 6 | 24 | 7 | 4.0 | 86.5 | 100% | 100% (100% to 100%) | 13.5 / 23.4 | 0.0 |
| 12 | 93 | 6 | 27 | 8 | 4.0 | 95.5 | 100% | 100% (100% to 100%) | 14.5 / 24.4 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 447 | 16% / 50% / 34% | 21% / 54% / 24% | 23% / 56% / 21% | 12% / 54% / 34% | 3% | 2.9 |
| 2 | 559 | 18% / 49% / 33% | 24% / 52% / 24% | 28% / 48% / 23% | 9% / 54% / 37% | 3% | 3.0 |
| 3 | 740 | 23% / 50% / 27% | 24% / 55% / 20% | 27% / 56% / 17% | 16% / 51% / 33% | 3% | 2.8 |
| 4 | 740 | 23% / 50% / 27% | 28% / 55% / 17% | 33% / 54% / 12% | 19% / 53% / 28% | 6% | 2.6 |
| 5 | 907 | 18% / 47% / 35% | 40% / 50% / 10% | 50% / 44% / 6% | 23% / 60% / 17% | 4% | 2.4 |
| 6 | 957 | 17% / 45% / 38% | 42% / 49% / 9% | 50% / 44% / 6% | 23% / 60% / 17% | 3% | 2.4 |
| 7 | 1028 | 16% / 43% / 41% | 44% / 48% / 8% | 55% / 42% / 3% | 26% / 61% / 13% | 4% | 2.2 |
| 8 | 1158 | 16% / 43% / 41% | 42% / 49% / 8% | 53% / 43% / 4% | 21% / 65% / 14% | 5% | 2.2 |
| 9 | 1200 | 15% / 42% / 43% | 50% / 43% / 7% | 62% / 35% / 4% | 22% / 67% / 11% | 4% | 2.1 |
| 10 | 1381 | 13% / 41% / 46% | 48% / 44% / 8% | 62% / 34% / 4% | 22% / 66% / 11% | 5% | 2.0 |
| 11 | 1535 | 12% / 40% / 48% | 49% / 44% / 7% | 60% / 36% / 4% | 23% / 65% / 12% | 4% | 1.9 |
| 12 | 1612 | 12% / 38% / 50% | 46% / 45% / 9% | 56% / 39% / 5% | 25% / 61% / 14% | 4% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 3% | 4% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 3% | 4% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 0% | 0% | 0% | Foundry 81%, Quench Hall 19% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 6 | 5% | 0% | 0% | 0% | Foundry 77%, Quench Hall 23% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 100%, Quench Hall 0% |
| 8 | 6% | 2% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 10 | 13% | 0% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 99%, Quench Hall 1%, Slag Deep 1% | Foundry 99%, Quench Hall 1%, Slag Deep 0% |
| 11 | 6% | 0% | 0% | 0% | Foundry 55%, Quench Hall 28%, Slag Deep 17% | Foundry 99%, Quench Hall 0%, Slag Deep 0% | Foundry 100%, Quench Hall 0%, Slag Deep 0% |
| 12 | 5% | 0% | 0% | 0% | Foundry 53%, Quench Hall 27%, Slag Deep 20% | Foundry 99%, Quench Hall 0%, Slag Deep 0% | Foundry 99%, Quench Hall 0%, Slag Deep 0% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 36 | strike 100% | scout 57%, brute 43% | 71% | 2% | scout 58%, brute 42% | 86% / 12% / 2% / 0% |
| 2 | 41 | strike 93%, shot 7% | brute 56%, scout 36%, spitter 7% | 68% | 4% | brute 57%, scout 39%, spitter 3% | 86% / 12% / 2% / 0% |
| 3 | 59 | strike 93%, shot 7% | brute 53%, scout 30%, skulker 10%, spitter 7% | 54% | 3% | brute 54%, scout 36%, skulker 6%, spitter 4% | 85% / 13% / 2% / 0% |
| 4 | 106 | strike 95%, shot 5% | brute 49%, scout 31%, skulker 10%, relay 6%, spitter 5% | 53% | 2% | brute 50%, scout 33%, relay 10%, skulker 6% | 88% / 11% / 1% / 0% |
| 5 | 155 | strike 87%, shot 13% | brute 38%, bulwark 19%, scout 17%, spitter 13%, skulker 10% | 33% | 2% | brute 38%, scout 25%, bulwark 17%, skulker 9% | 86% / 12% / 2% / 0% |
| 6 | 280 | strike 64%, shot 19%, floor 18% | brute 34%, spitter 19%, pod:seeder 18%, scout 14%, skulker 9% | 33% | 2% | brute 42%, scout 26%, spitter 13%, skulker 10% | 83% / 14% / 3% / 0% |
| 7 | 435 | strike 74%, shot 17%, floor 9% | brute 33%, spitter 17%, scout 16%, bulwark 14%, skulker 9% | 32% | 1% | brute 37%, scout 22%, bulwark 13%, spitter 12% | 82% / 15% / 3% / 0% |
| 8 | 590 | strike 66%, shot 21%, floor 13% | brute 31%, spitter 21%, bulwark 16%, pod:seeder 13%, scout 10% | 28% | 1% | brute 37%, spitter 18%, scout 15%, bulwark 14% | 80% / 16% / 3% / 0% |
| 9 | 979 | strike 58%, shot 23%, floor 19% | brute 29%, spitter 23%, pod:seeder 19%, bulwark 12%, scout 10% | 25% | 1% | brute 38%, scout 23%, spitter 16%, bulwark 10% | 81% / 15% / 3% / 0% |
| 10 | 1427 | strike 56%, shot 25%, floor 19% | brute 30%, spitter 25%, pod:seeder 19%, bulwark 10%, scout 10% | 24% | 1% | brute 44%, spitter 17%, scout 17%, skulker 8% | 81% / 16% / 3% / 0% |
| 11 | 1878 | strike 63%, shot 21%, floor 15% | brute 35%, spitter 21%, pod:seeder 15%, scout 13%, bulwark 9% | 30% | 1% | brute 46%, scout 23%, spitter 15%, skulker 7% | 77% / 17% / 5% / 1% |
| 12 | 2460 | strike 65%, shot 22%, floor 13% | brute 36%, spitter 22%, scout 16%, pod:seeder 13%, bulwark 9% | 32% | 1% | brute 49%, scout 23%, spitter 15%, skulker 6% | 75% / 17% / 7% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 17% | 45% | 0% | 0.0 |
| 2 | 14% | 44% | 0% | 0.0 |
| 3 | 12% | 43% | 0% | 0.0 |
| 4 | 8% | 52% | 0% | 0.0 |
| 5 | 8% | 39% | 0% | 0.0 |
| 6 | 8% | 33% | 0% | 0.0 |
| 7 | 6% | 34% | 0% | 0.0 |
| 8 | 6% | 34% | 0% | 0.0 |
| 9 | 5% | 29% | 0% | 0.0 |
| 10 | 5% | 30% | 0% | 0.0 |
| 11 | 5% | 27% | 0% | 0.0 |
| 12 | 5% | 24% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 88%, melee 6%, shotgun 5%, aux 0% |
| 3 | 2.1 | rifle 93%, shotgun 7% | rifle 79%, shotgun 14%, melee 7%, aux 1% |
| 4 | 3.8 | rifle 88%, shotgun 12% | rifle 68%, shotgun 25%, melee 6%, aux 1% |
| 5 | 6.2 | rifle 82%, shotgun 18% | rifle 53%, shotgun 34%, melee 11%, aux 2% |
| 6 | 8.2 | rifle 78%, shotgun 22% | rifle 50%, shotgun 37%, melee 12%, aux 1% |
| 7 | 9.1 | rifle 75%, shotgun 25% | rifle 44%, shotgun 41%, melee 14%, aux 1% |
| 8 | 11.0 | rifle 71%, shotgun 29% | shotgun 43%, rifle 39%, melee 16%, aux 3% |
| 9 | 12.0 | rifle 66%, shotgun 34% | shotgun 46%, rifle 35%, melee 17%, aux 2% |
| 10 | 11.8 | rifle 63%, shotgun 37% | shotgun 48%, rifle 31%, melee 18%, aux 3% |
| 11 | 11.2 | rifle 61%, shotgun 39% | shotgun 46%, rifle 30%, melee 21%, aux 3% |
| 12 | 12.2 | rifle 61%, shotgun 39% | shotgun 46%, rifle 29%, melee 22%, aux 3% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 52%, scout 48% |
| 2 | brute 52%, scout 35%, spitter 13% |
| 3 | brute 46%, scout 34%, skulker 10%, spitter 10% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 33%, scout 25%, skulker 14%, spitter 13%, bulwark 8%, relay 7% |
| 6 | brute 30%, scout 24%, spitter 18%, skulker 13%, seeder 7%, relay 5%, bulwark 3% |
| 7 | brute 26%, scout 22%, spitter 17%, skulker 15%, bulwark 8%, relay 8%, seeder 3% |
| 8 | brute 24%, scout 20%, spitter 16%, skulker 14%, bulwark 9%, relay 9%, seeder 8% |
| 9 | brute 25%, scout 21%, spitter 15%, skulker 13%, bulwark 9%, relay 9%, seeder 8% |
| 10 | brute 25%, scout 22%, spitter 16%, skulker 13%, relay 8%, bulwark 8%, seeder 8% |
| 11 | brute 28%, scout 22%, spitter 15%, skulker 12%, relay 8%, bulwark 8%, seeder 7% |
| 12 | brute 27%, scout 23%, spitter 14%, skulker 11%, relay 7%, bulwark 7%, seeder 7%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 370 | 55 | 17 |
| reservoirMesh | 360 | 49 | 22 |
| reverbChamber | 360 | 54 | 21 |
| ablativePlates | 358 | 64 | 20 |
| disruptor | 351 | 55 | 27 |
| burstChamber | 349 | 50 | 15 |
| nanosplice | 348 | 51 | 22 |
| glassChamber | 347 | 48 | 16 |
| slipstreamBaffles | 341 | 50 | 16 |
| shotgun | 86 | 0 | 0 |
