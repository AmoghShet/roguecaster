# Measurement: unbroken-any

100 seeded runs from seed 1. Options: max-wave 12, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 11.88 (standard error 0.05), median 12, middle half 12 to 12, range 9 to 12.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 99%, 12: 92%, 15: 0%, 20: 0%.
- Run length: median 649 s, middle half 601 to 686 s. Share of all play time spent in waves 1 and 2: 7%.
- What dealt the last blow: brute 60%, spitter 20%, bulwark 13%, scout 7%.
- Where the last blow came from: in view 60%, out of view, marked 40%.
- Refits per run: median 11. Different modules offered in a run: median 10. Runs ending with three sockets full: 100%. Different socket sets at the end: 27 in 100 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 100 | 0 | 7 | 2 | 0.0 | 20.1 | 100% | 100% (100% to 100%) | 2.8 / 6.7 | 0.0 |
| 2 | 100 | 0 | 8 | 3 | 0.0 | 25.3 | 100% | 100% (100% to 100%) | 2.7 / 7.2 | 0.0 |
| 3 | 100 | 0 | 10 | 4 | 0.0 | 30.8 | 100% | 100% (100% to 100%) | 3.2 / 7.3 | 0.0 |
| 4 | 100 | 0 | 11 | 5 | 0.0 | 39.9 | 100% | 100% (100% to 100%) | 7.3 / 15.9 | 0.0 |
| 5 | 100 | 0 | 12 | 6 | 1.0 | 44.7 | 100% | 100% (100% to 100%) | 9.5 / 17.0 | 0.0 |
| 6 | 100 | 0 | 14 | 6 | 1.0 | 45.0 | 100% | 100% (100% to 100%) | 5.8 / 14.9 | 0.0 |
| 7 | 100 | 0 | 16 | 6 | 2.0 | 57.8 | 100% | 100% (100% to 100%) | 8.7 / 18.6 | 0.0 |
| 8 | 100 | 0 | 18 | 7 | 2.0 | 67.6 | 100% | 100% (100% to 100%) | 10.7 / 19.3 | 0.0 |
| 9 | 100 | 1 | 20 | 7 | 3.0 | 69.8 | 100% | 100% (100% to 100%) | 9.6 / 19.1 | 0.0 |
| 10 | 99 | 2 | 22 | 7 | 3.0 | 74.8 | 100% | 100% (100% to 100%) | 9.1 / 17.5 | 0.0 |
| 11 | 97 | 5 | 23 | 7 | 4.0 | 80.5 | 100% | 100% (100% to 100%) | 10.6 / 22.0 | 0.0 |
| 12 | 92 | 7 | 26 | 8 | 4.0 | 88.1 | 100% | 100% (100% to 100%) | 10.1 / 19.4 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 447 | 16% / 50% / 34% | 13% / 55% / 31% | 13% / 57% / 30% | 10% / 52% / 38% | 5% | 3.4 |
| 2 | 559 | 18% / 49% / 33% | 14% / 60% / 26% | 17% / 58% / 25% | 12% / 54% / 34% | 5% | 3.4 |
| 3 | 740 | 23% / 50% / 27% | 16% / 58% / 26% | 19% / 58% / 24% | 14% / 52% / 34% | 4% | 3.2 |
| 4 | 740 | 23% / 50% / 27% | 20% / 59% / 21% | 24% / 59% / 16% | 18% / 55% / 26% | 6% | 3.1 |
| 5 | 907 | 18% / 47% / 35% | 27% / 56% / 16% | 39% / 50% / 11% | 21% / 54% / 25% | 5% | 2.9 |
| 6 | 957 | 17% / 45% / 38% | 31% / 54% / 16% | 38% / 51% / 12% | 22% / 51% / 27% | 3% | 3.0 |
| 7 | 1028 | 16% / 43% / 41% | 32% / 55% / 13% | 42% / 49% / 9% | 23% / 54% / 22% | 5% | 2.7 |
| 8 | 1158 | 16% / 43% / 41% | 35% / 53% / 12% | 45% / 46% / 9% | 24% / 56% / 20% | 5% | 2.6 |
| 9 | 1196 | 15% / 42% / 43% | 36% / 53% / 12% | 48% / 45% / 7% | 19% / 60% / 21% | 5% | 2.5 |
| 10 | 1381 | 13% / 41% / 46% | 38% / 51% / 10% | 50% / 43% / 6% | 22% / 61% / 18% | 4% | 2.3 |
| 11 | 1538 | 12% / 40% / 48% | 37% / 52% / 11% | 51% / 43% / 6% | 20% / 60% / 20% | 4% | 2.2 |
| 12 | 1609 | 12% / 38% / 50% | 38% / 49% / 12% | 48% / 44% / 8% | 17% / 64% / 20% | 4% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 5% | 4% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 6 | 5% | 3% | 4% | 2% | Foundry 77%, Quench Hall 23% | Foundry 90%, Quench Hall 10% | Foundry 88%, Quench Hall 12% |
| 7 | 7% | 4% | 5% | 3% | Foundry 72%, Quench Hall 28% | Foundry 87%, Quench Hall 13% | Foundry 87%, Quench Hall 13% |
| 8 | 6% | 2% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 89%, Quench Hall 11% | Foundry 88%, Quench Hall 12% |
| 9 | 3% | 2% | 4% | 3% | Foundry 68%, Quench Hall 32% | Foundry 89%, Quench Hall 11% | Foundry 88%, Quench Hall 12% |
| 10 | 13% | 1% | 1% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 88%, Quench Hall 11%, Slag Deep 1% | Foundry 89%, Quench Hall 10%, Slag Deep 1% |
| 11 | 6% | 1% | 1% | 1% | Foundry 55%, Quench Hall 28%, Slag Deep 17% | Foundry 79%, Quench Hall 14%, Slag Deep 6% | Foundry 81%, Quench Hall 13%, Slag Deep 6% |
| 12 | 5% | 4% | 4% | 2% | Foundry 53%, Quench Hall 27%, Slag Deep 20% | Foundry 83%, Quench Hall 10%, Slag Deep 7% | Foundry 85%, Quench Hall 9%, Slag Deep 7% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 77%, scout 23% | 80% | 2% | brute 78%, scout 22% | 94% / 6% / 0% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 54%, scout 33%, spitter 12% | 62% | 3% | brute 57%, scout 40%, spitter 3% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 54%, scout 24%, skulker 13%, spitter 9% | 53% | 3% | brute 61%, scout 29%, skulker 6%, spitter 4% | 91% / 8% / 1% / 0% |
| 4 | 43 | strike 94%, shot 6% | brute 39%, scout 35%, skulker 13%, relay 7%, spitter 6% | 57% | 2% | brute 43%, scout 37%, relay 11%, skulker 7% | 90% / 9% / 1% / 0% |
| 5 | 105 | strike 88%, shot 12% | brute 34%, bulwark 22%, scout 14%, skulker 14%, spitter 12% | 33% | 2% | brute 30%, bulwark 22%, scout 16%, spitter 12% | 87% / 12% / 1% / 0% |
| 6 | 144 | strike 59%, floor 22%, shot 19% | brute 26%, pod:seeder 22%, spitter 19%, scout 14%, skulker 9% | 30% | 1% | scout 29%, brute 29%, spitter 20%, skulker 9% | 84% / 14% / 2% / 0% |
| 7 | 258 | strike 68%, shot 23%, floor 9% | brute 29%, spitter 23%, bulwark 14%, scout 12%, skulker 10% | 25% | 1% | brute 33%, scout 20%, spitter 15%, bulwark 14% | 84% / 14% / 2% / 0% |
| 8 | 428 | strike 68%, shot 17%, floor 15% | brute 29%, spitter 17%, bulwark 16%, pod:seeder 15%, scout 11% | 26% | 1% | brute 34%, scout 19%, bulwark 14%, spitter 13% | 82% / 15% / 3% / 0% |
| 9 | 719 | strike 64%, shot 20%, floor 16% | brute 31%, spitter 20%, pod:seeder 16%, bulwark 15%, scout 10% | 29% | 1% | brute 39%, spitter 18%, scout 16%, bulwark 13% | 78% / 18% / 4% / 0% |
| 10 | 964 | strike 62%, shot 22%, floor 16% | brute 32%, spitter 22%, pod:seeder 16%, scout 13%, bulwark 11% | 29% | 1% | brute 43%, spitter 20%, scout 18%, skulker 9% | 78% / 17% / 4% / 1% |
| 11 | 1452 | strike 62%, shot 23%, floor 16% | brute 34%, spitter 23%, pod:seeder 14%, scout 12%, bulwark 11% | 27% | 1% | brute 47%, scout 19%, spitter 16%, bulwark 8% | 78% / 17% / 4% / 1% |
| 12 | 2078 | strike 66%, shot 21%, floor 12% | brute 37%, spitter 21%, scout 14%, pod:seeder 11%, bulwark 10% | 33% | 1% | brute 48%, scout 20%, spitter 17%, bulwark 8% | 71% / 21% / 7% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 42% | 0% | 0.0 |
| 2 | 16% | 40% | 0% | 0.0 |
| 3 | 13% | 38% | 0% | 0.0 |
| 4 | 10% | 43% | 0% | 0.0 |
| 5 | 9% | 30% | 0% | 0.0 |
| 6 | 9% | 21% | 0% | 0.0 |
| 7 | 7% | 23% | 0% | 0.0 |
| 8 | 6% | 23% | 0% | 0.0 |
| 9 | 6% | 22% | 0% | 0.0 |
| 10 | 5% | 20% | 0% | 0.0 |
| 11 | 5% | 18% | 0% | 0.0 |
| 12 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 1.0 | rifle 98%, shotgun 2% | rifle 91%, shotgun 6%, melee 3%, aux 0% |
| 3 | 2.4 | rifle 94%, shotgun 6% | rifle 83%, shotgun 13%, melee 4%, aux 0% |
| 4 | 3.6 | rifle 91%, shotgun 9% | rifle 77%, shotgun 19%, melee 4%, aux 0% |
| 5 | 5.5 | rifle 88%, shotgun 12% | rifle 68%, shotgun 25%, melee 6%, aux 1% |
| 6 | 8.4 | rifle 85%, shotgun 15% | rifle 62%, shotgun 29%, melee 7%, aux 1% |
| 7 | 9.1 | rifle 82%, shotgun 18% | rifle 54%, shotgun 33%, melee 11%, aux 2% |
| 8 | 11.5 | rifle 79%, shotgun 21% | rifle 49%, shotgun 38%, melee 11%, aux 2% |
| 9 | 12.9 | rifle 73%, shotgun 27% | rifle 44%, shotgun 41%, melee 14%, aux 2% |
| 10 | 14.2 | rifle 73%, shotgun 27% | shotgun 42%, rifle 40%, melee 16%, aux 2% |
| 11 | 13.4 | rifle 70%, shotgun 30% | shotgun 44%, rifle 35%, melee 18%, aux 2% |
| 12 | 14.8 | rifle 64%, shotgun 36% | shotgun 47%, rifle 30%, melee 20%, aux 4% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 52%, scout 48% |
| 2 | brute 51%, scout 36%, spitter 13% |
| 3 | brute 44%, scout 37%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 26%, skulker 14%, spitter 13%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 26%, spitter 19%, skulker 13%, seeder 7%, bulwark 4%, relay 3% |
| 7 | brute 24%, scout 24%, spitter 18%, skulker 15%, relay 8%, bulwark 7%, seeder 3% |
| 8 | brute 24%, scout 21%, spitter 15%, skulker 15%, relay 9%, bulwark 9%, seeder 7% |
| 9 | brute 24%, scout 21%, spitter 17%, skulker 14%, relay 9%, bulwark 9%, seeder 7% |
| 10 | brute 26%, scout 22%, spitter 16%, skulker 12%, relay 8%, seeder 8%, bulwark 8% |
| 11 | brute 27%, scout 23%, spitter 15%, skulker 12%, relay 8%, bulwark 8%, seeder 8% |
| 12 | brute 26%, scout 23%, spitter 15%, skulker 11%, relay 7%, bulwark 7%, seeder 7%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| disruptor | 367 | 48 | 11 |
| burstChamber | 363 | 48 | 18 |
| ablativePlates | 362 | 52 | 17 |
| reservoirMesh | 356 | 55 | 22 |
| reverbChamber | 356 | 50 | 25 |
| slipstreamBaffles | 354 | 53 | 22 |
| glassChamber | 341 | 59 | 14 |
| nanosplice | 341 | 47 | 15 |
| kitingProtocol | 335 | 53 | 21 |
| shotgun | 89 | 0 | 0 |
