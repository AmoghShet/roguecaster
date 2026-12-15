# Measurement: stall

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 1, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 4.36 (standard error 0.12), median 5, middle half 2 to 6, range 1 to 11.
- Share of runs entering wave: 2: 86%, 3: 74%, 4: 66%, 5: 56%, 6: 36%, 7: 14%, 8: 2%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 144 s, middle half 63 to 199 s. Share of all play time spent in waves 1 and 2: 34%.
- What dealt the last blow: brute 54%, scout 21%, spitter 8%, bulwark 7%, skulker 7%, pod:seeder 4%.
- Where the last blow came from: in view 61%, out of view, marked 34%, underfoot 4%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 7. Runs ending with three sockets full: 61%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 41 | 7 | 2 | 0.0 | 20.4 | 100% | 100% (100% to 100%) | 3.2 / 10.5 | 3.1 |
| 2 | 259 | 36 | 8 | 3 | 0.0 | 25.6 | 100% | 100% (100% to 100%) | 3.2 / 12.5 | 3.1 |
| 3 | 223 | 26 | 10 | 4 | 0.0 | 30.9 | 100% | 100% (100% to 100%) | 3.9 / 13.7 | 2.9 |
| 4 | 197 | 28 | 11 | 5 | 0.0 | 43.8 | 100% | 100% (100% to 100%) | 11.3 / 21.9 | 3.4 |
| 5 | 169 | 62 | 12 | 6 | 1.0 | 54.6 | 100% | 100% (100% to 100%) | 15.2 / 32.1 | 4.9 |
| 6 | 107 | 64 | 14 | 6 | 1.0 | 48.5 | 100% | 100% (100% to 100%) | 12.9 / 30.0 | 2.6 |
| 7 | 43 | 36 | 16 | 6 | 2.0 | 59.7 | 100% | 100% (100% to 100%) | 17.9 / 21.7 | 0.8 |
| 8 | 7 | 5 | 18 | 7 | 2.0 | 71.6 | 100% | 100% (100% to 100%) | 16.7 / 19.5 | 1.5 |
| 9 | 2 | 1 | 18 | 7 | 3.0 | 60.3 | 100% | 100% (100% to 100%) | 17.6 / 17.6 | 8.6 |
| 10 | 1 | 0 | 20 | 6 | 3.0 | 124.7 | 100% | 100% (100% to 100%) | 58.5 / 58.5 | 24.5 |
| 11 | 1 | 1 | 22 | 7 | 4.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 16% / 58% / 26% | 15% / 58% / 26% | 11% / 55% / 34% | 6% | 3.3 |
| 2 | 558 | 18% / 49% / 33% | 16% / 58% / 26% | 16% / 58% / 26% | 11% / 54% / 35% | 5% | 3.4 |
| 3 | 724 | 23% / 50% / 27% | 16% / 59% / 25% | 19% / 60% / 21% | 13% / 53% / 34% | 4% | 3.3 |
| 4 | 724 | 23% / 50% / 27% | 20% / 57% / 23% | 25% / 55% / 20% | 17% / 52% / 31% | 6% | 3.3 |
| 5 | 893 | 18% / 47% / 35% | 27% / 56% / 17% | 33% / 54% / 13% | 18% / 55% / 27% | 4% | 3.1 |
| 6 | 931 | 17% / 45% / 38% | 31% / 54% / 15% | 37% / 51% / 13% | 24% / 51% / 26% | 2% | 3.1 |
| 7 | 998 | 16% / 43% / 42% | 31% / 53% / 16% | 38% / 51% / 11% | 22% / 52% / 26% | 2% | 3.0 |
| 8 | 1126 | 16% / 43% / 42% | 10% / 61% / 30% | 4% / 81% / 15% | 4% / 33% / 63% | 2% | 3.7 |
| 9 | 1246 | 15% / 43% / 42% | 19% / 70% / 11% | 15% / 74% / 11% | 22% / 37% / 41% | 2% | 3.7 |
| 10 | 1508 | 14% / 43% / 42% | 5% / 52% / 43% | 0% / 25% / 75% | 5% / 15% / 80% | 9% | 5.2 |
| 11 | 1696 | 13% / 41% / 46% | 28% / 72% / 0% | 57% / 43% / 0% | 0% / 100% / 0% | 1% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 3% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 9% | 8% | 7% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 3% | 5% | 5% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 2% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 7 | 7% | 6% | 5% | 2% | Foundry 71%, Quench Hall 29% | Foundry 82%, Quench Hall 18% | Foundry 81%, Quench Hall 19% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 57%, Quench Hall 43% | Foundry 46%, Quench Hall 54% |
| 9 | 3% | 27% | 37% | 26% | Foundry 70%, Quench Hall 30% | Foundry 47%, Quench Hall 53% | Foundry 37%, Quench Hall 63% |
| 10 | 12% | 0% | 0% | 0% | Foundry 63%, Quench Hall 25%, Slag Deep 12% | Foundry 36%, Quench Hall 64% | Foundry 5%, Quench Hall 95% |
| 11 | 7% | 0% | 0% | 0% | Foundry 56%, Quench Hall 29%, Slag Deep 15% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 82%, scout 18% | 42% | 2% | brute 69%, scout 31% | 93% / 6% / 0% / 0% |
| 2 | 12 | strike 90%, shot 10% | brute 66%, scout 23%, spitter 10% | 49% | 3% | brute 59%, scout 35%, spitter 6% | 92% / 7% / 1% / 0% |
| 3 | 20 | strike 92%, shot 8% | brute 57%, scout 22%, skulker 14%, spitter 8% | 49% | 4% | brute 64%, scout 28%, skulker 5%, spitter 3% | 91% / 8% / 1% / 0% |
| 4 | 32 | strike 93%, shot 7% | brute 47%, scout 20%, skulker 17%, relay 9%, spitter 7% | 50% | 3% | brute 48%, scout 27%, relay 14%, skulker 7% | 92% / 8% / 1% / 0% |
| 5 | 79 | strike 91%, shot 9% | brute 28%, bulwark 25%, skulker 19%, scout 17%, spitter 9% | 38% | 2% | brute 31%, bulwark 23%, scout 22%, skulker 13% | 88% / 11% / 1% / 0% |
| 6 | 90 | strike 71%, shot 17%, floor 13% | brute 29%, scout 20%, spitter 17%, skulker 14%, pod:seeder 13% | 32% | 2% | scout 35%, brute 35%, spitter 15%, skulker 8% | 84% / 14% / 2% / 0% |
| 7 | 105 | strike 85%, shot 10%, floor 4% | brute 24%, skulker 24%, scout 19%, bulwark 17%, spitter 10% | 28% | 1% | brute 26%, scout 25%, skulker 19%, bulwark 15% | 85% / 13% / 2% / 0% |
| 8 | 90 | strike 92%, floor 4%, shot 4% | scout 52%, brute 21%, skulker 13%, bulwark 6%, pod:seeder 4% | 39% | 0% | scout 61%, skulker 29%, spitter 10% | 90% / 7% / 2% / 0% |
| 9 | 124 | strike 87%, floor 13% | bulwark 41%, brute 36%, pod:seeder 13%, skulker 10% | 0% | 0% | - | 90% / 10% / 0% / 0% |
| 10 | 68 | strike 94%, floor 6% | bulwark 53%, relay 41%, pod:seeder 6% | 22% | 0% | relay 100% | 97% / 3% / 0% / 0% |
| 11 | 92 | strike 91%, floor 9% | scout 91%, pod:seeder 9% | 0% | 0% | - | 98% / 2% / 0% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 17% | 44% | 9% | 0.0 |
| 2 | 15% | 42% | 10% | 0.0 |
| 3 | 13% | 40% | 12% | 2.5 |
| 4 | 10% | 45% | 11% | 3.3 |
| 5 | 9% | 35% | 13% | 2.5 |
| 6 | 10% | 27% | 9% | 0.8 |
| 7 | 11% | 23% | 6% | 0.2 |
| 8 | 11% | 32% | 7% | 0.0 |
| 9 | 7% | 13% | 2% | 1.2 |
| 10 | 3% | 40% | 18% | 22.7 |
| 11 | 18% | 14% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.9 | rifle 97%, shotgun 3% | rifle 91%, shotgun 6%, melee 2%, aux 0% |
| 3 | 1.8 | rifle 95%, shotgun 5% | rifle 87%, shotgun 10%, melee 3%, aux 0% |
| 4 | 3.3 | rifle 92%, shotgun 8% | rifle 80%, shotgun 17%, melee 3%, aux 0% |
| 5 | 5.4 | rifle 88%, shotgun 12% | rifle 69%, shotgun 25%, melee 6%, aux 1% |
| 6 | 4.8 | rifle 88%, shotgun 12% | rifle 64%, shotgun 26%, melee 8%, aux 2% |
| 7 | 4.7 | rifle 83%, shotgun 17% | rifle 60%, shotgun 31%, melee 9%, aux 1% |
| 8 | 2.9 | rifle 94%, shotgun 6% | rifle 79%, shotgun 15%, melee 6% |
| 9 | 2.5 | rifle 90%, shotgun 10% | rifle 85%, shotgun 11%, melee 4% |
| 10 | 0.0 | rifle 100% | rifle 95%, melee 5% |
| 11 | 0.0 | rifle 100% | rifle 86%, melee 14% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 46%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 43%, scout 31%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 26%, skulker 15%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 26%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 25%, scout 23%, spitter 19%, skulker 15%, bulwark 8%, relay 8%, seeder 3% |
| 8 | scout 23%, brute 22%, spitter 16%, skulker 14%, relay 10%, seeder 8%, bulwark 6% |
| 9 | brute 26%, scout 20%, spitter 14%, skulker 11%, bulwark 11%, seeder 9%, relay 9% |
| 10 | brute 30%, scout 25%, skulker 15%, relay 10%, bulwark 10%, seeder 10% |
| 11 | scout 27%, brute 23%, skulker 14%, bulwark 9%, seeder 9%, relay 9%, spitter 9% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 352 | 80 | 13 |
| reverbChamber | 338 | 110 | 14 |
| ablativePlates | 324 | 79 | 7 |
| glassChamber | 323 | 89 | 11 |
| disruptor | 319 | 65 | 7 |
| reservoirMesh | 318 | 80 | 11 |
| burstChamber | 316 | 92 | 12 |
| nanosplice | 308 | 87 | 11 |
| kitingProtocol | 306 | 66 | 8 |
| shotgun | 123 | 0 | 0 |
