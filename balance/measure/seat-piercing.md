# Measurement: seat-piercing

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat piercing. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.41 (standard error 0.09), median 6, middle half 5 to 7, range 1 to 9.
- Share of runs entering wave: 2: 98%, 3: 94%, 4: 87%, 5: 75%, 6: 53%, 7: 26%, 8: 6%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 164 s, middle half 120 to 210 s. Share of all play time spent in waves 1 and 2: 28%.
- What dealt the last blow: brute 35%, scout 30%, bulwark 10%, skulker 10%, spitter 8%, pod:seeder 7%, relay 0%.
- Where the last blow came from: in view 55%, out of view, marked 37%, underfoot 7%, out of view, unmarked 1%.
- Refits per run: median 5. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 7 | 7 | 2 | 0.0 | 20.3 | 100% | 100% (89% to 100%) | 2.6 / 5.7 | 0.0 |
| 2 | 293 | 10 | 8 | 3 | 0.0 | 25.4 | 100% | 100% (86% to 100%) | 2.7 / 7.3 | 0.0 |
| 3 | 283 | 23 | 10 | 4 | 0.0 | 30.1 | 100% | 100% (78% to 100%) | 2.9 / 7.6 | 0.0 |
| 4 | 260 | 34 | 11 | 5 | 0.0 | 41.0 | 100% | 91% (79% to 100%) | 8.3 / 18.3 | 0.0 |
| 5 | 226 | 68 | 12 | 6 | 1.0 | 44.3 | 100% | 82% (66% to 100%) | 8.7 / 15.3 | 0.0 |
| 6 | 158 | 79 | 14 | 6 | 1.0 | 41.9 | 95% | 74% (49% to 100%) | 9.0 / 16.4 | 0.0 |
| 7 | 79 | 60 | 16 | 6 | 2.0 | 56.8 | 83% | 100% (68% to 100%) | 11.5 / 16.8 | 0.0 |
| 8 | 19 | 15 | 18 | 7 | 2.0 | 56.7 | 100% | 75% (53% to 94%) | 2.5 / 12.3 | 0.0 |
| 9 | 4 | 4 | 20 | 7 | 3.0 | - | 83% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 57% / 28% | 15% / 59% / 27% | 10% / 57% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 13% / 59% / 28% | 17% / 57% / 26% | 10% / 55% / 35% | 5% | 3.5 |
| 3 | 730 | 23% / 50% / 27% | 15% / 59% / 26% | 20% / 57% / 23% | 13% / 52% / 34% | 4% | 3.2 |
| 4 | 727 | 23% / 50% / 27% | 17% / 58% / 24% | 21% / 58% / 21% | 16% / 52% / 32% | 7% | 3.3 |
| 5 | 892 | 18% / 47% / 35% | 24% / 58% / 18% | 30% / 58% / 12% | 22% / 52% / 27% | 4% | 3.3 |
| 6 | 938 | 17% / 45% / 38% | 24% / 59% / 17% | 32% / 56% / 12% | 17% / 55% / 28% | 3% | 3.2 |
| 7 | 1001 | 16% / 42% / 42% | 26% / 56% / 17% | 38% / 51% / 11% | 17% / 53% / 31% | 2% | 3.1 |
| 8 | 1124 | 16% / 42% / 42% | 22% / 55% / 23% | 31% / 54% / 15% | 15% / 47% / 39% | 2% | 3.5 |
| 9 | 1117 | 15% / 41% / 45% | 19% / 69% / 12% | 17% / 78% / 6% | 17% / 56% / 28% | 2% | 1.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 8% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 4% | 5% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 2% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 94%, Quench Hall 6% | Foundry 93%, Quench Hall 7% |
| 7 | 7% | 3% | 4% | 1% | Foundry 71%, Quench Hall 29% | Foundry 89%, Quench Hall 11% | Foundry 89%, Quench Hall 11% |
| 8 | 6% | 0% | 0% | 0% | Foundry 69%, Quench Hall 31% | Foundry 65%, Quench Hall 35% | Foundry 64%, Quench Hall 36% |
| 9 | 3% | 10% | 28% | 28% | Foundry 66%, Quench Hall 34% | Foundry 71%, Quench Hall 29% | Foundry 50%, Quench Hall 50% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 69%, scout 31% | 73% | 4% | brute 68%, scout 32% | 93% / 6% / 0% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 57%, scout 31%, spitter 12% | 65% | 5% | brute 58%, scout 36%, spitter 6% | 92% / 8% / 1% / 0% |
| 3 | 21 | strike 91%, shot 9% | brute 51%, scout 24%, skulker 15%, spitter 9% | 53% | 3% | brute 62%, scout 31%, spitter 5%, skulker 2% | 91% / 8% / 1% / 0% |
| 4 | 41 | strike 95%, shot 5% | brute 45%, scout 22%, skulker 15%, relay 13%, spitter 5% | 57% | 4% | brute 47%, scout 26%, relay 20%, skulker 5% | 90% / 9% / 1% / 0% |
| 5 | 75 | strike 91%, shot 9% | bulwark 28%, brute 23%, scout 19%, skulker 15%, spitter 9% | 40% | 3% | scout 31%, bulwark 22%, brute 21%, relay 11% | 89% / 10% / 1% / 0% |
| 6 | 93 | strike 73%, shot 14%, floor 13% | brute 25%, scout 20%, skulker 15%, spitter 14%, pod:seeder 13% | 35% | 3% | scout 31%, brute 26%, spitter 12%, bulwark 12% | 85% / 13% / 2% / 0% |
| 7 | 106 | strike 89%, shot 8%, floor 3% | brute 28%, skulker 25%, bulwark 17%, scout 16%, spitter 8% | 32% | 2% | brute 27%, skulker 19%, scout 19%, bulwark 18% | 83% / 14% / 2% / 0% |
| 8 | 103 | strike 90%, shot 7%, floor 3% | brute 34%, bulwark 19%, skulker 17%, scout 14%, spitter 7% | 31% | 1% | scout 28%, brute 25%, skulker 23%, relay 12% | 84% / 14% / 2% / 0% |
| 9 | 106 | strike 85%, shot 10%, floor 5% | scout 40%, skulker 23%, brute 14%, spitter 10%, bulwark 8% | 63% | 5% | scout 37%, brute 24%, spitter 16%, bulwark 13% | 70% / 24% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 44% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.0 |
| 3 | 14% | 39% | 11% | 2.6 |
| 4 | 10% | 45% | 13% | 4.0 |
| 5 | 10% | 33% | 12% | 3.1 |
| 6 | 11% | 25% | 11% | 2.9 |
| 7 | 11% | 23% | 11% | 2.3 |
| 8 | 10% | 16% | 8% | 1.2 |
| 9 | 20% | 17% | 9% | 1.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 3 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 4 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 5 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 6 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 7 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 8 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 9 | 0.0 | rifle 100% | rifle 83%, melee 17% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 13% |
| 3 | brute 46%, scout 35%, skulker 10%, spitter 10% |
| 4 | brute 42%, scout 32%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 30%, scout 26%, spitter 14%, skulker 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 25%, spitter 18%, skulker 13%, seeder 7%, relay 4%, bulwark 4% |
| 7 | brute 25%, scout 24%, spitter 17%, skulker 15%, relay 8%, bulwark 8%, seeder 3% |
| 8 | brute 24%, scout 19%, spitter 16%, skulker 14%, seeder 10%, relay 9%, bulwark 8% |
| 9 | brute 21%, scout 21%, spitter 20%, skulker 14%, bulwark 9%, relay 8%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 435 | 0 | 0 |
| ablativePlates | 427 | 0 | 0 |
| glassChamber | 426 | 0 | 0 |
| reservoirMesh | 426 | 0 | 0 |
| burstChamber | 423 | 0 | 0 |
| slipstreamBaffles | 420 | 0 | 0 |
| reverbChamber | 409 | 0 | 0 |
| disruptor | 390 | 0 | 0 |
| nanosplice | 388 | 0 | 0 |
| shotgun | 222 | 0 | 0 |
