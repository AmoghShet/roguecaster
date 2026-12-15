# Measurement: turn-half

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 3.5, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 4.68 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 97%, 3: 93%, 4: 77%, 5: 58%, 6: 29%, 7: 11%, 8: 2%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 134 s, middle half 86 to 182 s. Share of all play time spent in waves 1 and 2: 35%.
- What dealt the last blow: brute 48%, scout 28%, skulker 9%, spitter 7%, pod:seeder 5%, bulwark 4%.
- Where the last blow came from: out of view, marked 48%, in view 47%, underfoot 5%, out of view, unmarked 0%.
- Refits per run: median 4. Different modules offered in a run: median 7. Runs ending with three sockets full: 70%. Different socket sets at the end: 39 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 8 | 7 | 2 | 0.0 | 22.1 | 100% | 100% (82% to 100%) | 2.9 / 7.0 | 0.0 |
| 2 | 292 | 14 | 8 | 3 | 0.0 | 26.3 | 100% | 100% (84% to 100%) | 2.6 / 7.1 | 0.0 |
| 3 | 278 | 46 | 10 | 4 | 0.0 | 31.1 | 100% | 100% (78% to 100%) | 3.0 / 8.0 | 0.0 |
| 4 | 232 | 59 | 11 | 5 | 0.0 | 43.0 | 100% | 92% (81% to 100%) | 8.1 / 19.0 | 0.0 |
| 5 | 173 | 85 | 12 | 6 | 1.0 | 49.0 | 97% | 89% (71% to 100%) | 11.4 / 18.5 | 0.0 |
| 6 | 88 | 54 | 14 | 6 | 1.0 | 46.1 | 97% | 87% (70% to 100%) | 8.8 / 18.2 | 0.0 |
| 7 | 34 | 28 | 17 | 6 | 2.0 | 53.1 | 100% | 84% (76% to 97%) | 9.3 / 13.6 | 0.0 |
| 8 | 6 | 5 | 17 | 7 | 2.0 | 52.1 | 97% | 37% (37% to 37%) | 1.7 / 1.7 | 0.0 |
| 9 | 1 | 1 | 20 | 7 | 3.0 | - | 47% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 16% / 57% / 27% | 19% / 58% / 23% | 12% / 54% / 33% | 5% | 3.2 |
| 2 | 560 | 18% / 49% / 33% | 15% / 59% / 26% | 18% / 60% / 22% | 13% / 53% / 34% | 5% | 3.3 |
| 3 | 730 | 23% / 50% / 27% | 17% / 58% / 25% | 22% / 59% / 19% | 13% / 54% / 33% | 4% | 3.1 |
| 4 | 744 | 23% / 50% / 27% | 20% / 58% / 22% | 27% / 57% / 16% | 17% / 51% / 32% | 5% | 3.1 |
| 5 | 914 | 18% / 47% / 35% | 27% / 57% / 16% | 33% / 56% / 11% | 19% / 53% / 27% | 3% | 2.8 |
| 6 | 970 | 17% / 46% / 37% | 25% / 60% / 15% | 30% / 56% / 13% | 21% / 51% / 28% | 2% | 3.2 |
| 7 | 1038 | 16% / 43% / 40% | 24% / 60% / 17% | 30% / 56% / 14% | 19% / 50% / 31% | 2% | 3.1 |
| 8 | 1164 | 16% / 42% / 42% | 14% / 55% / 31% | 10% / 46% / 44% | 13% / 25% / 63% | 2% | 4.2 |
| 9 | 1155 | 14% / 42% / 44% | 0% / 95% / 5% | 0% / 100% / 0% | 0% / 20% / 80% | 1% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 5% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 24% | 5% | 8% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 5% | 7% | 6% | Foundry 82%, Quench Hall 18% | Foundry 95%, Quench Hall 5% | Foundry 93%, Quench Hall 7% |
| 6 | 5% | 4% | 5% | 4% | Foundry 77%, Quench Hall 23% | Foundry 90%, Quench Hall 10% | Foundry 88%, Quench Hall 12% |
| 7 | 7% | 4% | 7% | 3% | Foundry 72%, Quench Hall 28% | Foundry 77%, Quench Hall 23% | Foundry 74%, Quench Hall 26% |
| 8 | 6% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 55%, Quench Hall 45% | Foundry 44%, Quench Hall 56% |
| 9 | 3% | 69% | 100% | 60% | Foundry 67%, Quench Hall 33% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 63%, scout 37% | 80% | 0% | brute 63%, scout 37% | 89% / 10% / 1% / 0% |
| 2 | 18 | strike 91%, shot 9% | brute 59%, scout 32%, spitter 9% | 67% | 2% | brute 61%, scout 36%, spitter 2% | 87% / 11% / 1% / 0% |
| 3 | 39 | strike 93%, shot 7% | brute 51%, scout 31%, skulker 11%, spitter 7% | 61% | 2% | brute 56%, scout 36%, skulker 6%, spitter 3% | 87% / 12% / 2% / 0% |
| 4 | 53 | strike 95%, shot 5% | brute 47%, scout 27%, skulker 14%, relay 7%, spitter 5% | 59% | 2% | brute 50%, scout 33%, relay 9%, skulker 6% | 87% / 11% / 1% / 0% |
| 5 | 89 | strike 92%, shot 8% | brute 29%, scout 28%, skulker 17%, bulwark 15%, spitter 8% | 44% | 2% | scout 41%, brute 24%, skulker 12%, bulwark 12% | 84% / 13% / 2% / 0% |
| 6 | 96 | strike 76%, shot 13%, floor 11% | brute 25%, scout 24%, skulker 19%, spitter 13%, pod:seeder 11% | 34% | 2% | scout 42%, brute 24%, skulker 18%, spitter 10% | 82% / 15% / 3% / 0% |
| 7 | 95 | strike 83%, shot 12%, floor 5% | skulker 26%, brute 26%, scout 16%, bulwark 13%, spitter 12% | 38% | 3% | brute 31%, scout 27%, skulker 22%, bulwark 8% | 80% / 16% / 4% / 0% |
| 8 | 91 | strike 82%, floor 18% | brute 25%, skulker 21%, scout 19%, pod:seeder 18%, bulwark 17% | 50% | 0% | brute 49%, scout 31%, skulker 20% | 82% / 13% / 4% / 1% |
| 9 | 74 | strike 84%, floor 16% | scout 51%, skulker 33%, pod:seeder 16% | 30% | 0% | scout 100% | 70% / 19% / 11% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 18% | 39% | 6% | 0.0 |
| 2 | 15% | 37% | 9% | 0.4 |
| 3 | 13% | 35% | 11% | 2.2 |
| 4 | 10% | 41% | 10% | 2.3 |
| 5 | 10% | 30% | 10% | 1.8 |
| 6 | 11% | 24% | 9% | 1.6 |
| 7 | 12% | 19% | 5% | 0.4 |
| 8 | 12% | 14% | 4% | 0.5 |
| 9 | 23% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 97%, melee 3% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 92%, shotgun 5%, melee 3%, aux 0% |
| 3 | 1.7 | rifle 95%, shotgun 5% | rifle 84%, shotgun 11%, melee 5%, aux 0% |
| 4 | 3.1 | rifle 92%, shotgun 8% | rifle 79%, shotgun 17%, melee 4%, aux 0% |
| 5 | 4.2 | rifle 87%, shotgun 13% | rifle 65%, shotgun 27%, melee 7%, aux 0% |
| 6 | 4.8 | rifle 87%, shotgun 13% | rifle 68%, shotgun 25%, melee 7%, aux 1% |
| 7 | 4.4 | rifle 85%, shotgun 15% | rifle 61%, shotgun 29%, melee 10%, aux 1% |
| 8 | 4.0 | rifle 86%, shotgun 14% | rifle 75%, shotgun 21%, melee 4% |
| 9 | 2.0 | rifle 86%, shotgun 14% | rifle 40%, shotgun 40%, melee 20% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 36%, spitter 13% |
| 3 | brute 46%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 32%, scout 25%, skulker 14%, spitter 13%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 28%, spitter 17%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 26%, scout 22%, spitter 19%, skulker 15%, relay 9%, bulwark 7%, seeder 3% |
| 8 | scout 22%, brute 19%, skulker 16%, spitter 16%, relay 10%, seeder 10%, bulwark 9% |
| 9 | brute 20%, scout 20%, spitter 20%, skulker 15%, bulwark 10%, relay 10%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 376 | 75 | 5 |
| reservoirMesh | 372 | 109 | 8 |
| ablativePlates | 367 | 100 | 14 |
| glassChamber | 362 | 111 | 9 |
| burstChamber | 357 | 105 | 12 |
| kitingProtocol | 355 | 83 | 10 |
| reverbChamber | 336 | 100 | 4 |
| disruptor | 329 | 73 | 5 |
| nanosplice | 324 | 88 | 7 |
| shotgun | 134 | 0 | 0 |
