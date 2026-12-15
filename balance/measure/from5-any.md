# Measurement: from5-any

300 seeded runs from seed 1. Options: max-wave 14, mortal-from 5, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.90 (standard error 0.05), median 6, middle half 5 to 6, range 5 to 9.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 58%, 7: 24%, 8: 7%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 178 s, middle half 149 to 215 s. Share of all play time spent in waves 1 and 2: 25%.
- What dealt the last blow: brute 36%, scout 19%, bulwark 16%, spitter 11%, skulker 11%, pod:seeder 8%, relay 0%.
- Where the last blow came from: in view 60%, out of view, marked 31%, underfoot 8%, out of view, unmarked 1%.
- Refits per run: median 5. Different modules offered in a run: median 8. Runs ending with three sockets full: 100%. Different socket sets at the end: 27 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 0 | 7 | 2 | 0.0 | 20.8 | 100% | 100% (100% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 300 | 0 | 8 | 3 | 0.0 | 25.4 | 100% | 100% (100% to 100%) | 2.7 / 7.0 | 0.0 |
| 3 | 300 | 0 | 10 | 4 | 0.0 | 30.3 | 100% | 100% (100% to 100%) | 2.8 / 7.1 | 0.0 |
| 4 | 300 | 0 | 11 | 5 | 0.0 | 41.4 | 100% | 100% (100% to 100%) | 8.4 / 17.1 | 0.0 |
| 5 | 300 | 126 | 12 | 6 | 1.0 | 45.9 | 100% | 90% (69% to 100%) | 9.8 / 16.9 | 0.0 |
| 6 | 174 | 102 | 14 | 6 | 1.0 | 43.3 | 97% | 96% (70% to 100%) | 5.8 / 15.2 | 0.0 |
| 7 | 72 | 52 | 16 | 6 | 2.0 | 57.2 | 88% | 93% (74% to 100%) | 10.8 / 15.1 | 0.0 |
| 8 | 20 | 17 | 18 | 7 | 2.0 | 64.2 | 100% | 68% (40% to 84%) | 7.3 / 14.8 | 0.0 |
| 9 | 3 | 3 | 20 | 7 | 3.0 | - | 81% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 55% / 33% | 5% | 3.3 |
| 2 | 561 | 18% / 49% / 33% | 14% / 60% / 26% | 16% / 60% / 25% | 12% / 53% / 35% | 5% | 3.4 |
| 3 | 733 | 23% / 50% / 27% | 16% / 60% / 24% | 19% / 60% / 21% | 14% / 54% / 32% | 4% | 3.1 |
| 4 | 733 | 23% / 50% / 27% | 18% / 59% / 23% | 23% / 59% / 18% | 16% / 54% / 31% | 7% | 3.1 |
| 5 | 898 | 18% / 47% / 34% | 27% / 57% / 16% | 36% / 53% / 11% | 21% / 55% / 25% | 3% | 3.0 |
| 6 | 951 | 17% / 45% / 37% | 26% / 55% / 18% | 30% / 54% / 16% | 21% / 48% / 31% | 2% | 3.3 |
| 7 | 997 | 16% / 43% / 41% | 26% / 56% / 18% | 33% / 54% / 13% | 22% / 46% / 32% | 2% | 2.9 |
| 8 | 1123 | 15% / 43% / 41% | 26% / 61% / 13% | 34% / 59% / 7% | 17% / 56% / 26% | 2% | 2.8 |
| 9 | 1145 | 15% / 44% / 40% | 28% / 50% / 22% | 59% / 27% / 14% | 18% / 59% / 23% | 2% | 1.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 6% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 3% | 3% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 6 | 5% | 2% | 2% | 1% | Foundry 77%, Quench Hall 23% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 7 | 7% | 3% | 4% | 2% | Foundry 71%, Quench Hall 29% | Foundry 87%, Quench Hall 13% | Foundry 86%, Quench Hall 14% |
| 8 | 6% | 1% | 1% | 1% | Foundry 70%, Quench Hall 30% | Foundry 87%, Quench Hall 13% | Foundry 82%, Quench Hall 18% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 70%, scout 30% | 76% | 3% | brute 72%, scout 28% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 89%, shot 11% | brute 61%, scout 28%, spitter 11% | 65% | 4% | brute 62%, scout 33%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 53%, scout 23%, skulker 15%, spitter 9% | 52% | 4% | brute 62%, scout 27%, skulker 5%, spitter 5% | 90% / 9% / 1% / 0% |
| 4 | 43 | strike 94%, shot 6% | brute 42%, scout 27%, skulker 14%, relay 11%, spitter 6% | 55% | 3% | brute 44%, scout 30%, relay 16%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 85 | strike 90%, shot 10% | brute 28%, bulwark 24%, skulker 18%, scout 16%, spitter 10% | 34% | 2% | brute 28%, bulwark 23%, scout 23%, skulker 11% | 87% / 11% / 1% / 0% |
| 6 | 88 | strike 71%, shot 16%, floor 13% | brute 28%, scout 21%, spitter 16%, skulker 13%, pod:seeder 13% | 34% | 3% | scout 33%, brute 31%, spitter 14%, skulker 10% | 85% / 13% / 2% / 0% |
| 7 | 104 | strike 82%, shot 14%, floor 4% | brute 28%, skulker 21%, scout 19%, spitter 14%, bulwark 12% | 29% | 2% | scout 27%, brute 26%, skulker 17%, bulwark 12% | 83% / 14% / 3% / 0% |
| 8 | 114 | strike 85%, shot 8%, floor 7% | brute 30%, skulker 23%, bulwark 17%, scout 15%, spitter 8% | 23% | 1% | brute 41%, scout 25%, skulker 22%, bulwark 13% | 81% / 17% / 2% / 0% |
| 9 | 108 | strike 77%, floor 23% | skulker 31%, brute 29%, pod:seeder 23%, scout 18% | 18% | 10% | skulker 57%, scout 43% | 79% / 17% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 0% | 0.0 |
| 2 | 16% | 40% | 0% | 0.0 |
| 3 | 13% | 38% | 0% | 0.0 |
| 4 | 10% | 44% | 0% | 0.0 |
| 5 | 10% | 29% | 8% | 1.6 |
| 6 | 11% | 23% | 9% | 1.7 |
| 7 | 10% | 21% | 9% | 1.5 |
| 8 | 11% | 22% | 7% | 0.3 |
| 9 | 13% | 22% | 5% | 0.8 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 2.1 | rifle 94%, shotgun 6% | rifle 84%, shotgun 12%, melee 4%, aux 0% |
| 4 | 3.9 | rifle 91%, shotgun 9% | rifle 76%, shotgun 20%, melee 4%, aux 0% |
| 5 | 5.3 | rifle 87%, shotgun 13% | rifle 66%, shotgun 27%, melee 6%, aux 0% |
| 6 | 5.6 | rifle 85%, shotgun 15% | rifle 66%, shotgun 29%, melee 4%, aux 1% |
| 7 | 6.0 | rifle 84%, shotgun 16% | rifle 57%, shotgun 35%, melee 7%, aux 1% |
| 8 | 7.0 | rifle 75%, shotgun 25% | rifle 49%, shotgun 43%, melee 8%, aux 1% |
| 9 | 10.7 | rifle 55%, shotgun 45% | shotgun 77%, melee 14%, rifle 9% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 34%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 30%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 25%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 26%, scout 23%, spitter 18%, skulker 15%, relay 8%, bulwark 8%, seeder 3% |
| 8 | brute 25%, scout 18%, spitter 16%, skulker 15%, relay 9%, bulwark 9%, seeder 8% |
| 9 | scout 24%, spitter 17%, brute 17%, skulker 15%, seeder 10%, relay 10%, bulwark 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 498 | 125 | 22 |
| burstChamber | 481 | 119 | 23 |
| glassChamber | 478 | 113 | 15 |
| ablativePlates | 474 | 108 | 16 |
| nanosplice | 468 | 120 | 14 |
| kitingProtocol | 457 | 123 | 15 |
| reservoirMesh | 455 | 120 | 18 |
| reverbChamber | 455 | 122 | 16 |
| disruptor | 449 | 100 | 11 |
| shotgun | 192 | 0 | 0 |
