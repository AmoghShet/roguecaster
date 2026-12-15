# Measurement: without-seeder

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without seeder, elites 1. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.27 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 86%, 5: 74%, 6: 45%, 7: 22%, 8: 6%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 156 s, middle half 110 to 206 s. Share of all play time spent in waves 1 and 2: 29%.
- What dealt the last blow: brute 44%, scout 26%, bulwark 12%, skulker 10%, spitter 8%.
- Where the last blow came from: in view 58%, out of view, marked 41%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 82%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 15 | 8 | 3 | 0.0 | 25.2 | 100% | 100% (84% to 100%) | 2.7 / 7.0 | 0.0 |
| 3 | 282 | 25 | 10 | 4 | 0.0 | 30.1 | 100% | 100% (83% to 100%) | 2.8 / 7.0 | 0.0 |
| 4 | 257 | 35 | 11 | 5 | 0.0 | 40.4 | 100% | 94% (79% to 100%) | 8.2 / 18.3 | 0.0 |
| 5 | 222 | 87 | 12 | 6 | 1.0 | 46.0 | 100% | 100% (70% to 100%) | 10.5 / 16.6 | 0.0 |
| 6 | 135 | 68 | 14 | 6 | 1.0 | 48.5 | 98% | 97% (69% to 100%) | 9.2 / 19.4 | 0.0 |
| 7 | 67 | 49 | 16 | 6 | 2.0 | 60.8 | 100% | 92% (54% to 100%) | 10.1 / 17.9 | 0.0 |
| 8 | 18 | 16 | 18 | 6 | 2.0 | 77.7 | 82% | 84% (76% to 92%) | 14.2 / 19.5 | 0.0 |
| 9 | 2 | 2 | 20 | 6 | 3.0 | - | 87% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 60% / 26% | 15% / 60% / 25% | 12% / 53% / 36% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 15% / 60% / 25% | 18% / 60% / 22% | 13% / 54% / 33% | 4% | 3.2 |
| 4 | 715 | 23% / 50% / 27% | 18% / 59% / 23% | 23% / 58% / 19% | 16% / 53% / 31% | 6% | 3.2 |
| 5 | 881 | 18% / 47% / 35% | 27% / 57% / 16% | 36% / 53% / 11% | 22% / 54% / 24% | 3% | 3.1 |
| 6 | 931 | 17% / 45% / 38% | 27% / 57% / 16% | 33% / 56% / 11% | 20% / 51% / 29% | 3% | 3.1 |
| 7 | 999 | 16% / 43% / 41% | 28% / 57% / 15% | 36% / 53% / 10% | 17% / 54% / 29% | 2% | 2.7 |
| 8 | 1111 | 16% / 44% / 41% | 28% / 55% / 18% | 45% / 41% / 14% | 22% / 49% / 29% | 2% | 2.8 |
| 9 | 1185 | 16% / 44% / 41% | 50% / 48% / 2% | 50% / 50% / 0% | 44% / 56% / 0% | 2% | 3.4 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 5% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 3% | 3% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 6 | 6% | 3% | 4% | 2% | Foundry 77%, Quench Hall 23% | Foundry 94%, Quench Hall 6% | Foundry 94%, Quench Hall 6% |
| 7 | 7% | 3% | 3% | 3% | Foundry 71%, Quench Hall 29% | Foundry 92%, Quench Hall 8% | Foundry 92%, Quench Hall 8% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 87%, Quench Hall 13% | Foundry 89%, Quench Hall 11% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 89%, shot 11% | brute 61%, scout 28%, spitter 11% | 66% | 4% | brute 63%, scout 33%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 55%, scout 20%, skulker 16%, spitter 9% | 52% | 4% | brute 65%, scout 24%, skulker 6%, spitter 5% | 90% / 9% / 1% / 0% |
| 4 | 43 | strike 95%, shot 5% | brute 42%, scout 26%, skulker 15%, relay 12%, spitter 5% | 56% | 3% | brute 46%, scout 28%, relay 17%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 79 | strike 89%, shot 11% | brute 26%, bulwark 23%, skulker 18%, scout 18%, spitter 11% | 35% | 2% | brute 26%, scout 25%, bulwark 23%, skulker 11% | 88% / 11% / 1% / 0% |
| 6 | 91 | strike 86%, shot 14% | brute 33%, scout 19%, skulker 17%, spitter 14%, bulwark 14% | 31% | 2% | brute 31%, scout 28%, bulwark 11%, skulker 11% | 85% / 13% / 2% / 0% |
| 7 | 101 | strike 85%, shot 15% | brute 27%, scout 21%, skulker 20%, bulwark 16%, spitter 15% | 32% | 2% | brute 31%, scout 31%, skulker 16%, spitter 13% | 85% / 13% / 2% / 0% |
| 8 | 106 | strike 92%, shot 8% | brute 32%, skulker 27%, scout 21%, bulwark 9%, spitter 8% | 30% | 1% | skulker 30%, scout 29%, brute 28%, bulwark 5% | 86% / 12% / 2% / 0% |
| 9 | 141 | strike 100% | bulwark 36%, scout 33%, brute 21%, relay 9% | 45% | 15% | brute 48%, bulwark 27%, scout 15%, relay 10% | 80% / 14% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.0 |
| 3 | 14% | 38% | 10% | 1.7 |
| 4 | 10% | 43% | 10% | 2.7 |
| 5 | 10% | 29% | 9% | 2.1 |
| 6 | 10% | 26% | 10% | 1.9 |
| 7 | 10% | 23% | 10% | 0.8 |
| 8 | 11% | 21% | 8% | 0.9 |
| 9 | 12% | 27% | 16% | 4.2 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 2.0 | rifle 94%, shotgun 6% | rifle 85%, shotgun 12%, melee 3%, aux 0% |
| 4 | 3.6 | rifle 91%, shotgun 9% | rifle 76%, shotgun 20%, melee 3%, aux 0% |
| 5 | 5.5 | rifle 86%, shotgun 14% | rifle 65%, shotgun 29%, melee 6%, aux 0% |
| 6 | 6.4 | rifle 84%, shotgun 16% | rifle 63%, shotgun 30%, melee 6%, aux 0% |
| 7 | 7.2 | rifle 80%, shotgun 20% | rifle 50%, shotgun 39%, melee 10%, aux 0% |
| 8 | 5.6 | rifle 79%, shotgun 21% | rifle 50%, shotgun 44%, melee 6% |
| 9 | 5.0 | rifle 62%, shotgun 38% | shotgun 44%, rifle 44%, melee 11% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 40%, scout 34%, skulker 11%, relay 9%, spitter 7% |
| 5 | brute 30%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 30%, scout 25%, spitter 19%, skulker 13%, relay 6%, bulwark 6% |
| 7 | brute 26%, scout 22%, spitter 17%, skulker 14%, relay 11%, bulwark 9% |
| 8 | brute 28%, spitter 20%, scout 19%, skulker 15%, bulwark 10%, relay 9% |
| 9 | scout 30%, brute 28%, skulker 13%, bulwark 10%, relay 10%, spitter 10% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 426 | 101 | 17 |
| burstChamber | 419 | 115 | 17 |
| nanosplice | 412 | 110 | 14 |
| glassChamber | 410 | 107 | 12 |
| reverbChamber | 404 | 119 | 15 |
| ablativePlates | 403 | 92 | 15 |
| kitingProtocol | 402 | 103 | 10 |
| reservoirMesh | 399 | 113 | 10 |
| disruptor | 396 | 80 | 11 |
| shotgun | 169 | 0 | 0 |
