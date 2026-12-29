# Measurement: melee-first-game

300 seeded runs from seed 1. Options: max-wave 15, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game, pace game, melee stop=0.9,apart=0.84. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.58 (standard error 0.11), median 5, middle half 5 to 6, range 1 to 13.
- Share of runs entering wave: 2: 99%, 3: 96%, 4: 92%, 5: 84%, 6: 25%, 7: 23%, 8: 18%, 10: 3%, 12: 2%, 15: 0%, 20: 0%.
- Run length: median 165 s, middle half 144 to 209 s. Share of all play time spent in waves 1 and 2: 26%.
- What dealt the last blow: riser 59%, scout 16%, brute 10%, skulker 5%, bulwark 4%, mite 2%, spitter 2%, ram 1%.
- Where the last blow came from: out of view, unmarked 42%, in view 33%, out of view, marked 24%, underfoot 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 89%. Different socket sets at the end: 39 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 23.0 | 100% | 100% (84% to 100%) | 3.3 / 7.6 | 0.0 |
| 2 | 297 | 8 | 8 | 3 | 0.0 | 26.9 | 100% | 100% (82% to 100%) | 2.8 / 7.6 | 0.0 |
| 3 | 289 | 13 | 10 | 4 | 0.0 | 32.5 | 100% | 100% (81% to 100%) | 3.3 / 7.8 | 0.0 |
| 4 | 276 | 23 | 11 | 5 | 0.0 | 42.9 | 100% | 100% (85% to 100%) | 7.7 / 16.0 | 0.0 |
| 5 | 253 | 177 | 0 | 0 | 0.0 | 66.3 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 6 | 76 | 7 | 14 | 6 | 1.0 | 39.7 | 100% | 100% (95% to 100%) | 3.7 / 13.1 | 0.0 |
| 7 | 69 | 14 | 16 | 6 | 2.0 | 49.8 | 100% | 100% (100% to 100%) | 9.0 / 15.9 | 0.0 |
| 8 | 55 | 22 | 16 | 6 | 2.0 | 57.7 | 100% | 100% (77% to 100%) | 10.9 / 19.4 | 0.0 |
| 9 | 33 | 23 | 28 | 7 | 3.0 | 59.0 | 100% | 100% (100% to 100%) | 8.7 / 16.8 | 0.0 |
| 10 | 10 | 0 | 0 | 0 | 0.0 | 59.4 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 10 | 5 | 20 | 8 | 4.0 | 65.0 | 100% | 87% (60% to 100%) | 4.3 / 17.8 | 0.0 |
| 12 | 5 | 4 | 25 | 8 | 4.0 | 64.6 | 95% | 100% (100% to 100%) | 2.4 / 2.4 | 0.0 |
| 13 | 1 | 1 | 37 | 9 | 5.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 57% / 28% | 15% / 59% / 26% | 11% / 55% / 34% | 7% | 3.4 |
| 2 | 562 | 18% / 49% / 33% | 14% / 58% / 28% | 16% / 57% / 27% | 11% / 55% / 33% | 6% | 3.5 |
| 3 | 725 | 23% / 50% / 27% | 15% / 59% / 25% | 19% / 58% / 23% | 14% / 56% / 30% | 5% | 3.3 |
| 4 | 725 | 23% / 50% / 27% | 18% / 60% / 23% | 22% / 59% / 19% | 16% / 56% / 28% | 7% | 3.2 |
| 5 | 1103 | 15% / 40% / 45% | 6% / 79% / 14% | - / - / - | - / - / - | 5% | - |
| 6 | 1310 | 12% / 38% / 50% | 6% / 42% / 53% | 5% / 37% / 58% | 2% / 21% / 77% | 3% | 4.8 |
| 7 | 1385 | 12% / 37% / 52% | 14% / 55% / 31% | 14% / 58% / 28% | 11% / 38% / 51% | 3% | 3.7 |
| 8 | 1556 | 12% / 37% / 51% | 12% / 57% / 31% | 13% / 60% / 27% | 8% / 37% / 55% | 3% | 3.9 |
| 9 | 1612 | 11% / 37% / 51% | 15% / 61% / 24% | 21% / 59% / 20% | 11% / 41% / 48% | 1% | 3.2 |
| 10 | 1954 | 9% / 34% / 57% | 5% / 51% / 44% | - / - / - | - / - / - | 6% | - |
| 11 | 2303 | 8% / 34% / 58% | 2% / 58% / 41% | 1% / 62% / 37% | 1% / 22% / 77% | 2% | 4.6 |
| 12 | 2360 | 8% / 33% / 60% | 7% / 44% / 49% | 0% / 63% / 37% | 0% / 39% / 61% | 1% | 3.6 |
| 13 | 2467 | 8% / 33% / 59% | 0% / 54% / 46% | 0% / 76% / 24% | 0% / 41% / 59% | 1% | 2.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 2% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 5% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 34% | 68% | - | - | Foundry 100% | Foundry 100% | - |
| 6 | 4% | 0% | 0% | 0% | Foundry 84%, Quench Hall 16% | Foundry 100% | Foundry 100% |
| 7 | 5% | 0% | 1% | 0% | Foundry 79%, Quench Hall 21% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 5% | 5% | 6% | 6% | Foundry 78%, Quench Hall 22% | Foundry 92%, Quench Hall 8% | Foundry 90%, Quench Hall 10% |
| 9 | 2% | 1% | 4% | 2% | Foundry 76%, Quench Hall 24% | Foundry 90%, Quench Hall 10% | Foundry 87%, Quench Hall 13% |
| 10 | 19% | 60% | - | - | Foundry 61%, Quench Hall 39% | Foundry 26%, Quench Hall 74% | - |
| 11 | 4% | 0% | 0% | 0% | Foundry 54%, Quench Hall 35%, Slag Deep 11% | Foundry 4%, Quench Hall 96% | Foundry 1%, Quench Hall 99% |
| 12 | 3% | 0% | 0% | 0% | Foundry 51%, Quench Hall 35%, Slag Deep 14% | Foundry 17%, Quench Hall 83% | Foundry 5%, Quench Hall 95% |
| 13 | 3% | 0% | 0% | 0% | Foundry 53%, Quench Hall 31%, Slag Deep 16% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 | Melee in reach: while any / most in the wave (mean) |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 72%, scout 28% | 79% | 3% | brute 74%, scout 26% | 92% / 7% / 1% / 0% | 1.1 / 0.8 |
| 2 | 12 | strike 87%, shot 13% | brute 65%, scout 23%, spitter 13% | 69% | 5% | brute 70%, scout 24%, spitter 6% | 91% / 8% / 1% / 0% | 1.1 / 0.9 |
| 3 | 35 | strike 92%, shot 8% | brute 50%, scout 28%, skulker 14%, spitter 8% | 60% | 5% | brute 62%, scout 31%, spitter 4%, skulker 3% | 91% / 8% / 1% / 0% | 1.2 / 1.2 |
| 4 | 43 | strike 95%, shot 5% | brute 45%, scout 26%, skulker 14%, relay 10%, spitter 5% | 58% | 4% | brute 51%, scout 29%, relay 14%, skulker 4% | 91% / 9% / 1% / 0% | 1.1 / 1.3 |
| 5 | 180 | strike 100% | riser 100% | 87% | 74% | riser 100% | 93% / 7% / 0% / 0% | 0.0 / 0.0 |
| 6 | 30 | strike 71%, shot 20%, floor 9% | brute 28%, spitter 20%, bulwark 18%, skulker 12%, scout 10% | 45% | 1% | brute 32%, bulwark 20%, spitter 18%, scout 15% | 88% / 11% / 1% / 0% | 1.2 / 0.9 |
| 7 | 58 | strike 86%, shot 8%, floor 6% | scout 27%, ram 17%, bulwark 16%, brute 12%, skulker 11% | 38% | 2% | scout 31%, bulwark 19%, brute 13%, ram 12% | 83% / 14% / 2% / 0% | 1.3 / 2.6 |
| 8 | 107 | strike 81%, shot 10%, floor 9% | skulker 25%, bulwark 23%, brute 19%, spitter 10%, scout 10% | 35% | 3% | skulker 22%, brute 21%, bulwark 21%, scout 14% | 84% / 13% / 2% / 0% | 1.3 / 1.7 |
| 9 | 103 | strike 85%, floor 10%, shot 5% | skulker 38%, scout 21%, bulwark 10%, pod:seeder 10%, brute 8% | 41% | 1% | skulker 34%, scout 23%, brute 12%, mite 11% | 81% / 14% / 4% / 1% | 1.7 / 3.1 |
| 10 | 0 | - | - | - | - | - | 98% / 2% / 0% / 0% | 0.0 / 0.0 |
| 11 | 177 | other 55%, strike 36%, shot 5%, floor 4% | kind,x,y,sighter 55%, bulwark 10%, brute 10%, skulker 8%, scout 5% | 34% | 0% | bulwark 28%, spitter 17%, relay 16%, scout 16% | 75% / 20% / 5% / 0% | 1.3 / 1.8 |
| 12 | 106 | strike 100% | skulker 30%, scout 27%, brute 19%, mite 16%, ram 8% | 38% | 0% | mite 42%, scout 31%, skulker 27% | 83% / 14% / 2% / 1% | 1.5 / 2.8 |
| 13 | 136 | strike 100% | brute 47%, skulker 38%, scout 15% | 43% | 0% | brute 55%, skulker 45% | 56% / 41% / 3% / 0% | 1.4 / 2.0 |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 18% | 46% | 6% | 0.0 |
| 2 | 15% | 46% | 9% | 0.4 |
| 3 | 13% | 44% | 13% | 2.6 |
| 4 | 10% | 47% | 11% | 2.9 |
| 5 | 71% | 0% | 0% | 0.0 |
| 6 | 10% | 16% | 1% | 0.0 |
| 7 | 9% | 16% | 3% | 0.0 |
| 8 | 8% | 18% | 3% | 0.0 |
| 9 | 11% | 15% | 2% | 0.0 |
| 10 | 49% | 6% | 0% | 0.0 |
| 11 | 7% | 9% | 2% | 0.0 |
| 12 | 14% | 9% | 1% | 0.0 |
| 13 | 17% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 4%, melee 2%, aux 0% |
| 3 | 1.9 | rifle 95%, shotgun 5% | rifle 86%, shotgun 10%, melee 4%, aux 0% |
| 4 | 3.5 | rifle 91%, shotgun 9% | rifle 77%, shotgun 19%, melee 4%, aux 0% |
| 5 | 3.6 | rifle 93%, shotgun 7% | - |
| 6 | 2.3 | rifle 97%, shotgun 3% | rifle 89%, shotgun 7%, aux 2%, melee 2% |
| 7 | 6.9 | rifle 90%, shotgun 10% | rifle 72%, shotgun 21%, melee 5%, aux 2% |
| 8 | 6.4 | rifle 90%, shotgun 10% | rifle 70%, shotgun 24%, melee 6%, aux 0% |
| 9 | 5.3 | rifle 85%, shotgun 15% | rifle 56%, shotgun 27%, melee 12%, aux 5% |
| 10 | 6.3 | rifle 95%, shotgun 5% | - |
| 11 | 5.0 | rifle 94%, shotgun 6% | rifle 78%, shotgun 17%, melee 3%, aux 2% |
| 12 | 3.0 | rifle 92%, shotgun 8% | rifle 71%, shotgun 21%, melee 8% |
| 13 | 3.0 | rifle 79%, shotgun 21% | rifle 71%, shotgun 24%, melee 6% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | - |
| 6 | brute 27%, scout 26%, spitter 20%, skulker 12%, seeder 7%, bulwark 4%, relay 3% |
| 7 | scout 41%, ram 16%, brute 11%, skulker 10%, spitter 9%, relay 5%, bulwark 5%, seeder 3% |
| 8 | brute 21%, skulker 19%, spitter 19%, scout 14%, bulwark 11%, relay 9%, seeder 7% |
| 9 | mite 43%, skulker 18%, brute 10%, scout 10%, spitter 6%, bulwark 5%, relay 5%, seeder 4% |
| 10 | - |
| 11 | spitter 24%, scout 17%, brute 15%, sighter 10%, seeder 10%, skulker 9%, bulwark 7%, relay 7% |
| 12 | skulker 20%, scout 17%, brute 16%, mite 12%, spitter 11%, relay 7%, bulwark 7%, seeder 5%, arrestor 4% |
| 13 | mite 43%, skulker 14%, spitter 11%, scout 8%, bulwark 5%, relay 5%, seeder 5%, brute 5%, arrestor 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| disruptor | 465 | 106 | 16 |
| burstChamber | 446 | 117 | 24 |
| ablativePlates | 446 | 120 | 10 |
| reservoirMesh | 446 | 112 | 9 |
| reverbChamber | 444 | 118 | 14 |
| kitingProtocol | 432 | 91 | 11 |
| nanosplice | 430 | 100 | 30 |
| glassChamber | 424 | 117 | 18 |
| slipstreamBaffles | 419 | 111 | 14 |
| shotgun | 170 | 0 | 0 |
