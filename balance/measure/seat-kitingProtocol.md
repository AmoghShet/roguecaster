# Measurement: seat-kitingProtocol

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat kitingProtocol. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.10 (standard error 0.08), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 87%, 5: 74%, 6: 40%, 7: 13%, 8: 2%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 149 s, middle half 115 to 191 s. Share of all play time spent in waves 1 and 2: 31%.
- What dealt the last blow: brute 50%, scout 22%, bulwark 9%, skulker 8%, spitter 8%, pod:seeder 3%.
- Where the last blow came from: in view 62%, out of view, marked 35%, underfoot 3%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (100% to 100%) | 2.8 / 5.1 | 0.0 |
| 2 | 297 | 12 | 8 | 3 | 0.0 | 25.7 | 100% | 100% (91% to 100%) | 2.6 / 6.2 | 0.0 |
| 3 | 285 | 25 | 10 | 4 | 0.0 | 30.9 | 100% | 100% (81% to 100%) | 3.0 / 7.5 | 0.0 |
| 4 | 260 | 38 | 11 | 5 | 0.0 | 41.3 | 100% | 90% (79% to 100%) | 7.5 / 14.9 | 0.0 |
| 5 | 222 | 101 | 12 | 6 | 1.0 | 47.0 | 96% | 85% (66% to 100%) | 9.6 / 14.9 | 0.0 |
| 6 | 121 | 83 | 14 | 6 | 1.0 | 47.8 | 95% | 75% (64% to 100%) | 7.0 / 13.4 | 0.0 |
| 7 | 38 | 32 | 16 | 6 | 2.0 | 62.5 | 84% | 57% (39% to 93%) | 10.4 / 18.2 | 0.0 |
| 8 | 6 | 5 | 17 | 7 | 2.0 | 53.3 | 67% | 73% (73% to 73%) | 2.4 / 2.4 | 0.0 |
| 9 | 1 | 1 | 18 | 7 | 3.0 | - | 86% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 60% / 25% | 12% / 54% / 34% | 6% | 3.3 |
| 2 | 562 | 18% / 49% / 33% | 16% / 60% / 25% | 21% / 57% / 22% | 12% / 52% / 36% | 5% | 3.2 |
| 3 | 724 | 23% / 50% / 27% | 17% / 60% / 23% | 22% / 60% / 18% | 13% / 52% / 34% | 4% | 3.2 |
| 4 | 722 | 23% / 50% / 27% | 20% / 59% / 21% | 27% / 59% / 14% | 16% / 55% / 29% | 6% | 3.1 |
| 5 | 886 | 18% / 47% / 35% | 28% / 56% / 15% | 37% / 53% / 10% | 20% / 57% / 23% | 3% | 2.9 |
| 6 | 929 | 17% / 45% / 38% | 29% / 55% / 16% | 35% / 54% / 11% | 19% / 53% / 27% | 3% | 3.0 |
| 7 | 1058 | 16% / 43% / 41% | 27% / 55% / 18% | 35% / 53% / 12% | 15% / 49% / 36% | 2% | 2.9 |
| 8 | 1112 | 15% / 43% / 42% | 0% / 66% / 34% | 0% / 77% / 23% | 0% / 21% / 79% | 2% | 3.7 |
| 9 | 1223 | 15% / 44% / 41% | 0% / 61% / 39% | 0% / 63% / 38% | 0% / 25% / 75% | 2% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 5% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 7% | 10% | 7% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 5% | 6% | 6% | Foundry 81%, Quench Hall 19% | Foundry 95%, Quench Hall 5% | Foundry 94%, Quench Hall 6% |
| 6 | 6% | 3% | 5% | 3% | Foundry 77%, Quench Hall 23% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 7 | 7% | 8% | 9% | 7% | Foundry 72%, Quench Hall 28% | Foundry 76%, Quench Hall 24% | Foundry 75%, Quench Hall 25% |
| 8 | 6% | 0% | 0% | 0% | Foundry 69%, Quench Hall 31% | Foundry 42%, Quench Hall 58% | Foundry 43%, Quench Hall 57% |
| 9 | 3% | 0% | 0% | 0% | Foundry 69%, Quench Hall 31% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 73%, scout 27% | 64% | 3% | brute 68%, scout 32% | 94% / 6% / 0% / 0% |
| 2 | 11 | strike 86%, shot 14% | brute 63%, scout 23%, spitter 14% | 55% | 3% | brute 63%, scout 30%, spitter 7% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 92%, shot 8% | brute 57%, scout 21%, skulker 13%, spitter 8% | 47% | 3% | brute 63%, scout 28%, skulker 5%, spitter 4% | 91% / 8% / 1% / 0% |
| 4 | 39 | strike 93%, shot 7% | brute 47%, scout 19%, skulker 15%, relay 12%, spitter 7% | 44% | 4% | brute 41%, scout 26%, relay 21%, skulker 6% | 90% / 9% / 1% / 0% |
| 5 | 96 | strike 88%, shot 12% | brute 31%, bulwark 20%, scout 17%, skulker 16%, spitter 12% | 37% | 4% | brute 28%, scout 26%, bulwark 17%, skulker 13% | 86% / 12% / 1% / 0% |
| 6 | 99 | strike 74%, shot 15%, floor 10% | brute 32%, scout 18%, skulker 16%, spitter 15%, pod:seeder 10% | 31% | 2% | brute 32%, scout 27%, skulker 18%, spitter 16% | 84% / 14% / 2% / 0% |
| 7 | 108 | strike 88%, shot 9%, floor 3% | brute 42%, skulker 22%, scout 14%, spitter 9%, bulwark 9% | 16% | 0% | brute 50%, spitter 17%, skulker 14%, relay 11% | 86% / 13% / 1% / 0% |
| 8 | 105 | strike 85%, shot 12%, floor 2% | bulwark 30%, brute 27%, skulker 18%, spitter 12%, scout 11% | 22% | 0% | bulwark 46%, spitter 28%, scout 26% | 80% / 19% / 2% / 0% |
| 9 | 102 | strike 59%, shot 41% | brute 59%, spitter 41% | 0% | 0% | - | 96% / 4% / 0% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 40% | 4% | 0.0 |
| 2 | 16% | 35% | 7% | 0.3 |
| 3 | 13% | 34% | 9% | 2.1 |
| 4 | 10% | 39% | 10% | 2.6 |
| 5 | 10% | 26% | 11% | 2.4 |
| 6 | 11% | 19% | 9% | 2.3 |
| 7 | 11% | 16% | 9% | 1.5 |
| 8 | 9% | 7% | 5% | 0.9 |
| 9 | 11% | 20% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 3 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 4 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 5 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 6 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 7 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 8 | 0.0 | rifle 100% | rifle 94%, melee 6% |
| 9 | 0.0 | rifle 100% | rifle 88%, melee 13% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 42%, scout 32%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 30%, scout 26%, spitter 14%, skulker 14%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 26%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 27%, scout 21%, spitter 16%, skulker 16%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 23%, spitter 17%, scout 17%, skulker 14%, seeder 11%, relay 11%, bulwark 8% |
| 9 | brute 28%, scout 28%, spitter 17%, bulwark 11%, seeder 6%, relay 6%, skulker 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 405 | 0 | 0 |
| slipstreamBaffles | 400 | 0 | 0 |
| glassChamber | 392 | 0 | 0 |
| ablativePlates | 389 | 0 | 0 |
| reverbChamber | 388 | 0 | 0 |
| kitingProtocol | 382 | 0 | 0 |
| disruptor | 377 | 0 | 0 |
| reservoirMesh | 365 | 0 | 0 |
| burstChamber | 364 | 0 | 0 |
| shotgun | 228 | 0 | 0 |
