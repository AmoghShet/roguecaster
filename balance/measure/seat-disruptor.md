# Measurement: seat-disruptor

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat disruptor. Scripted player: tools/balance/pilot.js.

- Last wave: mean 4.94 (standard error 0.08), median 5, middle half 4 to 6, range 1 to 8.
- Share of runs entering wave: 2: 98%, 3: 93%, 4: 83%, 5: 70%, 6: 38%, 7: 10%, 8: 1%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 150 s, middle half 105 to 197 s. Share of all play time spent in waves 1 and 2: 32%.
- What dealt the last blow: brute 46%, scout 23%, skulker 10%, spitter 9%, bulwark 8%, pod:seeder 5%.
- Where the last blow came from: in view 55%, out of view, marked 38%, underfoot 5%, out of view, unmarked 2%.
- Refits per run: median 4. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 6 | 7 | 2 | 0.0 | 21.5 | 100% | 100% (82% to 100%) | 2.8 / 5.3 | 0.0 |
| 2 | 294 | 14 | 8 | 3 | 0.0 | 27.3 | 100% | 100% (86% to 100%) | 2.5 / 6.1 | 0.0 |
| 3 | 280 | 31 | 10 | 4 | 0.0 | 31.9 | 100% | 100% (81% to 100%) | 2.9 / 7.4 | 0.0 |
| 4 | 249 | 39 | 11 | 5 | 0.0 | 42.2 | 100% | 90% (79% to 100%) | 9.0 / 16.3 | 0.0 |
| 5 | 210 | 95 | 12 | 6 | 1.0 | 51.3 | 96% | 82% (66% to 100%) | 11.0 / 18.1 | 0.0 |
| 6 | 115 | 84 | 14 | 6 | 1.0 | 49.6 | 89% | 72% (49% to 100%) | 10.9 / 19.9 | 0.0 |
| 7 | 31 | 27 | 16 | 6 | 2.0 | 61.9 | 79% | 92% (76% to 100%) | 8.2 / 11.5 | 0.0 |
| 8 | 4 | 4 | 18 | 6 | 2.0 | - | 99% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 58% / 27% | 17% / 59% / 24% | 11% / 55% / 34% | 5% | 3.4 |
| 2 | 560 | 18% / 49% / 33% | 16% / 58% / 26% | 21% / 57% / 22% | 11% / 54% / 35% | 5% | 3.4 |
| 3 | 730 | 23% / 50% / 27% | 17% / 59% / 23% | 23% / 59% / 17% | 14% / 55% / 31% | 4% | 3.2 |
| 4 | 735 | 23% / 50% / 27% | 19% / 59% / 22% | 27% / 58% / 16% | 17% / 54% / 29% | 6% | 3.2 |
| 5 | 893 | 18% / 47% / 35% | 27% / 58% / 16% | 34% / 55% / 11% | 19% / 55% / 26% | 3% | 2.9 |
| 6 | 962 | 17% / 45% / 38% | 26% / 57% / 16% | 32% / 56% / 12% | 20% / 47% / 33% | 2% | 3.2 |
| 7 | 1059 | 16% / 43% / 41% | 23% / 65% / 12% | 28% / 65% / 7% | 19% / 47% / 34% | 2% | 3.1 |
| 8 | 1123 | 16% / 42% / 42% | 13% / 52% / 36% | 17% / 56% / 28% | 11% / 28% / 61% | 2% | 2.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 3% | 6% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 6% | 9% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 7% | 8% | 9% | Foundry 81%, Quench Hall 19% | Foundry 93%, Quench Hall 7% | Foundry 92%, Quench Hall 8% |
| 6 | 5% | 4% | 6% | 4% | Foundry 77%, Quench Hall 23% | Foundry 89%, Quench Hall 11% | Foundry 87%, Quench Hall 13% |
| 7 | 7% | 11% | 14% | 10% | Foundry 72%, Quench Hall 28% | Foundry 75%, Quench Hall 25% | Foundry 70%, Quench Hall 30% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 54%, Quench Hall 46% | Foundry 50%, Quench Hall 50% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 76%, scout 24% | 70% | 2% | brute 76%, scout 24% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 84%, shot 16% | brute 57%, scout 26%, spitter 16% | 57% | 4% | brute 59%, scout 30%, spitter 10% | 91% / 8% / 1% / 0% |
| 3 | 34 | strike 92%, shot 8% | brute 55%, scout 22%, skulker 14%, spitter 8% | 49% | 4% | brute 64%, scout 26%, skulker 5%, spitter 5% | 90% / 9% / 1% / 0% |
| 4 | 48 | strike 93%, shot 7% | brute 42%, scout 24%, skulker 16%, relay 11%, spitter 7% | 50% | 4% | brute 42%, scout 28%, relay 19%, skulker 7% | 90% / 9% / 1% / 0% |
| 5 | 99 | strike 91%, shot 9% | brute 32%, bulwark 21%, skulker 17%, scout 16%, spitter 9% | 34% | 3% | brute 31%, scout 20%, bulwark 19%, skulker 13% | 87% / 11% / 1% / 0% |
| 6 | 99 | strike 80%, shot 12%, floor 9% | brute 36%, skulker 17%, scout 17%, spitter 12%, bulwark 9% | 32% | 1% | brute 43%, scout 24%, bulwark 12%, skulker 10% | 84% / 13% / 2% / 0% |
| 7 | 103 | strike 87%, shot 10%, floor 4% | brute 33%, skulker 23%, scout 20%, spitter 10%, bulwark 10% | 34% | 4% | brute 35%, skulker 29%, scout 22%, spitter 9% | 83% / 15% / 3% / 0% |
| 8 | 115 | strike 93%, shot 4%, floor 3% | brute 50%, scout 23%, skulker 20%, spitter 4%, pod:seeder 3% | 57% | 6% | brute 68%, skulker 18%, scout 14% | 77% / 20% / 3% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 19% | 39% | 4% | 0.0 |
| 2 | 15% | 34% | 8% | 0.8 |
| 3 | 13% | 32% | 9% | 2.0 |
| 4 | 10% | 39% | 11% | 3.1 |
| 5 | 9% | 27% | 10% | 2.1 |
| 6 | 11% | 21% | 9% | 2.0 |
| 7 | 10% | 14% | 7% | 1.3 |
| 8 | 16% | 16% | 4% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 3 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 4 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 5 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 6 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 7 | 0.0 | rifle 100% | rifle 89%, melee 11% |
| 8 | 0.0 | rifle 100% | rifle 83%, melee 17% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 13% |
| 3 | brute 47%, scout 33%, skulker 10%, spitter 9% |
| 4 | brute 40%, scout 34%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 29%, scout 27%, spitter 14%, skulker 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 25%, spitter 19%, skulker 13%, seeder 7%, bulwark 4%, relay 3% |
| 7 | brute 28%, scout 22%, skulker 16%, spitter 14%, relay 9%, bulwark 8%, seeder 3% |
| 8 | brute 28%, spitter 19%, skulker 16%, bulwark 12%, scout 12%, relay 10%, seeder 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 385 | 0 | 0 |
| disruptor | 380 | 0 | 0 |
| glassChamber | 379 | 0 | 0 |
| ablativePlates | 378 | 0 | 0 |
| burstChamber | 374 | 0 | 0 |
| kitingProtocol | 373 | 0 | 0 |
| slipstreamBaffles | 365 | 0 | 0 |
| reverbChamber | 364 | 0 | 0 |
| reservoirMesh | 357 | 0 | 0 |
| shotgun | 194 | 0 | 0 |
