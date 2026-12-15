# Measurement: without-skulker

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without skulker, elites 1. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.27 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 86%, 5: 74%, 6: 49%, 7: 19%, 8: 5%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 159 s, middle half 112 to 203 s. Share of all play time spent in waves 1 and 2: 29%.
- What dealt the last blow: brute 48%, scout 26%, spitter 15%, bulwark 7%, pod:seeder 4%.
- Where the last blow came from: in view 54%, out of view, marked 41%, underfoot 4%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 82%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 15 | 8 | 3 | 0.0 | 25.2 | 100% | 100% (84% to 100%) | 2.7 / 7.0 | 0.0 |
| 3 | 282 | 25 | 10 | 3 | 0.0 | 30.3 | 100% | 100% (84% to 100%) | 2.8 / 7.4 | 0.0 |
| 4 | 257 | 35 | 11 | 4 | 0.0 | 42.1 | 100% | 100% (79% to 100%) | 8.6 / 15.9 | 0.0 |
| 5 | 222 | 74 | 12 | 5 | 1.0 | 46.8 | 100% | 88% (68% to 100%) | 8.7 / 15.2 | 0.0 |
| 6 | 148 | 90 | 14 | 5 | 1.0 | 46.7 | 95% | 100% (70% to 100%) | 8.8 / 16.3 | 0.0 |
| 7 | 58 | 42 | 16 | 5 | 2.0 | 57.3 | 100% | 93% (71% to 100%) | 4.6 / 14.1 | 0.0 |
| 8 | 16 | 14 | 17 | 6 | 2.0 | 78.7 | 100% | 89% (84% to 95%) | 10.2 / 11.9 | 0.0 |
| 9 | 2 | 2 | 19 | 6 | 3.0 | - | 92% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 60% / 26% | 15% / 60% / 25% | 12% / 53% / 36% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 16% / 58% / 26% | 20% / 59% / 21% | 13% / 52% / 35% | 4% | 3.3 |
| 4 | 730 | 23% / 50% / 27% | 19% / 59% / 22% | 25% / 58% / 17% | 16% / 55% / 29% | 6% | 3.2 |
| 5 | 898 | 18% / 47% / 35% | 23% / 60% / 17% | 30% / 57% / 13% | 17% / 53% / 30% | 4% | 3.0 |
| 6 | 971 | 17% / 45% / 38% | 23% / 58% / 19% | 28% / 58% / 14% | 15% / 50% / 35% | 3% | 3.3 |
| 7 | 1010 | 16% / 43% / 41% | 28% / 55% / 17% | 36% / 51% / 14% | 20% / 51% / 29% | 2% | 2.9 |
| 8 | 1155 | 16% / 43% / 41% | 27% / 59% / 14% | 22% / 62% / 16% | 9% / 62% / 29% | 2% | 2.8 |
| 9 | 1175 | 18% / 41% / 42% | 17% / 56% / 28% | 33% / 67% / 0% | 17% / 83% / 0% | 1% | 0.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 6% | 8% | 8% | Foundry 81%, Quench Hall 19% | Foundry 93%, Quench Hall 7% | Foundry 92%, Quench Hall 8% |
| 6 | 5% | 5% | 8% | 5% | Foundry 77%, Quench Hall 23% | Foundry 84%, Quench Hall 16% | Foundry 81%, Quench Hall 19% |
| 7 | 7% | 4% | 5% | 4% | Foundry 71%, Quench Hall 29% | Foundry 82%, Quench Hall 18% | Foundry 81%, Quench Hall 19% |
| 8 | 6% | 9% | 11% | 12% | Foundry 70%, Quench Hall 30% | Foundry 80%, Quench Hall 20% | Foundry 74%, Quench Hall 26% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 89%, shot 11% | brute 61%, scout 28%, spitter 11% | 66% | 4% | brute 63%, scout 33%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 92%, shot 8% | brute 60%, scout 32%, spitter 8% | 59% | 2% | brute 61%, scout 37%, spitter 2% | 91% / 8% / 1% / 0% |
| 4 | 40 | strike 91%, shot 9% | brute 53%, scout 26%, relay 12%, spitter 9% | 57% | 5% | brute 48%, scout 29%, relay 18%, spitter 5% | 91% / 8% / 1% / 0% |
| 5 | 81 | strike 89%, shot 11% | brute 38%, bulwark 25%, scout 22%, spitter 11%, relay 4% | 41% | 3% | brute 34%, scout 27%, bulwark 24%, relay 8% | 88% / 11% / 1% / 0% |
| 6 | 90 | strike 67%, shot 17%, floor 16% | brute 35%, scout 22%, spitter 17%, pod:seeder 16%, bulwark 8% | 36% | 2% | scout 41%, brute 31%, spitter 16%, bulwark 8% | 84% / 14% / 2% / 0% |
| 7 | 101 | strike 74%, shot 20%, floor 7% | brute 39%, bulwark 21%, spitter 20%, scout 12%, pod:seeder 7% | 25% | 1% | brute 45%, spitter 26%, bulwark 13%, scout 11% | 82% / 16% / 2% / 0% |
| 8 | 99 | strike 79%, shot 13%, floor 7% | scout 34%, brute 33%, spitter 13%, bulwark 10%, pod:seeder 7% | 27% | 0% | scout 57%, brute 28%, spitter 10%, relay 6% | 83% / 15% / 2% / 0% |
| 9 | 118 | strike 83%, shot 17% | brute 51%, scout 32%, spitter 17% | 47% | 0% | brute 81%, spitter 19% | 64% / 29% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.0 |
| 3 | 13% | 38% | 9% | 1.4 |
| 4 | 10% | 44% | 9% | 2.4 |
| 5 | 10% | 30% | 9% | 2.4 |
| 6 | 11% | 21% | 9% | 1.4 |
| 7 | 9% | 17% | 6% | 0.9 |
| 8 | 12% | 21% | 7% | 0.5 |
| 9 | 26% | 23% | 7% | 0.8 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 1.8 | rifle 95%, shotgun 5% | rifle 87%, shotgun 10%, melee 2%, aux 0% |
| 4 | 3.6 | rifle 91%, shotgun 9% | rifle 78%, shotgun 19%, melee 3%, aux 0% |
| 5 | 4.9 | rifle 87%, shotgun 13% | rifle 68%, shotgun 27%, melee 6%, aux 0% |
| 6 | 5.6 | rifle 86%, shotgun 14% | rifle 65%, shotgun 28%, melee 6%, aux 1% |
| 7 | 7.1 | rifle 83%, shotgun 17% | rifle 59%, shotgun 33%, melee 7%, aux 1% |
| 8 | 5.4 | rifle 81%, shotgun 19% | rifle 57%, shotgun 40%, melee 3% |
| 9 | 3.5 | shotgun 69%, rifle 31% | shotgun 100% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 52%, scout 39%, spitter 9% |
| 4 | brute 46%, scout 36%, relay 9%, spitter 9% |
| 5 | brute 37%, scout 33%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 34%, scout 30%, spitter 22%, seeder 7%, bulwark 4%, relay 3% |
| 7 | brute 34%, scout 25%, spitter 21%, bulwark 9%, relay 7%, seeder 4% |
| 8 | brute 30%, scout 24%, spitter 17%, bulwark 11%, relay 10%, seeder 8% |
| 9 | scout 29%, brute 24%, spitter 18%, bulwark 11%, relay 11%, seeder 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 440 | 107 | 21 |
| slipstreamBaffles | 434 | 92 | 15 |
| glassChamber | 424 | 108 | 11 |
| reverbChamber | 422 | 122 | 8 |
| kitingProtocol | 407 | 91 | 8 |
| reservoirMesh | 403 | 110 | 14 |
| burstChamber | 396 | 107 | 21 |
| disruptor | 390 | 98 | 12 |
| nanosplice | 373 | 112 | 17 |
| shotgun | 157 | 0 | 0 |
