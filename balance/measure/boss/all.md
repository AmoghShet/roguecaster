# Measurement: boss/all

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.89 (standard error 0.11), median 6, middle half 5 to 7, range 1 to 10.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 90%, 5: 80%, 6: 59%, 7: 37%, 8: 21%, 10: 1%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 181 s, middle half 129 to 235 s. Share of all play time spent in waves 1 and 2: 24%.
- What dealt the last blow: brute 33%, scout 29%, bulwark 10%, spitter 10%, skulker 9%, pod:seeder 7%, ram 2%, relay 1%.
- Where the last blow came from: in view 55%, out of view, marked 37%, underfoot 7%, out of view, unmarked 1%.
- Refits per run: median 5. Different modules offered in a run: median 8. Runs ending with three sockets full: 85%. Different socket sets at the end: 39 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (88% to 100%) | 2.8 / 6.3 | 0.0 |
| 2 | 297 | 11 | 8 | 3 | 0.0 | 24.7 | 100% | 100% (86% to 100%) | 2.4 / 7.0 | 0.0 |
| 3 | 286 | 16 | 10 | 4 | 0.0 | 29.6 | 100% | 100% (86% to 100%) | 2.7 / 7.5 | 0.0 |
| 4 | 270 | 31 | 11 | 5 | 0.0 | 41.6 | 100% | 100% (88% to 100%) | 8.4 / 15.9 | 0.0 |
| 5 | 239 | 61 | 12 | 6 | 1.0 | 45.7 | 100% | 100% (81% to 100%) | 9.7 / 15.5 | 0.0 |
| 6 | 178 | 68 | 14 | 6 | 1.0 | 42.6 | 100% | 92% (73% to 100%) | 7.8 / 16.3 | 0.0 |
| 7 | 110 | 47 | 15 | 6 | 2.0 | 53.5 | 99% | 91% (73% to 100%) | 8.7 / 15.4 | 0.0 |
| 8 | 63 | 41 | 16 | 6 | 2.0 | 64.1 | 96% | 100% (87% to 100%) | 12.0 / 18.6 | 0.0 |
| 9 | 22 | 19 | 28 | 7 | 3.0 | 63.9 | 100% | 100% (96% to 100%) | 16.0 / 18.4 | 0.0 |
| 10 | 3 | 3 | 20 | 7 | 4.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 57% / 28% | 17% / 57% / 26% | 11% / 55% / 34% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 15% / 58% / 27% | 16% / 57% / 27% | 11% / 55% / 34% | 5% | 3.5 |
| 3 | 733 | 23% / 50% / 27% | 16% / 58% / 26% | 21% / 57% / 22% | 13% / 55% / 32% | 4% | 3.2 |
| 4 | 733 | 23% / 50% / 27% | 19% / 59% / 22% | 24% / 57% / 18% | 17% / 55% / 28% | 6% | 3.2 |
| 5 | 897 | 18% / 47% / 35% | 27% / 59% / 15% | 34% / 54% / 12% | 20% / 58% / 22% | 4% | 3.0 |
| 6 | 949 | 17% / 45% / 38% | 28% / 55% / 17% | 34% / 52% / 13% | 20% / 52% / 28% | 3% | 3.2 |
| 7 | 1021 | 16% / 43% / 41% | 29% / 57% / 15% | 38% / 53% / 10% | 23% / 53% / 25% | 3% | 2.9 |
| 8 | 1180 | 16% / 43% / 41% | 23% / 58% / 18% | 29% / 57% / 15% | 16% / 49% / 35% | 2% | 2.9 |
| 9 | 1222 | 15% / 42% / 43% | 22% / 63% / 16% | 28% / 58% / 14% | 15% / 50% / 35% | 2% | 2.9 |
| 10 | 1421 | 14% / 41% / 45% | 36% / 56% / 8% | 44% / 56% / 0% | 13% / 88% / 0% | 2% | 2.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 3% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 3% | 3% | 3% | Foundry 81%, Quench Hall 19% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 6 | 5% | 1% | 2% | 1% | Foundry 77%, Quench Hall 23% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 7 | 7% | 2% | 2% | 2% | Foundry 72%, Quench Hall 28% | Foundry 94%, Quench Hall 6% | Foundry 94%, Quench Hall 6% |
| 8 | 7% | 3% | 3% | 4% | Foundry 70%, Quench Hall 30% | Foundry 86%, Quench Hall 14% | Foundry 84%, Quench Hall 16% |
| 9 | 3% | 6% | 10% | 4% | Foundry 68%, Quench Hall 32% | Foundry 73%, Quench Hall 27% | Foundry 73%, Quench Hall 27% |
| 10 | 13% | 0% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 70%, scout 30% | 73% | 2% | brute 71%, scout 29% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 56%, scout 32%, spitter 12% | 71% | 5% | brute 60%, scout 33%, spitter 7% | 92% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 50%, scout 25%, skulker 16%, spitter 9% | 54% | 4% | brute 58%, scout 32%, skulker 5%, spitter 4% | 91% / 8% / 1% / 0% |
| 4 | 39 | strike 95%, shot 5% | brute 46%, scout 25%, skulker 14%, relay 10%, spitter 5% | 57% | 4% | brute 47%, scout 29%, relay 14%, skulker 5% | 91% / 8% / 1% / 0% |
| 5 | 85 | strike 89%, shot 11% | brute 32%, bulwark 23%, scout 16%, skulker 15%, spitter 11% | 36% | 3% | brute 35%, bulwark 23%, scout 21%, skulker 7% | 88% / 10% / 1% / 0% |
| 6 | 100 | strike 73%, shot 15%, floor 12% | brute 28%, scout 18%, skulker 15%, spitter 15%, pod:seeder 12% | 35% | 3% | brute 31%, scout 23%, skulker 17%, spitter 12% | 85% / 13% / 2% / 0% |
| 7 | 106 | strike 81%, shot 9%, floor 9% | scout 31%, bulwark 15%, brute 12%, ram 10%, skulker 9% | 36% | 2% | scout 39%, ram 16%, spitter 11%, brute 11% | 82% / 15% / 2% / 0% |
| 8 | 129 | strike 80%, shot 11%, floor 9% | skulker 25%, bulwark 19%, brute 19%, scout 15%, spitter 11% | 35% | 3% | skulker 32%, scout 22%, brute 18%, bulwark 14% | 82% / 15% / 2% / 0% |
| 9 | 136 | strike 83%, floor 14%, shot 3% | skulker 37%, bulwark 20%, pod:seeder 14%, brute 13%, scout 7% | 34% | 2% | skulker 39%, bulwark 28%, scout 10%, mite 9% | 79% / 16% / 5% / 1% |
| 10 | 143 | strike 100% | scout 61%, brute 28%, skulker 11% | 40% | 0% | scout 86%, skulker 14% | 86% / 10% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 17% | 41% | 8% | 0.0 |
| 3 | 14% | 40% | 11% | 1.8 |
| 4 | 10% | 45% | 9% | 2.0 |
| 5 | 9% | 33% | 9% | 2.4 |
| 6 | 10% | 25% | 7% | 1.4 |
| 7 | 9% | 23% | 8% | 1.9 |
| 8 | 9% | 25% | 8% | 2.2 |
| 9 | 10% | 18% | 5% | 0.7 |
| 10 | 15% | 25% | 2% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 4%, melee 2%, aux 1% |
| 3 | 2.2 | rifle 94%, shotgun 6% | rifle 84%, shotgun 12%, melee 4%, aux 0% |
| 4 | 3.7 | rifle 90%, shotgun 10% | rifle 76%, shotgun 20%, melee 3%, aux 0% |
| 5 | 4.8 | rifle 89%, shotgun 11% | rifle 70%, shotgun 23%, melee 6%, aux 1% |
| 6 | 5.0 | rifle 90%, shotgun 10% | rifle 72%, shotgun 22%, melee 5%, aux 1% |
| 7 | 7.1 | rifle 86%, shotgun 14% | rifle 61%, shotgun 31%, melee 7%, aux 1% |
| 8 | 7.3 | rifle 81%, shotgun 19% | rifle 54%, shotgun 36%, melee 7%, aux 2% |
| 9 | 8.0 | rifle 82%, shotgun 18% | rifle 53%, shotgun 26%, melee 14%, aux 6% |
| 10 | 3.3 | rifle 68%, shotgun 32% | shotgun 69%, rifle 31% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 35%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 30%, scout 27%, spitter 14%, skulker 13%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 25%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | scout 38%, ram 17%, brute 11%, spitter 9%, skulker 9%, relay 6%, bulwark 5%, seeder 3% |
| 8 | brute 21%, skulker 20%, spitter 18%, scout 16%, relay 9%, bulwark 9%, seeder 8% |
| 9 | mite 43%, skulker 18%, scout 9%, brute 8%, spitter 7%, relay 5%, bulwark 5%, seeder 3% |
| 10 | scout 34%, brute 18%, ram 10%, seeder 10%, skulker 10%, relay 7%, spitter 7%, bulwark 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reservoirMesh | 491 | 126 | 18 |
| glassChamber | 486 | 120 | 27 |
| disruptor | 486 | 104 | 21 |
| kitingProtocol | 481 | 111 | 18 |
| ablativePlates | 479 | 103 | 18 |
| reverbChamber | 463 | 135 | 12 |
| burstChamber | 452 | 106 | 28 |
| slipstreamBaffles | 452 | 101 | 21 |
| nanosplice | 442 | 103 | 15 |
| shotgun | 174 | 0 | 0 |
