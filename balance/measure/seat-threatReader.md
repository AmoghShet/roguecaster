# Measurement: seat-threatReader

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat threatReader. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.36 (standard error 0.09), median 5, middle half 5 to 6, range 1 to 10.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 88%, 5: 80%, 6: 48%, 7: 19%, 8: 5%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 165 s, middle half 125 to 207 s. Share of all play time spent in waves 1 and 2: 28%.
- What dealt the last blow: brute 35%, scout 27%, skulker 15%, bulwark 10%, spitter 7%, pod:seeder 6%, relay 0%.
- Where the last blow came from: in view 56%, out of view, marked 38%, underfoot 6%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 21.1 | 100% | 100% (82% to 100%) | 2.6 / 6.9 | 0.0 |
| 2 | 297 | 12 | 8 | 3 | 0.0 | 26.1 | 100% | 100% (84% to 100%) | 2.8 / 7.1 | 0.0 |
| 3 | 285 | 21 | 9 | 4 | 0.0 | 31.0 | 100% | 100% (80% to 100%) | 3.0 / 7.7 | 0.0 |
| 4 | 264 | 25 | 11 | 5 | 0.0 | 42.5 | 100% | 93% (79% to 100%) | 10.7 / 19.1 | 0.0 |
| 5 | 239 | 94 | 12 | 6 | 1.0 | 47.5 | 100% | 89% (71% to 100%) | 10.4 / 15.4 | 0.0 |
| 6 | 145 | 87 | 14 | 6 | 1.0 | 48.3 | 95% | 85% (50% to 100%) | 10.0 / 16.0 | 0.0 |
| 7 | 58 | 44 | 16 | 6 | 2.0 | 57.9 | 95% | 94% (87% to 100%) | 7.4 / 26.1 | 0.0 |
| 8 | 14 | 10 | 18 | 7 | 2.0 | 86.4 | 95% | 85% (77% to 86%) | 13.8 / 32.1 | 0.0 |
| 9 | 4 | 3 | 18 | 7 | 3.0 | 71.1 | 93% | 100% (100% to 100%) | 16.1 / 16.1 | 0.0 |
| 10 | 1 | 1 | 20 | 7 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 58% / 27% | 16% / 59% / 25% | 14% / 54% / 32% | 5% | 3.3 |
| 2 | 562 | 18% / 49% / 33% | 14% / 60% / 26% | 17% / 60% / 24% | 11% / 52% / 37% | 4% | 3.4 |
| 3 | 728 | 23% / 50% / 27% | 16% / 59% / 25% | 21% / 58% / 21% | 13% / 53% / 34% | 4% | 3.1 |
| 4 | 729 | 23% / 50% / 27% | 19% / 59% / 22% | 24% / 59% / 17% | 16% / 55% / 30% | 6% | 3.0 |
| 5 | 899 | 18% / 47% / 35% | 25% / 59% / 17% | 32% / 56% / 11% | 18% / 57% / 25% | 4% | 2.8 |
| 6 | 972 | 17% / 45% / 38% | 27% / 59% / 14% | 32% / 57% / 10% | 20% / 52% / 27% | 2% | 2.9 |
| 7 | 1053 | 16% / 43% / 41% | 34% / 53% / 13% | 41% / 48% / 11% | 26% / 52% / 22% | 2% | 2.8 |
| 8 | 1134 | 16% / 44% / 40% | 33% / 46% / 21% | 39% / 39% / 22% | 31% / 39% / 30% | 2% | 3.3 |
| 9 | 1209 | 15% / 43% / 42% | 15% / 70% / 16% | 19% / 75% / 6% | 3% / 66% / 31% | 2% | 3.3 |
| 10 | 1483 | 14% / 46% / 40% | 0% / 75% / 25% | 0% / 50% / 50% | 0% / 25% / 75% | 2% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 5% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 6% | 9% | 7% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 5% | 6% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 6 | 5% | 3% | 4% | 2% | Foundry 77%, Quench Hall 23% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 7 | 7% | 3% | 5% | 5% | Foundry 72%, Quench Hall 28% | Foundry 86%, Quench Hall 14% | Foundry 85%, Quench Hall 15% |
| 8 | 6% | 7% | 8% | 8% | Foundry 70%, Quench Hall 30% | Foundry 73%, Quench Hall 27% | Foundry 67%, Quench Hall 33% |
| 9 | 3% | 21% | 25% | 25% | Foundry 69%, Quench Hall 31% | Foundry 50%, Quench Hall 50% | Foundry 38%, Quench Hall 63% |
| 10 | 12% | 0% | 0% | 0% | Foundry 63%, Quench Hall 25%, Slag Deep 12% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 68%, scout 32% | 77% | 3% | brute 71%, scout 29% | 92% / 7% / 1% / 0% |
| 2 | 12 | strike 91%, shot 9% | brute 57%, scout 34%, spitter 9% | 68% | 5% | brute 57%, scout 37%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 23 | strike 91%, shot 9% | brute 47%, scout 30%, skulker 13%, spitter 9% | 56% | 3% | brute 55%, scout 34%, skulker 6%, spitter 5% | 91% / 9% / 1% / 0% |
| 4 | 39 | strike 94%, shot 6% | brute 49%, scout 19%, skulker 14%, relay 12%, spitter 6% | 52% | 4% | brute 53%, scout 19%, relay 17%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 92 | strike 90%, shot 10% | brute 26%, bulwark 24%, scout 19%, skulker 18%, spitter 10% | 38% | 4% | scout 26%, brute 24%, bulwark 20%, skulker 13% | 87% / 12% / 2% / 0% |
| 6 | 98 | strike 76%, shot 13%, floor 11% | brute 29%, skulker 18%, scout 18%, spitter 13%, pod:seeder 11% | 35% | 2% | brute 30%, scout 26%, skulker 17%, spitter 15% | 84% / 14% / 2% / 0% |
| 7 | 100 | strike 81%, shot 14%, floor 5% | brute 26%, scout 24%, skulker 21%, spitter 14%, bulwark 9% | 34% | 1% | brute 26%, scout 26%, skulker 19%, spitter 16% | 82% / 15% / 3% / 0% |
| 8 | 95 | strike 87%, shot 7%, floor 5% | skulker 28%, scout 24%, brute 15%, bulwark 15%, spitter 7% | 40% | 5% | scout 39%, skulker 36%, brute 11%, relay 10% | 90% / 8% / 2% / 0% |
| 9 | 106 | strike 100% | brute 37%, scout 28%, skulker 18%, bulwark 17% | 22% | 0% | bulwark 38%, brute 34%, skulker 28% | 82% / 16% / 2% / 0% |
| 10 | 98 | strike 100% | skulker 80%, scout 20% | 47% | 0% | skulker 57%, scout 43% | 49% / 16% / 30% / 5% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 19% | 43% | 4% | 0.0 |
| 2 | 16% | 38% | 8% | 0.7 |
| 3 | 13% | 37% | 10% | 1.9 |
| 4 | 10% | 44% | 11% | 3.0 |
| 5 | 10% | 31% | 11% | 3.1 |
| 6 | 11% | 23% | 10% | 2.3 |
| 7 | 11% | 20% | 9% | 1.5 |
| 8 | 9% | 29% | 9% | 1.9 |
| 9 | 10% | 18% | 5% | 1.5 |
| 10 | 23% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 3 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 4 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 5 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 6 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 7 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 8 | 0.0 | rifle 100% | rifle 91%, melee 9% |
| 9 | 0.0 | rifle 100% | rifle 88%, melee 13% |
| 10 | 0.0 | rifle 100% | rifle 100% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 13% |
| 3 | brute 47%, scout 33%, skulker 10%, spitter 10% |
| 4 | brute 42%, scout 32%, skulker 11%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 30%, scout 25%, spitter 18%, skulker 13%, seeder 7%, relay 4%, bulwark 4% |
| 7 | brute 28%, scout 22%, spitter 17%, skulker 15%, relay 8%, bulwark 8%, seeder 3% |
| 8 | scout 21%, brute 20%, spitter 16%, skulker 15%, bulwark 10%, relay 10%, seeder 9% |
| 9 | brute 26%, scout 19%, spitter 16%, relay 11%, skulker 11%, bulwark 10%, seeder 7% |
| 10 | scout 25%, spitter 20%, brute 20%, skulker 15%, bulwark 10%, relay 5%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| glassChamber | 421 | 0 | 0 |
| burstChamber | 420 | 0 | 0 |
| nanosplice | 420 | 0 | 0 |
| kitingProtocol | 417 | 0 | 0 |
| slipstreamBaffles | 414 | 0 | 0 |
| reservoirMesh | 404 | 0 | 0 |
| reverbChamber | 396 | 0 | 0 |
| disruptor | 393 | 0 | 0 |
| ablativePlates | 392 | 0 | 0 |
| shotgun | 244 | 0 | 0 |
