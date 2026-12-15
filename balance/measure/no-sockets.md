# Measurement: no-sockets

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 0, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.34 (standard error 0.09), median 6, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 87%, 5: 74%, 6: 50%, 7: 21%, 8: 7%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 166 s, middle half 114 to 210 s. Share of all play time spent in waves 1 and 2: 29%.
- What dealt the last blow: brute 41%, scout 24%, spitter 12%, bulwark 7%, pod:seeder 7%, skulker 7%, relay 1%.
- Where the last blow came from: in view 60%, out of view, marked 32%, underfoot 7%, out of view, unmarked 1%.
- Refits per run: median 5. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 11 | 8 | 3 | 0.0 | 26.1 | 100% | 100% (86% to 100%) | 2.7 / 7.3 | 0.0 |
| 3 | 286 | 26 | 10 | 4 | 0.0 | 30.8 | 100% | 100% (80% to 100%) | 2.9 / 7.3 | 0.0 |
| 4 | 260 | 38 | 11 | 5 | 0.0 | 41.1 | 100% | 100% (79% to 100%) | 8.0 / 15.9 | 0.0 |
| 5 | 222 | 71 | 12 | 6 | 1.0 | 47.4 | 100% | 89% (71% to 100%) | 8.8 / 16.2 | 0.0 |
| 6 | 151 | 88 | 14 | 6 | 1.0 | 44.8 | 95% | 88% (42% to 100%) | 5.9 / 15.4 | 0.0 |
| 7 | 63 | 43 | 17 | 6 | 2.0 | 63.0 | 95% | 100% (87% to 100%) | 11.4 / 18.6 | 0.0 |
| 8 | 20 | 18 | 18 | 7 | 2.0 | 58.6 | 100% | 90% (84% to 95%) | 9.0 / 13.3 | 0.0 |
| 9 | 2 | 2 | 20 | 7 | 3.0 | - | 96% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 59% / 27% | 16% / 59% / 24% | 12% / 52% / 36% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 16% / 59% / 26% | 20% / 59% / 21% | 13% / 53% / 34% | 4% | 3.2 |
| 4 | 724 | 23% / 50% / 27% | 18% / 59% / 23% | 23% / 58% / 19% | 14% / 53% / 33% | 6% | 3.2 |
| 5 | 893 | 18% / 47% / 35% | 24% / 58% / 17% | 34% / 55% / 12% | 19% / 55% / 26% | 4% | 2.9 |
| 6 | 949 | 17% / 45% / 38% | 26% / 58% / 16% | 33% / 55% / 12% | 20% / 50% / 30% | 3% | 3.0 |
| 7 | 1040 | 16% / 43% / 41% | 28% / 55% / 17% | 35% / 52% / 13% | 21% / 49% / 29% | 2% | 3.0 |
| 8 | 1156 | 16% / 43% / 41% | 21% / 52% / 27% | 26% / 52% / 22% | 18% / 32% / 50% | 2% | 3.1 |
| 9 | 1238 | 14% / 40% / 46% | 0% / 56% / 44% | 0% / 50% / 50% | 0% / 33% / 67% | 1% | 3.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 3% | 3% | 3% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 6 | 5% | 3% | 5% | 2% | Foundry 77%, Quench Hall 23% | Foundry 92%, Quench Hall 8% | Foundry 90%, Quench Hall 10% |
| 7 | 7% | 7% | 8% | 6% | Foundry 72%, Quench Hall 28% | Foundry 79%, Quench Hall 21% | Foundry 80%, Quench Hall 20% |
| 8 | 7% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 59%, Quench Hall 41% | Foundry 54%, Quench Hall 46% |
| 9 | 3% | 22% | 33% | 17% | Foundry 69%, Quench Hall 31% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 85%, shot 15% | brute 58%, scout 28%, spitter 15% | 61% | 4% | brute 61%, scout 33%, spitter 6% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 90%, shot 10% | brute 54%, scout 23%, skulker 13%, spitter 10% | 55% | 4% | brute 62%, scout 28%, spitter 6%, skulker 5% | 91% / 8% / 1% / 0% |
| 4 | 30 | strike 93%, shot 7% | brute 42%, scout 27%, skulker 13%, relay 11%, spitter 7% | 55% | 5% | brute 43%, scout 33%, relay 16%, spitter 4% | 91% / 8% / 1% / 0% |
| 5 | 89 | strike 89%, shot 11% | brute 28%, bulwark 24%, scout 16%, skulker 16%, spitter 11% | 36% | 3% | brute 27%, scout 24%, bulwark 20%, skulker 12% | 89% / 10% / 1% / 0% |
| 6 | 96 | strike 69%, shot 16%, floor 14% | brute 30%, spitter 16%, scout 15%, skulker 15%, pod:seeder 14% | 32% | 2% | brute 38%, scout 22%, spitter 14%, skulker 13% | 85% / 13% / 2% / 0% |
| 7 | 103 | strike 77%, shot 19%, floor 4% | brute 32%, skulker 21%, spitter 19%, scout 13%, bulwark 10% | 22% | 2% | brute 27%, skulker 23%, scout 17%, spitter 13% | 86% / 12% / 2% / 0% |
| 8 | 105 | strike 80%, shot 12%, floor 8% | brute 32%, skulker 25%, scout 16%, spitter 12%, pod:seeder 8% | 27% | 3% | skulker 42%, scout 32%, bulwark 12%, brute 10% | 81% / 15% / 4% / 0% |
| 9 | 102 | strike 100% | skulker 48%, scout 37%, brute 15% | 43% | 0% | skulker 57%, scout 43% | 78% / 11% / 10% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 38% | 8% | 0.0 |
| 3 | 13% | 37% | 9% | 1.6 |
| 4 | 10% | 42% | 10% | 2.3 |
| 5 | 10% | 30% | 11% | 2.3 |
| 6 | 11% | 22% | 9% | 1.9 |
| 7 | 9% | 19% | 8% | 1.1 |
| 8 | 12% | 11% | 5% | 0.2 |
| 9 | 24% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2% |
| 3 | 2.2 | rifle 95%, shotgun 5% | rifle 83%, shotgun 12%, melee 4% |
| 4 | 3.7 | rifle 91%, shotgun 9% | rifle 78%, shotgun 19%, melee 3% |
| 5 | 5.9 | rifle 86%, shotgun 14% | rifle 64%, shotgun 30%, melee 6% |
| 6 | 6.6 | rifle 85%, shotgun 15% | rifle 60%, shotgun 33%, melee 7% |
| 7 | 7.5 | rifle 85%, shotgun 15% | rifle 59%, shotgun 33%, melee 8% |
| 8 | 6.3 | rifle 83%, shotgun 17% | rifle 54%, shotgun 36%, melee 9% |
| 9 | 1.5 | rifle 90%, shotgun 10% | rifle 67%, shotgun 17%, melee 17% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 47%, scout 33%, skulker 10%, spitter 9% |
| 4 | brute 42%, scout 32%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 30%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 30%, scout 25%, spitter 18%, skulker 12%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 27%, scout 23%, spitter 18%, skulker 15%, relay 8%, bulwark 6%, seeder 4% |
| 8 | scout 24%, brute 24%, spitter 14%, skulker 13%, relay 9%, seeder 8%, bulwark 7% |
| 9 | scout 23%, brute 21%, spitter 18%, skulker 15%, relay 10%, bulwark 10%, seeder 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reverbChamber | 429 | 0 | 0 |
| ablativePlates | 427 | 0 | 0 |
| glassChamber | 418 | 0 | 0 |
| kitingProtocol | 418 | 0 | 0 |
| disruptor | 412 | 0 | 0 |
| slipstreamBaffles | 412 | 0 | 0 |
| burstChamber | 408 | 0 | 0 |
| nanosplice | 406 | 0 | 0 |
| reservoirMesh | 394 | 0 | 0 |
| shotgun | 179 | 0 | 0 |
