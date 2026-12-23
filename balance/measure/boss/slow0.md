# Measurement: boss/slow0

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 2.4, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 4.08 (standard error 0.10), median 4, middle half 3 to 5, range 1 to 8.
- Share of runs entering wave: 2: 91%, 3: 78%, 4: 59%, 5: 47%, 6: 24%, 7: 7%, 8: 2%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 107 s, middle half 59 to 177 s. Share of all play time spent in waves 1 and 2: 39%.
- What dealt the last blow: brute 43%, scout 33%, skulker 14%, spitter 5%, bulwark 4%, pod:seeder 1%, ram 0%.
- Where the last blow came from: out of view, marked 52%, in view 46%, out of view, unmarked 2%, underfoot 1%.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 55%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 28 | 7 | 2 | 0.0 | 23.5 | 100% | 100% (73% to 100%) | 2.8 / 8.3 | 0.0 |
| 2 | 272 | 39 | 8 | 3 | 0.0 | 27.0 | 100% | 100% (78% to 100%) | 2.2 / 7.5 | 0.0 |
| 3 | 233 | 55 | 10 | 4 | 0.0 | 32.5 | 100% | 100% (80% to 100%) | 3.0 / 8.2 | 0.0 |
| 4 | 178 | 37 | 11 | 5 | 0.0 | 46.7 | 100% | 99% (89% to 100%) | 11.4 / 20.3 | 0.0 |
| 5 | 141 | 70 | 12 | 6 | 1.0 | 50.8 | 100% | 99% (78% to 100%) | 11.6 / 19.7 | 0.0 |
| 6 | 71 | 49 | 14 | 6 | 1.0 | 48.5 | 100% | 100% (69% to 100%) | 7.5 / 26.4 | 0.0 |
| 7 | 22 | 15 | 15 | 6 | 2.0 | 61.8 | 99% | 100% (95% to 100%) | 9.6 / 17.5 | 0.0 |
| 8 | 7 | 7 | 16 | 6 | 2.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 16% / 57% / 28% | 21% / 58% / 21% | 12% / 51% / 38% | 5% | 3.1 |
| 2 | 561 | 18% / 49% / 33% | 16% / 57% / 27% | 21% / 56% / 23% | 10% / 52% / 38% | 5% | 3.3 |
| 3 | 712 | 23% / 50% / 27% | 17% / 58% / 25% | 21% / 59% / 20% | 13% / 52% / 35% | 4% | 3.1 |
| 4 | 710 | 23% / 51% / 26% | 20% / 58% / 23% | 27% / 57% / 16% | 15% / 51% / 34% | 6% | 3.0 |
| 5 | 888 | 18% / 47% / 34% | 26% / 59% / 16% | 35% / 56% / 10% | 17% / 57% / 26% | 3% | 2.8 |
| 6 | 969 | 18% / 45% / 37% | 26% / 60% / 14% | 37% / 54% / 10% | 16% / 55% / 29% | 2% | 2.9 |
| 7 | 1080 | 17% / 44% / 39% | 28% / 57% / 15% | 36% / 54% / 10% | 20% / 51% / 28% | 2% | 2.6 |
| 8 | 1186 | 17% / 43% / 40% | 48% / 39% / 13% | 50% / 35% / 15% | 32% / 44% / 24% | 2% | 2.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 3% | 7% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 24% | 5% | 9% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 5% | 6% | 6% | Foundry 81%, Quench Hall 19% | Foundry 95%, Quench Hall 5% | Foundry 94%, Quench Hall 6% |
| 6 | 5% | 2% | 4% | 3% | Foundry 77%, Quench Hall 23% | Foundry 95%, Quench Hall 5% | Foundry 94%, Quench Hall 6% |
| 7 | 7% | 4% | 6% | 6% | Foundry 73%, Quench Hall 27% | Foundry 89%, Quench Hall 11% | Foundry 88%, Quench Hall 12% |
| 8 | 6% | 0% | 0% | 0% | Foundry 71%, Quench Hall 29% | Foundry 86%, Quench Hall 14% | Foundry 74%, Quench Hall 26% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 16 | strike 100% | brute 58%, scout 42% | 79% | 2% | brute 57%, scout 43% | 86% / 12% / 2% / 0% |
| 2 | 36 | strike 91%, shot 9% | brute 55%, scout 36%, spitter 9% | 69% | 2% | brute 56%, scout 41%, spitter 3% | 85% / 13% / 2% / 0% |
| 3 | 49 | strike 95%, shot 5% | brute 49%, scout 33%, skulker 13%, spitter 5% | 61% | 2% | brute 49%, scout 41%, skulker 8%, spitter 2% | 85% / 13% / 2% / 0% |
| 4 | 67 | strike 94%, shot 6% | brute 48%, scout 25%, skulker 13%, relay 7%, spitter 6% | 59% | 2% | brute 52%, scout 29%, relay 10%, skulker 8% | 85% / 13% / 2% / 0% |
| 5 | 104 | strike 90%, shot 10% | brute 29%, scout 24%, skulker 18%, bulwark 17%, spitter 10% | 45% | 2% | scout 34%, brute 27%, skulker 15%, bulwark 15% | 83% / 15% / 3% / 0% |
| 6 | 106 | strike 76%, shot 15%, floor 9% | brute 31%, scout 20%, skulker 18%, spitter 15%, pod:seeder 9% | 44% | 2% | brute 33%, scout 27%, skulker 21%, spitter 12% | 80% / 17% / 4% / 0% |
| 7 | 102 | strike 85%, shot 10%, floor 5% | scout 41%, brute 14%, spitter 10%, bulwark 10%, skulker 10% | 35% | 1% | scout 45%, ram 16%, spitter 12%, skulker 11% | 75% / 20% / 5% / 0% |
| 8 | 99 | strike 81%, shot 16%, floor 3% | scout 31%, skulker 25%, spitter 16%, bulwark 13%, brute 12% | 47% | 4% | skulker 34%, scout 26%, bulwark 19%, spitter 12% | 82% / 14% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 18% | 37% | 7% | 0.0 |
| 2 | 15% | 35% | 9% | 1.5 |
| 3 | 13% | 34% | 11% | 2.3 |
| 4 | 9% | 40% | 10% | 2.5 |
| 5 | 10% | 30% | 10% | 1.4 |
| 6 | 11% | 25% | 6% | 1.1 |
| 7 | 10% | 18% | 5% | 0.9 |
| 8 | 13% | 21% | 6% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 90%, shotgun 6%, melee 4%, aux 0% |
| 3 | 1.7 | rifle 95%, shotgun 5% | rifle 82%, shotgun 12%, melee 5%, aux 0% |
| 4 | 3.1 | rifle 91%, shotgun 9% | rifle 77%, shotgun 18%, melee 5%, aux 0% |
| 5 | 4.8 | rifle 85%, shotgun 15% | rifle 62%, shotgun 29%, melee 8%, aux 1% |
| 6 | 5.1 | rifle 82%, shotgun 18% | rifle 57%, shotgun 31%, melee 11%, aux 1% |
| 7 | 6.3 | rifle 74%, shotgun 26% | rifle 46%, shotgun 40%, melee 12%, aux 1% |
| 8 | 3.4 | rifle 76%, shotgun 24% | rifle 47%, shotgun 41%, melee 12% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 36%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 42%, scout 31%, skulker 11%, relay 9%, spitter 7% |
| 5 | brute 29%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 25%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | scout 39%, ram 17%, brute 12%, spitter 10%, skulker 7%, bulwark 7%, relay 6%, seeder 2% |
| 8 | skulker 24%, brute 22%, spitter 19%, scout 14%, relay 10%, bulwark 7%, seeder 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 315 | 52 | 4 |
| nanosplice | 304 | 93 | 8 |
| reverbChamber | 302 | 95 | 6 |
| burstChamber | 300 | 100 | 8 |
| ablativePlates | 293 | 71 | 8 |
| slipstreamBaffles | 288 | 59 | 7 |
| reservoirMesh | 287 | 75 | 7 |
| glassChamber | 286 | 100 | 11 |
| disruptor | 285 | 71 | 5 |
| shotgun | 113 | 0 | 0 |
