# Measurement: boss/frame

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain 1, frame-health game, slope off. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.45 (standard error 0.09), median 6, middle half 5 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 88%, 5: 75%, 6: 52%, 7: 24%, 8: 11%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 169 s, middle half 113 to 211 s. Share of all play time spent in waves 1 and 2: 28%.
- What dealt the last blow: brute 36%, scout 28%, spitter 14%, skulker 8%, bulwark 7%, pod:seeder 6%, ram 1%.
- Where the last blow came from: in view 56%, out of view, marked 36%, underfoot 6%, out of view, unmarked 2%.
- Refits per run: median 5. Different modules offered in a run: median 8. Runs ending with three sockets full: 83%. Different socket sets at the end: 39 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (88% to 100%) | 2.8 / 6.3 | 0.0 |
| 2 | 297 | 11 | 8 | 3 | 0.0 | 25.1 | 100% | 100% (82% to 100%) | 2.5 / 6.8 | 0.0 |
| 3 | 286 | 23 | 10 | 4 | 0.0 | 29.9 | 100% | 100% (84% to 100%) | 2.7 / 7.3 | 0.0 |
| 4 | 263 | 38 | 11 | 5 | 0.0 | 41.8 | 100% | 100% (87% to 100%) | 10.5 / 16.7 | 0.0 |
| 5 | 225 | 69 | 12 | 6 | 1.0 | 45.8 | 100% | 95% (74% to 100%) | 8.2 / 14.9 | 0.0 |
| 6 | 156 | 84 | 13 | 6 | 1.0 | 46.7 | 99% | 92% (78% to 100%) | 7.4 / 18.0 | 0.0 |
| 7 | 72 | 38 | 15 | 6 | 2.0 | 51.0 | 98% | 97% (80% to 100%) | 8.7 / 14.9 | 0.0 |
| 8 | 34 | 33 | 16 | 6 | 2.0 | 50.9 | 100% | 32% (32% to 32%) | 1.7 / 1.7 | 0.0 |
| 9 | 1 | 1 | 28 | 7 | 3.0 | - | 38% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 57% / 28% | 17% / 57% / 26% | 11% / 55% / 34% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 15% / 59% / 26% | 16% / 58% / 26% | 11% / 55% / 34% | 5% | 3.5 |
| 3 | 733 | 23% / 50% / 27% | 16% / 58% / 26% | 21% / 56% / 23% | 13% / 53% / 34% | 4% | 3.2 |
| 4 | 730 | 23% / 50% / 27% | 19% / 58% / 23% | 25% / 57% / 18% | 16% / 53% / 31% | 7% | 3.2 |
| 5 | 893 | 18% / 47% / 35% | 27% / 58% / 15% | 34% / 57% / 10% | 19% / 57% / 24% | 3% | 2.9 |
| 6 | 965 | 17% / 45% / 38% | 28% / 57% / 14% | 37% / 52% / 11% | 19% / 56% / 25% | 2% | 3.0 |
| 7 | 1014 | 16% / 43% / 42% | 26% / 57% / 17% | 31% / 55% / 14% | 16% / 57% / 27% | 2% | 3.0 |
| 8 | 1150 | 15% / 43% / 42% | 32% / 57% / 11% | 45% / 51% / 5% | 27% / 59% / 14% | 1% | 2.3 |
| 9 | 1232 | 16% / 43% / 41% | 63% / 37% / 0% | 68% / 32% / 0% | 59% / 41% / 0% | 1% | 3.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 2% | 2% | Foundry 81%, Quench Hall 19% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 6 | 5% | 2% | 2% | 1% | Foundry 77%, Quench Hall 23% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 7 | 7% | 3% | 5% | 4% | Foundry 72%, Quench Hall 28% | Foundry 90%, Quench Hall 10% | Foundry 89%, Quench Hall 11% |
| 8 | 7% | 1% | 1% | 2% | Foundry 70%, Quench Hall 30% | Foundry 93%, Quench Hall 7% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 0% | 0% | 0% | Foundry 69%, Quench Hall 31% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 70%, scout 30% | 73% | 2% | brute 71%, scout 29% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 57%, scout 31%, spitter 12% | 69% | 5% | brute 59%, scout 33%, spitter 8% | 91% / 8% / 1% / 0% |
| 3 | 24 | strike 91%, shot 9% | brute 46%, scout 30%, skulker 15%, spitter 9% | 54% | 3% | brute 53%, scout 39%, skulker 5%, spitter 3% | 91% / 8% / 1% / 0% |
| 4 | 40 | strike 94%, shot 6% | brute 44%, scout 24%, skulker 15%, relay 11%, spitter 6% | 56% | 4% | brute 47%, scout 27%, relay 16%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 85 | strike 89%, shot 11% | brute 32%, bulwark 22%, scout 16%, skulker 15%, spitter 11% | 36% | 2% | brute 34%, scout 21%, bulwark 20%, skulker 10% | 88% / 10% / 1% / 0% |
| 6 | 107 | strike 69%, shot 16%, floor 15% | brute 27%, skulker 17%, spitter 16%, scout 16%, pod:seeder 15% | 31% | 3% | brute 31%, scout 27%, skulker 16%, spitter 14% | 86% / 13% / 2% / 0% |
| 7 | 105 | strike 83%, shot 13%, floor 4% | scout 31%, bulwark 14%, spitter 13%, brute 13%, skulker 13% | 35% | 2% | scout 39%, brute 17%, bulwark 13%, spitter 11% | 82% / 15% / 2% / 0% |
| 8 | 121 | strike 78%, shot 12%, floor 9% | skulker 30%, brute 23%, scout 15%, spitter 12%, pod:seeder 9% | 32% | 2% | skulker 36%, brute 29%, scout 17%, spitter 11% | 80% / 17% / 3% / 0% |
| 9 | 112 | strike 100% | skulker 57%, brute 43% | 0% | 0% | - | 97% / 3% / 0% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.4 |
| 3 | 14% | 39% | 11% | 2.3 |
| 4 | 10% | 44% | 10% | 2.3 |
| 5 | 10% | 29% | 9% | 2.1 |
| 6 | 10% | 24% | 9% | 1.7 |
| 7 | 10% | 20% | 5% | 0.7 |
| 8 | 13% | 19% | 5% | 0.4 |
| 9 | 11% | 18% | 17% | 4.7 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 4%, melee 2%, aux 0% |
| 3 | 1.8 | rifle 95%, shotgun 5% | rifle 85%, shotgun 10%, melee 5%, aux 0% |
| 4 | 3.3 | rifle 92%, shotgun 8% | rifle 79%, shotgun 18%, melee 4%, aux 0% |
| 5 | 5.2 | rifle 87%, shotgun 13% | rifle 66%, shotgun 27%, melee 6%, aux 1% |
| 6 | 5.6 | rifle 87%, shotgun 13% | rifle 66%, shotgun 26%, melee 7%, aux 1% |
| 7 | 5.5 | rifle 86%, shotgun 14% | rifle 64%, shotgun 28%, melee 8%, aux 1% |
| 8 | 3.7 | rifle 83%, shotgun 17% | rifle 50%, shotgun 38%, melee 13% |
| 9 | 12.0 | rifle 59%, shotgun 41% | rifle 41%, shotgun 41%, melee 18% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 35%, spitter 13% |
| 3 | brute 46%, scout 34%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 31%, scout 27%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 24%, spitter 19%, skulker 13%, seeder 7%, bulwark 4%, relay 3% |
| 7 | scout 37%, ram 18%, brute 11%, spitter 10%, skulker 9%, relay 6%, bulwark 5%, seeder 3% |
| 8 | skulker 21%, brute 20%, spitter 17%, scout 16%, bulwark 9%, relay 8%, seeder 7% |
| 9 | mite 43%, skulker 18%, brute 14%, scout 7%, relay 7%, spitter 7%, bulwark 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 469 | 101 | 17 |
| reverbChamber | 441 | 122 | 17 |
| ablativePlates | 435 | 105 | 20 |
| nanosplice | 428 | 107 | 10 |
| disruptor | 426 | 88 | 13 |
| reservoirMesh | 424 | 116 | 16 |
| glassChamber | 414 | 121 | 13 |
| burstChamber | 411 | 108 | 27 |
| slipstreamBaffles | 394 | 103 | 14 |
| shotgun | 161 | 0 | 0 |
