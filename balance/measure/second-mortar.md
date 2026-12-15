# Measurement: second-mortar

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second mortar, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 4.98 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 10.
- Share of runs entering wave: 2: 99%, 3: 92%, 4: 81%, 5: 67%, 6: 41%, 7: 13%, 8: 3%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 145 s, middle half 94 to 193 s. Share of all play time spent in waves 1 and 2: 31%.
- What dealt the last blow: brute 41%, scout 27%, skulker 11%, bulwark 8%, spitter 8%, pod:seeder 5%, id,kind,x,y 0%.
- Where the last blow came from: in view 57%, out of view, marked 37%, underfoot 5%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 81%. Different socket sets at the end: 42 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 4 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.7 / 7.3 | 0.0 |
| 2 | 296 | 19 | 8 | 3 | 0.0 | 24.8 | 100% | 100% (86% to 100%) | 2.5 / 7.3 | 0.0 |
| 3 | 277 | 33 | 10 | 4 | 0.0 | 30.0 | 100% | 100% (79% to 100%) | 2.7 / 7.8 | 0.0 |
| 4 | 244 | 43 | 11 | 5 | 0.0 | 40.9 | 100% | 95% (79% to 100%) | 7.9 / 15.6 | 0.0 |
| 5 | 201 | 77 | 12 | 6 | 1.0 | 47.5 | 97% | 82% (65% to 100%) | 10.7 / 17.3 | 0.0 |
| 6 | 124 | 85 | 14 | 6 | 1.0 | 45.3 | 85% | 82% (64% to 100%) | 8.4 / 15.2 | 0.0 |
| 7 | 39 | 31 | 17 | 6 | 2.0 | 52.0 | 93% | 71% (49% to 88%) | 9.9 / 18.5 | 0.0 |
| 8 | 8 | 5 | 17 | 7 | 2.0 | 75.3 | 79% | 67% (59% to 75%) | 15.5 / 18.9 | 0.0 |
| 9 | 3 | 2 | 20 | 7 | 3.0 | 89.1 | 75% | 100% (100% to 100%) | 20.9 / 20.9 | 0.0 |
| 10 | 1 | 1 | 17 | 6 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 58% / 27% | 16% / 59% / 26% | 11% / 57% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 59% / 27% | 15% / 59% / 26% | 12% / 51% / 37% | 5% | 3.4 |
| 3 | 725 | 23% / 50% / 27% | 15% / 59% / 26% | 19% / 60% / 22% | 13% / 55% / 33% | 4% | 3.2 |
| 4 | 719 | 23% / 50% / 27% | 18% / 58% / 24% | 23% / 59% / 18% | 16% / 53% / 31% | 6% | 3.2 |
| 5 | 888 | 18% / 47% / 35% | 25% / 56% / 19% | 32% / 54% / 13% | 21% / 51% / 28% | 3% | 3.0 |
| 6 | 944 | 17% / 45% / 38% | 27% / 60% / 14% | 34% / 56% / 10% | 19% / 54% / 27% | 2% | 2.9 |
| 7 | 1048 | 16% / 43% / 41% | 27% / 59% / 14% | 33% / 60% / 7% | 17% / 52% / 32% | 2% | 2.8 |
| 8 | 1164 | 16% / 43% / 41% | 20% / 66% / 13% | 16% / 71% / 13% | 15% / 54% / 32% | 3% | 3.8 |
| 9 | 1184 | 15% / 42% / 43% | 7% / 42% / 51% | 4% / 48% / 48% | 0% / 30% / 70% | 3% | 3.4 |
| 10 | 1365 | 12% / 42% / 47% | 20% / 57% / 23% | 0% / 100% / 0% | 0% / 100% / 0% | 3% | 3.4 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 6% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 4% | 4% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 2% | 2% | 1% | Foundry 77%, Quench Hall 23% | Foundry 93%, Quench Hall 7% | Foundry 92%, Quench Hall 8% |
| 7 | 7% | 4% | 6% | 7% | Foundry 72%, Quench Hall 28% | Foundry 86%, Quench Hall 14% | Foundry 84%, Quench Hall 16% |
| 8 | 7% | 10% | 11% | 9% | Foundry 70%, Quench Hall 30% | Foundry 69%, Quench Hall 31% | Foundry 65%, Quench Hall 35% |
| 9 | 3% | 12% | 22% | 15% | Foundry 67%, Quench Hall 33% | Foundry 39%, Quench Hall 61% | Foundry 22%, Quench Hall 78% |
| 10 | 13% | 0% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 99%, other 1% | brute 67%, scout 31%, id,kind,x,y 1% | 74% | 1% | brute 69%, scout 31% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 88%, shot 11%, other 1% | brute 57%, scout 31%, spitter 11%, id,kind,x,y 1% | 66% | 4% | brute 58%, scout 37%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 27 | strike 91%, shot 7%, other 2% | brute 52%, scout 23%, skulker 16%, spitter 7%, id,kind,x,y 2% | 53% | 3% | brute 64%, scout 27%, skulker 5%, spitter 4% | 90% / 9% / 1% / 0% |
| 4 | 43 | strike 94%, shot 5%, other 1% | brute 45%, scout 23%, skulker 15%, relay 11%, spitter 5% | 53% | 4% | brute 45%, scout 28%, relay 16%, skulker 8% | 90% / 9% / 1% / 0% |
| 5 | 86 | strike 90%, shot 10%, other 1% | brute 29%, bulwark 21%, scout 19%, skulker 16%, spitter 10% | 35% | 3% | scout 27%, brute 26%, bulwark 18%, relay 11% | 88% / 10% / 1% / 0% |
| 6 | 101 | strike 71%, shot 17%, floor 10%, other 3% | brute 33%, skulker 17%, spitter 17%, scout 15%, pod:seeder 10% | 30% | 2% | brute 29%, scout 23%, skulker 20%, spitter 16% | 82% / 15% / 2% / 0% |
| 7 | 105 | strike 88%, shot 9%, floor 3%, other 0% | brute 27%, scout 25%, skulker 22%, bulwark 12%, spitter 9% | 36% | 4% | brute 29%, scout 26%, spitter 17%, skulker 16% | 79% / 18% / 3% / 0% |
| 8 | 104 | strike 84%, shot 10%, floor 5% | bulwark 34%, skulker 27%, brute 15%, spitter 10%, pod:seeder 5% | 24% | 2% | skulker 32%, spitter 18%, scout 16%, bulwark 15% | 91% / 8% / 2% / 0% |
| 9 | 86 | strike 100% | skulker 66%, scout 22%, brute 12% | 38% | 9% | skulker 100% | 77% / 13% / 9% / 1% |
| 10 | 153 | strike 86%, shot 14% | brute 62%, bulwark 23%, spitter 14% | 44% | 0% | bulwark 53%, brute 47% | 65% / 33% / 1% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 42% | 4% | 0.0 |
| 2 | 16% | 41% | 8% | 0.0 |
| 3 | 14% | 38% | 9% | 1.7 |
| 4 | 11% | 41% | 11% | 2.8 |
| 5 | 10% | 29% | 9% | 1.9 |
| 6 | 11% | 24% | 10% | 2.2 |
| 7 | 12% | 20% | 8% | 1.4 |
| 8 | 7% | 21% | 9% | 2.4 |
| 9 | 8% | 22% | 0% | 0.0 |
| 10 | 10% | 25% | 7% | 2.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.6 | rifle 99%, mortar 1% | rifle 98%, melee 1%, aux 0% |
| 2 | 0.9 | rifle 99%, mortar 1% | rifle 97%, melee 3%, aux 0% |
| 3 | 1.5 | rifle 99%, mortar 1% | rifle 95%, melee 4%, aux 0% |
| 4 | 2.6 | rifle 98%, mortar 2% | rifle 95%, melee 4%, aux 1% |
| 5 | 3.7 | rifle 98%, mortar 2% | rifle 91%, melee 7%, aux 2% |
| 6 | 5.2 | rifle 97%, mortar 3% | rifle 89%, melee 8%, aux 3% |
| 7 | 3.8 | rifle 97%, mortar 3% | rifle 88%, melee 11%, aux 1% |
| 8 | 5.8 | rifle 98%, mortar 2% | rifle 95%, melee 2%, aux 2% |
| 9 | 8.7 | rifle 96%, mortar 4% | rifle 78%, melee 19%, aux 4% |
| 10 | 4.0 | rifle 98%, mortar 2% | rifle 100% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 38%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 30%, scout 26%, skulker 15%, spitter 13%, bulwark 8%, relay 7% |
| 6 | brute 31%, scout 24%, spitter 18%, skulker 13%, seeder 7%, relay 4%, bulwark 4% |
| 7 | scout 26%, brute 24%, spitter 16%, skulker 15%, relay 9%, bulwark 7%, seeder 4% |
| 8 | brute 30%, spitter 18%, skulker 16%, scout 13%, bulwark 9%, relay 8%, seeder 7% |
| 9 | scout 27%, brute 20%, skulker 15%, spitter 13%, relay 10%, bulwark 10%, seeder 5% |
| 10 | brute 47%, relay 12%, seeder 12%, spitter 12%, bulwark 12%, skulker 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 390 | 116 | 23 |
| glassChamber | 382 | 113 | 21 |
| reservoirMesh | 382 | 121 | 22 |
| slipstreamBaffles | 381 | 97 | 22 |
| disruptor | 380 | 110 | 14 |
| nanosplice | 374 | 115 | 10 |
| kitingProtocol | 369 | 81 | 8 |
| reverbChamber | 358 | 122 | 11 |
| ablativePlates | 356 | 88 | 17 |
| shotgun | 207 | 0 | 0 |
