# Measurement: seat-burstChamber

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat burstChamber. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.45 (standard error 0.09), median 6, middle half 5 to 7, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 85%, 5: 76%, 6: 53%, 7: 28%, 8: 9%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 162 s, middle half 115 to 206 s. Share of all play time spent in waves 1 and 2: 28%.
- What dealt the last blow: brute 34%, scout 31%, spitter 10%, skulker 10%, bulwark 9%, pod:seeder 5%, relay 0%.
- Where the last blow came from: in view 56%, out of view, marked 37%, underfoot 5%, out of view, unmarked 2%.
- Refits per run: median 5. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 4 | 7 | 2 | 0.0 | 20.0 | 100% | 100% (82% to 100%) | 2.6 / 7.2 | 0.0 |
| 2 | 296 | 10 | 8 | 3 | 0.0 | 24.6 | 100% | 100% (86% to 100%) | 2.6 / 7.1 | 0.0 |
| 3 | 286 | 31 | 10 | 4 | 0.0 | 29.3 | 100% | 100% (85% to 100%) | 2.7 / 7.4 | 0.0 |
| 4 | 255 | 28 | 11 | 5 | 0.0 | 40.1 | 100% | 92% (79% to 100%) | 8.5 / 15.5 | 0.0 |
| 5 | 227 | 69 | 12 | 6 | 1.0 | 42.8 | 100% | 89% (71% to 100%) | 9.0 / 16.1 | 0.0 |
| 6 | 158 | 74 | 14 | 6 | 1.0 | 42.9 | 95% | 93% (64% to 100%) | 7.5 / 15.2 | 0.0 |
| 7 | 84 | 57 | 17 | 6 | 2.0 | 55.0 | 100% | 87% (61% to 100%) | 11.3 / 19.1 | 0.0 |
| 8 | 27 | 26 | 18 | 7 | 2.0 | 59.9 | 94% | 86% (86% to 86%) | 10.8 / 10.8 | 0.0 |
| 9 | 1 | 1 | 20 | 7 | 3.0 | - | 93% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 57% / 28% | 15% / 57% / 28% | 11% / 54% / 35% | 6% | 3.4 |
| 2 | 561 | 18% / 49% / 33% | 14% / 58% / 28% | 16% / 58% / 26% | 11% / 57% / 32% | 5% | 3.5 |
| 3 | 733 | 23% / 50% / 27% | 14% / 60% / 26% | 18% / 61% / 21% | 13% / 56% / 31% | 4% | 3.3 |
| 4 | 730 | 23% / 50% / 27% | 17% / 60% / 23% | 21% / 59% / 19% | 18% / 54% / 28% | 6% | 3.3 |
| 5 | 893 | 18% / 47% / 35% | 24% / 59% / 17% | 30% / 57% / 13% | 18% / 56% / 26% | 4% | 3.1 |
| 6 | 936 | 17% / 45% / 38% | 23% / 59% / 19% | 29% / 56% / 15% | 16% / 51% / 33% | 3% | 3.4 |
| 7 | 1005 | 16% / 43% / 41% | 24% / 59% / 17% | 29% / 60% / 11% | 21% / 48% / 31% | 2% | 3.1 |
| 8 | 1133 | 16% / 42% / 42% | 30% / 54% / 16% | 32% / 55% / 13% | 18% / 58% / 24% | 1% | 3.1 |
| 9 | 1239 | 16% / 41% / 43% | 17% / 30% / 54% | 0% / 38% / 63% | 0% / 25% / 75% | 2% | 2.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 6% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 3% | 4% | 4% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 6 | 6% | 1% | 2% | 1% | Foundry 77%, Quench Hall 23% | Foundry 95%, Quench Hall 5% | Foundry 94%, Quench Hall 6% |
| 7 | 7% | 4% | 5% | 6% | Foundry 71%, Quench Hall 29% | Foundry 90%, Quench Hall 10% | Foundry 88%, Quench Hall 12% |
| 8 | 6% | 0% | 1% | 3% | Foundry 70%, Quench Hall 30% | Foundry 92%, Quench Hall 8% | Foundry 90%, Quench Hall 10% |
| 9 | 3% | 0% | 0% | 0% | Foundry 69%, Quench Hall 31% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 68%, scout 32% | 78% | 2% | brute 69%, scout 31% | 93% / 7% / 0% / 0% |
| 2 | 12 | strike 91%, shot 9% | brute 60%, scout 31%, spitter 9% | 67% | 4% | brute 64%, scout 32%, spitter 4% | 92% / 8% / 1% / 0% |
| 3 | 20 | strike 93%, shot 7% | brute 46%, scout 32%, skulker 15%, spitter 7% | 60% | 4% | brute 51%, scout 39%, skulker 5%, spitter 5% | 91% / 8% / 1% / 0% |
| 4 | 36 | strike 93%, shot 7% | brute 41%, scout 26%, relay 14%, skulker 13%, spitter 7% | 57% | 4% | brute 43%, scout 30%, relay 19%, spitter 4% | 91% / 8% / 1% / 0% |
| 5 | 71 | strike 91%, shot 9% | brute 25%, bulwark 22%, scout 19%, skulker 18%, spitter 9% | 42% | 3% | scout 28%, brute 26%, bulwark 21%, relay 12% | 88% / 10% / 1% / 0% |
| 6 | 91 | strike 72%, shot 16%, floor 12% | brute 25%, scout 21%, spitter 16%, skulker 14%, pod:seeder 12% | 37% | 2% | scout 34%, brute 26%, skulker 14%, spitter 14% | 86% / 12% / 2% / 0% |
| 7 | 100 | strike 84%, shot 12%, floor 3% | skulker 23%, brute 22%, scout 20%, bulwark 16%, spitter 12% | 32% | 2% | skulker 28%, scout 24%, brute 18%, spitter 15% | 84% / 13% / 2% / 0% |
| 8 | 107 | strike 81%, shot 11%, floor 8% | brute 26%, skulker 25%, scout 15%, bulwark 14%, spitter 11% | 44% | 5% | scout 26%, brute 21%, skulker 21%, bulwark 18% | 81% / 15% / 4% / 0% |
| 9 | 109 | shot 57%, strike 40%, floor 4% | spitter 57%, skulker 22%, scout 17%, pod:seeder 4% | 23% | 0% | skulker 100% | 62% / 31% / 7% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 46% | 4% | 0.0 |
| 2 | 17% | 42% | 9% | 0.3 |
| 3 | 14% | 41% | 11% | 2.4 |
| 4 | 11% | 47% | 13% | 3.5 |
| 5 | 10% | 33% | 10% | 2.9 |
| 6 | 11% | 28% | 10% | 2.2 |
| 7 | 11% | 23% | 10% | 2.2 |
| 8 | 15% | 22% | 12% | 1.9 |
| 9 | 13% | 4% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 3 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 4 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 5 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 6 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 7 | 0.0 | rifle 100% | rifle 92%, melee 8% |
| 8 | 0.0 | rifle 100% | rifle 89%, melee 11% |
| 9 | 0.0 | rifle 100% | rifle 88%, melee 13% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 36%, spitter 13% |
| 3 | brute 44%, scout 36%, skulker 10%, spitter 9% |
| 4 | brute 42%, scout 31%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 26%, spitter 14%, skulker 14%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 26%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | scout 25%, brute 24%, spitter 18%, skulker 15%, relay 8%, bulwark 7%, seeder 3% |
| 8 | brute 22%, scout 20%, spitter 17%, skulker 14%, relay 10%, bulwark 9%, seeder 8% |
| 9 | scout 25%, spitter 20%, skulker 15%, brute 15%, bulwark 10%, seeder 10%, relay 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 440 | 0 | 0 |
| ablativePlates | 438 | 0 | 0 |
| reverbChamber | 435 | 0 | 0 |
| glassChamber | 429 | 0 | 0 |
| slipstreamBaffles | 423 | 0 | 0 |
| reservoirMesh | 414 | 0 | 0 |
| disruptor | 407 | 0 | 0 |
| nanosplice | 398 | 0 | 0 |
| burstChamber | 394 | 0 | 0 |
| shotgun | 224 | 0 | 0 |
