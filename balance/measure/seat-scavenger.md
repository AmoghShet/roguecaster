# Measurement: seat-scavenger

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat scavenger. Scripted player: tools/balance/pilot.js.

- Last wave: mean 4.99 (standard error 0.07), median 5, middle half 4 to 6, range 1 to 8.
- Share of runs entering wave: 2: 99%, 3: 96%, 4: 87%, 5: 72%, 6: 34%, 7: 10%, 8: 1%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 147 s, middle half 111 to 191 s. Share of all play time spent in waves 1 and 2: 31%.
- What dealt the last blow: brute 46%, scout 23%, skulker 11%, spitter 10%, bulwark 8%, pod:seeder 3%.
- Where the last blow came from: in view 56%, out of view, marked 39%, underfoot 3%, out of view, unmarked 2%.
- Refits per run: median 4. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.1 | 0.0 |
| 2 | 297 | 8 | 8 | 3 | 0.0 | 26.0 | 100% | 100% (88% to 100%) | 2.3 / 6.8 | 0.0 |
| 3 | 289 | 29 | 11 | 4 | 0.0 | 31.2 | 100% | 100% (85% to 100%) | 2.7 / 5.6 | 0.0 |
| 4 | 260 | 43 | 13 | 5 | 0.0 | 42.7 | 100% | 100% (79% to 100%) | 7.7 / 17.4 | 0.0 |
| 5 | 217 | 115 | 14 | 6 | 1.0 | 50.4 | 100% | 89% (70% to 100%) | 10.9 / 15.7 | 0.0 |
| 6 | 102 | 72 | 15 | 6 | 1.0 | 49.9 | 95% | 74% (57% to 100%) | 9.3 / 18.7 | 0.0 |
| 7 | 30 | 27 | 19 | 6 | 2.0 | 64.9 | 81% | 87% (81% to 94%) | 11.3 / 15.6 | 0.0 |
| 8 | 3 | 3 | 21 | 7 | 2.0 | - | 94% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 58% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 15% / 58% / 27% | 20% / 55% / 25% | 13% / 52% / 36% | 5% | 3.4 |
| 3 | 728 | 23% / 50% / 27% | 17% / 57% / 26% | 23% / 58% / 20% | 12% / 54% / 34% | 4% | 3.1 |
| 4 | 730 | 23% / 50% / 27% | 21% / 59% / 21% | 29% / 57% / 15% | 18% / 54% / 29% | 6% | 3.0 |
| 5 | 897 | 18% / 47% / 35% | 30% / 56% / 14% | 39% / 52% / 9% | 24% / 55% / 21% | 3% | 2.8 |
| 6 | 947 | 17% / 45% / 38% | 32% / 55% / 13% | 40% / 50% / 10% | 25% / 54% / 22% | 2% | 2.9 |
| 7 | 1032 | 16% / 43% / 41% | 38% / 54% / 8% | 50% / 44% / 6% | 25% / 55% / 20% | 2% | 2.7 |
| 8 | 1173 | 17% / 43% / 40% | 30% / 61% / 9% | 33% / 58% / 8% | 33% / 67% / 0% | 2% | 2.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 1% | 1% | 1% | Foundry 81%, Quench Hall 19% | Foundry 99%, Quench Hall 1% | Foundry 99%, Quench Hall 1% |
| 6 | 5% | 1% | 2% | 0% | Foundry 77%, Quench Hall 23% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 7 | 7% | 2% | 4% | 2% | Foundry 71%, Quench Hall 29% | Foundry 93%, Quench Hall 7% | Foundry 90%, Quench Hall 10% |
| 8 | 6% | 1% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 73%, scout 27% | 76% | 2% | brute 74%, scout 26% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 85%, shot 15% | brute 53%, scout 32%, spitter 15% | 58% | 4% | brute 56%, scout 37%, spitter 7% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 94%, shot 6% | brute 51%, scout 28%, skulker 15%, spitter 6% | 50% | 2% | brute 59%, scout 32%, spitter 5%, skulker 5% | 90% / 9% / 1% / 0% |
| 4 | 48 | strike 95%, shot 5% | brute 52%, scout 21%, skulker 13%, relay 9%, spitter 5% | 51% | 5% | brute 54%, scout 23%, relay 14%, skulker 5% | 90% / 9% / 1% / 0% |
| 5 | 98 | strike 88%, shot 12% | brute 36%, bulwark 17%, skulker 16%, scout 16%, spitter 12% | 34% | 2% | brute 39%, scout 19%, bulwark 16%, skulker 11% | 86% / 12% / 2% / 0% |
| 6 | 103 | strike 76%, shot 16%, floor 8% | brute 30%, scout 22%, spitter 16%, skulker 15%, pod:seeder 8% | 32% | 2% | scout 33%, brute 31%, spitter 16%, skulker 14% | 83% / 14% / 3% / 0% |
| 7 | 99 | strike 81%, shot 17%, floor 2% | skulker 26%, brute 26%, scout 23%, spitter 17%, bulwark 5% | 32% | 3% | brute 25%, scout 24%, spitter 23%, skulker 23% | 84% / 13% / 3% / 0% |
| 8 | 103 | strike 88%, shot 11%, floor 1% | scout 51%, skulker 27%, spitter 11%, bulwark 9%, pod:seeder 1% | 49% | 9% | scout 53%, skulker 28%, bulwark 19% | 86% / 12% / 2% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 37% | 7% | 0.2 |
| 3 | 13% | 33% | 7% | 1.5 |
| 4 | 10% | 39% | 10% | 2.5 |
| 5 | 10% | 27% | 11% | 2.5 |
| 6 | 11% | 22% | 9% | 1.7 |
| 7 | 12% | 21% | 9% | 1.0 |
| 8 | 15% | 17% | 6% | 1.5 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 3 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 4 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 5 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 6 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 7 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 8 | 0.0 | rifle 100% | rifle 75%, melee 25% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 12% |
| 3 | brute 48%, scout 34%, skulker 9%, spitter 8% |
| 4 | brute 43%, scout 34%, skulker 10%, relay 8%, spitter 6% |
| 5 | brute 34%, scout 26%, spitter 13%, skulker 13%, bulwark 7%, relay 6% |
| 6 | brute 29%, scout 27%, spitter 19%, skulker 12%, seeder 7%, bulwark 3%, relay 3% |
| 7 | brute 28%, scout 24%, spitter 18%, skulker 14%, bulwark 7%, relay 6%, seeder 3% |
| 8 | scout 27%, brute 26%, spitter 13%, skulker 11%, relay 10%, bulwark 6%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 402 | 0 | 0 |
| glassChamber | 401 | 0 | 0 |
| reservoirMesh | 384 | 0 | 0 |
| reverbChamber | 381 | 0 | 0 |
| nanosplice | 375 | 0 | 0 |
| slipstreamBaffles | 374 | 0 | 0 |
| ablativePlates | 372 | 0 | 0 |
| disruptor | 365 | 0 | 0 |
| burstChamber | 355 | 0 | 0 |
| shotgun | 185 | 0 | 0 |
