# Measurement: seat-glassChamber

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat glassChamber. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.04 (standard error 0.12), median 5, middle half 4 to 7, range 1 to 10.
- Share of runs entering wave: 2: 95%, 3: 86%, 4: 75%, 5: 64%, 6: 49%, 7: 25%, 8: 7%, 10: 1%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 146 s, middle half 79 to 197 s. Share of all play time spent in waves 1 and 2: 30%.
- What dealt the last blow: scout 37%, brute 33%, skulker 11%, spitter 10%, bulwark 6%, pod:seeder 3%.
- Where the last blow came from: in view 48%, out of view, marked 46%, out of view, unmarked 3%, underfoot 3%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 15 | 7 | 2 | 0.0 | 19.9 | 100% | 78% (68% to 78%) | 2.5 / 6.9 | 0.0 |
| 2 | 285 | 28 | 8 | 3 | 0.0 | 24.4 | 100% | 100% (83% to 100%) | 2.3 / 6.9 | 0.0 |
| 3 | 257 | 32 | 10 | 4 | 0.0 | 29.1 | 100% | 100% (81% to 100%) | 2.6 / 7.3 | 0.0 |
| 4 | 225 | 33 | 11 | 5 | 0.0 | 37.5 | 100% | 100% (87% to 100%) | 7.4 / 15.3 | 0.0 |
| 5 | 192 | 45 | 12 | 6 | 1.0 | 43.4 | 100% | 86% (63% to 100%) | 8.7 / 15.1 | 0.0 |
| 6 | 147 | 71 | 14 | 6 | 1.0 | 40.2 | 94% | 85% (60% to 100%) | 7.5 / 12.1 | 0.0 |
| 7 | 76 | 56 | 16 | 6 | 2.0 | 53.1 | 90% | 100% (66% to 100%) | 11.2 / 15.8 | 0.0 |
| 8 | 20 | 13 | 18 | 7 | 2.0 | 68.1 | 100% | 76% (69% to 100%) | 13.0 / 19.1 | 0.0 |
| 9 | 7 | 5 | 19 | 7 | 3.0 | 60.7 | 92% | 77% (65% to 88%) | 8.7 / 14.5 | 0.0 |
| 10 | 2 | 2 | 20 | 7 | 3.0 | - | 85% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 57% / 29% | 14% / 57% / 28% | 10% / 57% / 33% | 5% | 3.4 |
| 2 | 560 | 18% / 49% / 33% | 13% / 58% / 29% | 15% / 56% / 29% | 11% / 56% / 33% | 5% | 3.5 |
| 3 | 724 | 23% / 50% / 27% | 14% / 58% / 28% | 18% / 56% / 26% | 12% / 56% / 32% | 4% | 3.4 |
| 4 | 715 | 23% / 50% / 27% | 15% / 58% / 27% | 17% / 59% / 24% | 16% / 51% / 34% | 6% | 3.5 |
| 5 | 876 | 18% / 47% / 35% | 22% / 59% / 18% | 30% / 56% / 14% | 20% / 54% / 25% | 4% | 3.3 |
| 6 | 927 | 17% / 45% / 38% | 27% / 56% / 17% | 34% / 51% / 15% | 24% / 51% / 25% | 3% | 3.4 |
| 7 | 999 | 16% / 43% / 41% | 24% / 56% / 20% | 29% / 56% / 15% | 16% / 48% / 36% | 2% | 3.2 |
| 8 | 1115 | 16% / 43% / 41% | 17% / 62% / 20% | 19% / 61% / 20% | 12% / 44% / 44% | 2% | 3.6 |
| 9 | 1144 | 16% / 43% / 41% | 7% / 70% / 23% | 12% / 72% / 16% | 4% / 53% / 44% | 2% | 3.4 |
| 10 | 1368 | 14% / 41% / 46% | 33% / 67% / 0% | 30% / 70% / 0% | 0% / 60% / 40% | 1% | 3.3 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 2% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 6% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 19% | 3% | 4% | 5% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 1% | 2% | 1% | Foundry 76%, Quench Hall 24% | Foundry 92%, Quench Hall 8% | Foundry 89%, Quench Hall 11% |
| 7 | 7% | 6% | 8% | 7% | Foundry 71%, Quench Hall 29% | Foundry 84%, Quench Hall 16% | Foundry 82%, Quench Hall 18% |
| 8 | 7% | 4% | 2% | 2% | Foundry 69%, Quench Hall 31% | Foundry 74%, Quench Hall 26% | Foundry 71%, Quench Hall 29% |
| 9 | 3% | 11% | 14% | 9% | Foundry 68%, Quench Hall 32% | Foundry 57%, Quench Hall 43% | Foundry 51%, Quench Hall 49% |
| 10 | 13% | 3% | 0% | 30% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 88%, Quench Hall 3%, Slag Deep 9% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 66%, scout 34% | 82% | 3% | brute 68%, scout 32% | 93% / 6% / 1% / 0% |
| 2 | 0 | strike 88%, shot 12% | brute 52%, scout 36%, spitter 12% | 72% | 6% | brute 57%, scout 36%, spitter 7% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 92%, shot 8% | brute 51%, scout 29%, skulker 11%, spitter 8% | 64% | 3% | brute 60%, scout 34%, skulker 4%, spitter 3% | 91% / 8% / 1% / 0% |
| 4 | 33 | strike 93%, shot 7% | brute 38%, scout 26%, skulker 17%, relay 12%, spitter 7% | 60% | 4% | brute 48%, scout 28%, relay 16%, skulker 4% | 92% / 7% / 1% / 0% |
| 5 | 52 | strike 87%, shot 13% | bulwark 23%, brute 21%, scout 20%, skulker 16%, spitter 13% | 40% | 3% | scout 31%, brute 22%, bulwark 20%, relay 14% | 90% / 9% / 1% / 0% |
| 6 | 76 | strike 69%, shot 18%, floor 13% | brute 25%, spitter 18%, skulker 18%, scout 16%, pod:seeder 13% | 41% | 3% | brute 35%, scout 24%, spitter 16%, skulker 14% | 86% / 12% / 2% / 0% |
| 7 | 82 | strike 86%, shot 11%, floor 3% | scout 25%, skulker 24%, brute 23%, bulwark 11%, spitter 11% | 40% | 3% | scout 35%, skulker 21%, brute 16%, bulwark 15% | 83% / 14% / 2% / 0% |
| 8 | 81 | strike 86%, shot 10%, floor 4% | brute 27%, scout 22%, skulker 16%, bulwark 16%, spitter 10% | 27% | 3% | scout 25%, brute 19%, relay 18%, skulker 16% | 87% / 12% / 1% / 0% |
| 9 | 86 | strike 88%, shot 7%, floor 5% | scout 45%, skulker 21%, bulwark 17%, spitter 7%, pod:seeder 5% | 42% | 6% | scout 60%, skulker 27%, brute 13% | 85% / 12% / 2% / 0% |
| 10 | 82 | strike 80%, floor 20% | scout 49%, skulker 32%, pod:seeder 20% | 39% | 0% | skulker 100% | 83% / 17% / 1% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 47% | 4% | 0.0 |
| 2 | 17% | 44% | 8% | 0.0 |
| 3 | 14% | 44% | 10% | 2.0 |
| 4 | 11% | 49% | 11% | 2.8 |
| 5 | 10% | 37% | 11% | 2.9 |
| 6 | 11% | 28% | 11% | 2.5 |
| 7 | 11% | 25% | 10% | 1.3 |
| 8 | 9% | 25% | 10% | 0.4 |
| 9 | 12% | 18% | 8% | 0.6 |
| 10 | 18% | 14% | 3% | 0.6 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 3 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 4 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 5 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 6 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 7 | 0.0 | rifle 100% | rifle 94%, melee 6% |
| 8 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 9 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 10 | 0.0 | rifle 100% | rifle 90%, melee 10% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 36%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 30%, scout 26%, spitter 14%, skulker 14%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 25%, spitter 19%, skulker 13%, seeder 7%, bulwark 4%, relay 4% |
| 7 | brute 26%, scout 25%, spitter 17%, skulker 15%, relay 7%, bulwark 7%, seeder 3% |
| 8 | scout 23%, brute 23%, spitter 15%, skulker 13%, relay 10%, bulwark 9%, seeder 7% |
| 9 | scout 26%, brute 23%, spitter 12%, skulker 10%, relay 10%, bulwark 10%, seeder 9% |
| 10 | scout 21%, brute 21%, spitter 21%, seeder 10%, skulker 10%, relay 10%, bulwark 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 424 | 0 | 0 |
| reverbChamber | 412 | 0 | 0 |
| kitingProtocol | 399 | 0 | 0 |
| slipstreamBaffles | 396 | 0 | 0 |
| glassChamber | 382 | 0 | 0 |
| nanosplice | 370 | 0 | 0 |
| ablativePlates | 360 | 0 | 0 |
| disruptor | 353 | 0 | 0 |
| burstChamber | 345 | 0 | 0 |
| shotgun | 192 | 0 | 0 |
