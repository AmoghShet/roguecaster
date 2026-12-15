# Measurement: without-bulwark

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without bulwark, elites 1. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.25 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 86%, 5: 74%, 6: 48%, 7: 19%, 8: 4%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 156 s, middle half 109 to 196 s. Share of all play time spent in waves 1 and 2: 30%.
- What dealt the last blow: brute 39%, scout 27%, spitter 14%, skulker 12%, pod:seeder 8%.
- Where the last blow came from: in view 51%, out of view, marked 40%, underfoot 8%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 82%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 15 | 8 | 3 | 0.0 | 25.2 | 100% | 100% (84% to 100%) | 2.7 / 7.0 | 0.0 |
| 3 | 282 | 25 | 10 | 4 | 0.0 | 30.1 | 100% | 100% (83% to 100%) | 2.8 / 7.0 | 0.0 |
| 4 | 257 | 35 | 11 | 5 | 0.0 | 40.4 | 100% | 94% (79% to 100%) | 8.2 / 18.3 | 0.0 |
| 5 | 222 | 79 | 13 | 5 | 1.0 | 42.1 | 100% | 89% (75% to 100%) | 8.2 / 16.4 | 0.0 |
| 6 | 143 | 86 | 14 | 6 | 1.0 | 42.3 | 96% | 93% (68% to 100%) | 7.6 / 15.2 | 0.0 |
| 7 | 57 | 44 | 17 | 6 | 2.0 | 52.8 | 92% | 87% (70% to 100%) | 11.1 / 18.1 | 0.0 |
| 8 | 13 | 10 | 18 | 6 | 2.0 | 49.5 | 83% | 100% (89% to 100%) | 1.2 / 2.5 | 0.0 |
| 9 | 3 | 3 | 21 | 6 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 60% / 26% | 15% / 60% / 25% | 12% / 53% / 36% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 15% / 60% / 25% | 18% / 60% / 22% | 13% / 54% / 33% | 4% | 3.2 |
| 4 | 715 | 23% / 50% / 27% | 18% / 59% / 23% | 23% / 58% / 19% | 16% / 53% / 31% | 6% | 3.2 |
| 5 | 881 | 18% / 47% / 35% | 27% / 57% / 16% | 37% / 52% / 11% | 23% / 53% / 24% | 4% | 2.9 |
| 6 | 930 | 17% / 45% / 38% | 26% / 58% / 16% | 34% / 55% / 11% | 19% / 54% / 27% | 3% | 3.2 |
| 7 | 989 | 16% / 43% / 42% | 30% / 56% / 14% | 36% / 51% / 13% | 22% / 52% / 26% | 2% | 2.9 |
| 8 | 1108 | 16% / 42% / 42% | 21% / 60% / 19% | 31% / 56% / 13% | 13% / 41% / 46% | 1% | 3.2 |
| 9 | 1211 | 15% / 42% / 43% | 24% / 64% / 12% | 25% / 58% / 17% | 8% / 58% / 33% | 1% | 2.4 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 5% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 2% | 3% | Foundry 81%, Quench Hall 19% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 6 | 6% | 1% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 94%, Quench Hall 6% | Foundry 92%, Quench Hall 8% |
| 7 | 7% | 1% | 3% | 1% | Foundry 71%, Quench Hall 29% | Foundry 93%, Quench Hall 7% | Foundry 90%, Quench Hall 10% |
| 8 | 7% | 1% | 2% | 2% | Foundry 69%, Quench Hall 31% | Foundry 81%, Quench Hall 19% | Foundry 79%, Quench Hall 21% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 89%, shot 11% | brute 61%, scout 28%, spitter 11% | 66% | 4% | brute 63%, scout 33%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 55%, scout 20%, skulker 16%, spitter 9% | 52% | 4% | brute 65%, scout 24%, skulker 6%, spitter 5% | 90% / 9% / 1% / 0% |
| 4 | 43 | strike 95%, shot 5% | brute 42%, scout 26%, skulker 15%, relay 12%, spitter 5% | 56% | 3% | brute 46%, scout 28%, relay 17%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 72 | strike 87%, shot 13% | brute 39%, scout 21%, skulker 21%, spitter 13%, relay 6% | 35% | 2% | brute 35%, scout 32%, relay 12%, skulker 11% | 87% / 11% / 1% / 0% |
| 6 | 91 | strike 71%, shot 16%, floor 13% | brute 30%, scout 23%, skulker 16%, spitter 16%, pod:seeder 13% | 33% | 2% | scout 35%, brute 33%, spitter 13%, skulker 11% | 84% / 14% / 2% / 0% |
| 7 | 103 | strike 79%, shot 13%, floor 8% | brute 29%, skulker 26%, scout 19%, spitter 13%, pod:seeder 8% | 33% | 1% | brute 33%, scout 27%, skulker 22%, spitter 9% | 83% / 14% / 2% / 0% |
| 8 | 106 | strike 83%, floor 9%, shot 8% | brute 36%, skulker 26%, scout 21%, pod:seeder 9%, spitter 8% | 27% | 3% | brute 46%, scout 22%, skulker 19%, spitter 12% | 88% / 10% / 1% / 0% |
| 9 | 132 | strike 94%, shot 6% | scout 41%, brute 33%, skulker 20%, spitter 6% | 44% | 0% | brute 37%, scout 35%, skulker 15%, spitter 13% | 82% / 16% / 3% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.0 |
| 3 | 14% | 38% | 10% | 1.7 |
| 4 | 10% | 43% | 10% | 2.7 |
| 5 | 11% | 32% | 9% | 1.6 |
| 6 | 11% | 25% | 8% | 1.3 |
| 7 | 12% | 23% | 8% | 0.6 |
| 8 | 12% | 19% | 4% | 1.0 |
| 9 | 14% | 16% | 3% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 2.0 | rifle 94%, shotgun 6% | rifle 85%, shotgun 12%, melee 3%, aux 0% |
| 4 | 3.6 | rifle 91%, shotgun 9% | rifle 76%, shotgun 20%, melee 3%, aux 0% |
| 5 | 5.7 | rifle 86%, shotgun 14% | rifle 64%, shotgun 28%, melee 7%, aux 1% |
| 6 | 6.6 | rifle 82%, shotgun 18% | rifle 60%, shotgun 31%, melee 8%, aux 1% |
| 7 | 5.5 | rifle 83%, shotgun 17% | rifle 58%, shotgun 32%, melee 10%, aux 0% |
| 8 | 5.4 | rifle 88%, shotgun 12% | rifle 60%, shotgun 30%, melee 8%, aux 2% |
| 9 | 3.3 | rifle 83%, shotgun 17% | rifle 50%, shotgun 25%, melee 25% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 40%, scout 34%, skulker 11%, relay 9%, spitter 7% |
| 5 | brute 35%, scout 29%, skulker 14%, spitter 14%, relay 7% |
| 6 | brute 29%, scout 26%, spitter 19%, skulker 13%, seeder 7%, relay 6% |
| 7 | brute 28%, scout 22%, spitter 19%, skulker 17%, relay 10%, seeder 5% |
| 8 | brute 31%, scout 23%, skulker 15%, spitter 13%, seeder 10%, relay 9% |
| 9 | brute 32%, scout 29%, skulker 11%, spitter 10%, seeder 10%, relay 10% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 428 | 104 | 19 |
| nanosplice | 416 | 114 | 12 |
| burstChamber | 416 | 118 | 15 |
| glassChamber | 415 | 103 | 14 |
| ablativePlates | 405 | 97 | 15 |
| kitingProtocol | 402 | 101 | 9 |
| reverbChamber | 392 | 120 | 15 |
| reservoirMesh | 389 | 106 | 14 |
| disruptor | 387 | 77 | 8 |
| shotgun | 172 | 0 | 0 |
