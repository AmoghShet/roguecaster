# Measurement: seat-execution

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat execution. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.40 (standard error 0.09), median 6, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 97%, 4: 87%, 5: 74%, 6: 53%, 7: 24%, 8: 5%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 165 s, middle half 108 to 209 s. Share of all play time spent in waves 1 and 2: 28%.
- What dealt the last blow: brute 38%, scout 27%, spitter 10%, bulwark 10%, skulker 7%, pod:seeder 7%, relay 0%.
- Where the last blow came from: in view 52%, out of view, marked 40%, underfoot 7%, out of view, unmarked 1%.
- Refits per run: median 5. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 4 | 7 | 2 | 0.0 | 20.5 | 100% | 100% (82% to 100%) | 2.6 / 7.1 | 0.0 |
| 2 | 296 | 6 | 8 | 3 | 0.0 | 25.5 | 100% | 100% (86% to 100%) | 2.6 / 6.9 | 0.0 |
| 3 | 290 | 29 | 9 | 4 | 0.0 | 29.5 | 100% | 100% (82% to 100%) | 3.0 / 7.3 | 0.0 |
| 4 | 261 | 40 | 11 | 5 | 0.0 | 39.5 | 100% | 94% (79% to 100%) | 7.8 / 15.7 | 0.0 |
| 5 | 221 | 61 | 12 | 6 | 1.0 | 45.8 | 100% | 82% (66% to 100%) | 10.4 / 15.9 | 0.0 |
| 6 | 160 | 87 | 14 | 6 | 1.0 | 43.7 | 89% | 79% (64% to 100%) | 7.9 / 15.0 | 0.0 |
| 7 | 73 | 57 | 16 | 6 | 2.0 | 56.5 | 88% | 86% (74% to 100%) | 7.5 / 15.9 | 0.0 |
| 8 | 16 | 14 | 18 | 7 | 2.0 | 73.0 | 94% | 100% (100% to 100%) | 13.7 / 15.4 | 0.0 |
| 9 | 2 | 2 | 18 | 7 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 58% / 28% | 15% / 58% / 27% | 12% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 61% / 25% | 15% / 62% / 23% | 10% / 56% / 34% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 15% / 59% / 26% | 19% / 58% / 23% | 12% / 54% / 34% | 4% | 3.4 |
| 4 | 724 | 23% / 50% / 27% | 18% / 58% / 24% | 23% / 57% / 20% | 16% / 52% / 32% | 6% | 3.3 |
| 5 | 894 | 18% / 47% / 35% | 23% / 59% / 18% | 30% / 58% / 12% | 18% / 55% / 27% | 4% | 3.0 |
| 6 | 947 | 17% / 45% / 38% | 25% / 57% / 18% | 32% / 52% / 16% | 19% / 50% / 32% | 2% | 3.2 |
| 7 | 1032 | 16% / 43% / 41% | 24% / 57% / 19% | 29% / 58% / 14% | 20% / 49% / 32% | 2% | 3.0 |
| 8 | 1177 | 16% / 43% / 41% | 20% / 63% / 17% | 24% / 65% / 11% | 14% / 48% / 38% | 1% | 2.8 |
| 9 | 1288 | 15% / 42% / 43% | 12% / 54% / 34% | 0% / 29% / 71% | 0% / 29% / 71% | 1% | 4.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 7% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 5% | 5% | Foundry 81%, Quench Hall 19% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 2% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 92%, Quench Hall 8% | Foundry 89%, Quench Hall 11% |
| 7 | 7% | 6% | 6% | 5% | Foundry 72%, Quench Hall 28% | Foundry 82%, Quench Hall 18% | Foundry 81%, Quench Hall 19% |
| 8 | 6% | 0% | 0% | 0% | Foundry 71%, Quench Hall 29% | Foundry 65%, Quench Hall 35% | Foundry 61%, Quench Hall 39% |
| 9 | 3% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 74%, scout 26% | 74% | 4% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 86%, shot 14% | brute 58%, scout 28%, spitter 14% | 66% | 3% | brute 64%, scout 30%, spitter 6% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 92%, shot 8% | brute 47%, scout 30%, skulker 15%, spitter 8% | 59% | 3% | brute 54%, scout 38%, skulker 5%, spitter 4% | 91% / 8% / 1% / 0% |
| 4 | 43 | strike 94%, shot 6% | brute 50%, scout 19%, skulker 14%, relay 11%, spitter 6% | 56% | 4% | brute 53%, scout 23%, relay 16%, spitter 4% | 90% / 9% / 1% / 0% |
| 5 | 85 | strike 89%, shot 11% | brute 29%, bulwark 23%, skulker 17%, scout 14%, spitter 11% | 40% | 4% | brute 26%, bulwark 23%, scout 19%, relay 11% | 87% / 11% / 1% / 0% |
| 6 | 95 | strike 72%, floor 15%, shot 14% | brute 26%, skulker 18%, scout 17%, pod:seeder 15%, spitter 14% | 34% | 2% | scout 31%, brute 27%, skulker 17%, spitter 12% | 86% / 12% / 2% / 0% |
| 7 | 103 | strike 83%, shot 15%, floor 2% | brute 29%, skulker 23%, bulwark 18%, spitter 15%, scout 11% | 30% | 2% | brute 32%, skulker 23%, bulwark 16%, scout 13% | 82% / 15% / 3% / 0% |
| 8 | 101 | strike 76%, floor 12%, shot 12% | brute 24%, scout 20%, skulker 18%, bulwark 14%, pod:seeder 12% | 34% | 1% | brute 35%, scout 25%, skulker 19%, bulwark 13% | 81% / 17% / 2% / 0% |
| 9 | 106 | strike 100% | brute 71%, scout 18%, skulker 12% | 68% | 0% | brute 83%, skulker 17% | 78% / 15% / 7% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 44% | 4% | 0.0 |
| 2 | 16% | 40% | 9% | 0.8 |
| 3 | 14% | 40% | 10% | 1.8 |
| 4 | 11% | 44% | 13% | 3.5 |
| 5 | 10% | 31% | 11% | 3.0 |
| 6 | 11% | 23% | 11% | 2.7 |
| 7 | 11% | 19% | 9% | 1.4 |
| 8 | 11% | 18% | 8% | 1.5 |
| 9 | 19% | 16% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 3 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 4 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 5 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 6 | 0.0 | rifle 100% | rifle 94%, melee 6% |
| 7 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 8 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 9 | 0.0 | rifle 100% | rifle 100% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 36%, spitter 13% |
| 3 | brute 48%, scout 32%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 34%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 31%, scout 26%, spitter 14%, skulker 14%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 26%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 25%, scout 22%, spitter 18%, skulker 16%, relay 8%, bulwark 8%, seeder 3% |
| 8 | brute 23%, scout 21%, spitter 16%, skulker 13%, bulwark 10%, relay 10%, seeder 7% |
| 9 | brute 26%, skulker 17%, spitter 14%, scout 14%, seeder 11%, relay 9%, bulwark 9% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reverbChamber | 463 | 0 | 0 |
| reservoirMesh | 434 | 0 | 0 |
| kitingProtocol | 426 | 0 | 0 |
| disruptor | 421 | 0 | 0 |
| ablativePlates | 414 | 0 | 0 |
| burstChamber | 403 | 0 | 0 |
| slipstreamBaffles | 397 | 0 | 0 |
| glassChamber | 380 | 0 | 0 |
| nanosplice | 368 | 0 | 0 |
| shotgun | 251 | 0 | 0 |
