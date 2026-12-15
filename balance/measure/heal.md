# Measurement: heal

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 1, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.23 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 86%, 5: 74%, 6: 45%, 7: 19%, 8: 5%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 156 s, middle half 113 to 200 s. Share of all play time spent in waves 1 and 2: 29%.
- What dealt the last blow: brute 39%, scout 25%, bulwark 11%, spitter 9%, skulker 9%, pod:seeder 6%, relay 0%.
- Where the last blow came from: in view 53%, out of view, marked 40%, underfoot 6%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 82%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 15 | 8 | 3 | 0.0 | 25.2 | 100% | 100% (84% to 100%) | 2.7 / 7.0 | 0.0 |
| 3 | 282 | 24 | 10 | 4 | 0.0 | 30.1 | 100% | 100% (83% to 100%) | 2.8 / 7.0 | 0.0 |
| 4 | 258 | 35 | 11 | 5 | 0.0 | 40.3 | 100% | 95% (79% to 100%) | 8.2 / 18.1 | 0.0 |
| 5 | 223 | 87 | 12 | 6 | 1.0 | 46.0 | 100% | 99% (69% to 100%) | 10.3 / 16.6 | 0.0 |
| 6 | 136 | 80 | 14 | 6 | 1.0 | 43.3 | 100% | 100% (72% to 100%) | 5.4 / 15.0 | 0.0 |
| 7 | 56 | 41 | 16 | 6 | 2.0 | 56.6 | 100% | 97% (73% to 100%) | 10.7 / 13.0 | 0.0 |
| 8 | 15 | 13 | 17 | 7 | 2.0 | 66.6 | 100% | 84% (76% to 92%) | 12.0 / 15.7 | 0.0 |
| 9 | 2 | 2 | 19 | 7 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 60% / 26% | 15% / 60% / 25% | 12% / 53% / 36% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 15% / 60% / 25% | 18% / 60% / 22% | 13% / 54% / 33% | 4% | 3.2 |
| 4 | 717 | 23% / 50% / 27% | 18% / 59% / 23% | 23% / 58% / 19% | 16% / 53% / 31% | 6% | 3.2 |
| 5 | 881 | 18% / 47% / 35% | 27% / 57% / 16% | 36% / 52% / 11% | 22% / 54% / 24% | 3% | 3.1 |
| 6 | 931 | 17% / 45% / 38% | 25% / 56% / 19% | 30% / 54% / 16% | 22% / 48% / 30% | 3% | 3.3 |
| 7 | 990 | 16% / 43% / 41% | 25% / 56% / 19% | 30% / 57% / 13% | 20% / 46% / 34% | 2% | 2.9 |
| 8 | 1122 | 15% / 43% / 42% | 24% / 61% / 15% | 36% / 56% / 7% | 21% / 52% / 27% | 2% | 3.0 |
| 9 | 1111 | 14% / 43% / 43% | 11% / 53% / 37% | 31% / 46% / 23% | 8% / 54% / 38% | 2% | 1.6 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 5% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 3% | 3% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 6 | 6% | 2% | 2% | 2% | Foundry 77%, Quench Hall 23% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 7 | 7% | 4% | 5% | 3% | Foundry 71%, Quench Hall 29% | Foundry 84%, Quench Hall 16% | Foundry 83%, Quench Hall 17% |
| 8 | 6% | 2% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 81%, Quench Hall 19% | Foundry 75%, Quench Hall 25% |
| 9 | 3% | 0% | 0% | 0% | Foundry 66%, Quench Hall 34% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 89%, shot 11% | brute 61%, scout 28%, spitter 11% | 66% | 4% | brute 63%, scout 33%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 55%, scout 20%, skulker 16%, spitter 9% | 52% | 4% | brute 65%, scout 24%, skulker 6%, spitter 5% | 90% / 9% / 1% / 0% |
| 4 | 43 | strike 95%, shot 5% | brute 42%, scout 26%, skulker 15%, relay 12%, spitter 5% | 56% | 3% | brute 46%, scout 28%, relay 17%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 79 | strike 89%, shot 11% | brute 26%, bulwark 23%, skulker 18%, scout 17%, spitter 11% | 34% | 2% | brute 26%, scout 25%, bulwark 23%, skulker 11% | 88% / 11% / 1% / 0% |
| 6 | 86 | strike 73%, shot 15%, floor 12% | brute 28%, scout 22%, spitter 15%, skulker 14%, pod:seeder 12% | 33% | 2% | scout 35%, brute 32%, spitter 11%, skulker 11% | 84% / 13% / 2% / 0% |
| 7 | 109 | strike 82%, shot 14%, floor 4% | brute 29%, skulker 20%, scout 19%, spitter 14%, bulwark 12% | 30% | 1% | scout 28%, brute 26%, skulker 18%, spitter 14% | 81% / 15% / 3% / 0% |
| 8 | 112 | strike 86%, floor 10%, shot 4% | brute 32%, skulker 26%, scout 16%, bulwark 13%, pod:seeder 10% | 30% | 1% | brute 48%, skulker 22%, scout 22%, bulwark 8% | 79% / 18% / 3% / 0% |
| 9 | 104 | strike 65%, floor 35% | skulker 47%, pod:seeder 35%, scout 18% | 32% | 18% | skulker 57%, scout 43% | 67% / 27% / 6% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 40% | 6% | 0.0 |
| 3 | 14% | 38% | 8% | 1.1 |
| 4 | 10% | 43% | 9% | 2.1 |
| 5 | 10% | 29% | 8% | 1.7 |
| 6 | 11% | 23% | 6% | 0.4 |
| 7 | 10% | 20% | 6% | 0.4 |
| 8 | 11% | 23% | 2% | 0.0 |
| 9 | 14% | 24% | 5% | 1.1 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 2.0 | rifle 94%, shotgun 6% | rifle 85%, shotgun 11%, melee 4%, aux 0% |
| 4 | 3.6 | rifle 91%, shotgun 9% | rifle 76%, shotgun 20%, melee 3%, aux 0% |
| 5 | 5.5 | rifle 87%, shotgun 13% | rifle 65%, shotgun 28%, melee 6%, aux 0% |
| 6 | 5.5 | rifle 85%, shotgun 15% | rifle 67%, shotgun 28%, melee 4%, aux 1% |
| 7 | 5.9 | rifle 84%, shotgun 16% | rifle 56%, shotgun 35%, melee 8%, aux 1% |
| 8 | 5.5 | rifle 79%, shotgun 21% | rifle 53%, shotgun 38%, melee 9% |
| 9 | 9.0 | rifle 64%, shotgun 36% | shotgun 77%, rifle 15%, melee 8% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 40%, scout 34%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 30%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 25%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 26%, scout 23%, spitter 18%, skulker 15%, relay 9%, bulwark 7%, seeder 3% |
| 8 | brute 24%, scout 19%, spitter 15%, skulker 14%, relay 10%, bulwark 9%, seeder 9% |
| 9 | scout 21%, spitter 18%, brute 16%, skulker 16%, relay 11%, seeder 11%, bulwark 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 432 | 100 | 17 |
| glassChamber | 411 | 109 | 11 |
| burstChamber | 411 | 115 | 20 |
| ablativePlates | 410 | 93 | 14 |
| nanosplice | 406 | 110 | 9 |
| reverbChamber | 399 | 118 | 14 |
| kitingProtocol | 398 | 103 | 8 |
| reservoirMesh | 391 | 108 | 12 |
| disruptor | 383 | 78 | 9 |
| shotgun | 166 | 0 | 0 |
