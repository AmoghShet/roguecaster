# Measurement: melee-full-reach

300 seeded runs from seed 1. Options: max-wave 15, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game, pace game, melee game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.64 (standard error 0.12), median 5, middle half 5 to 7, range 1 to 13.
- Share of runs entering wave: 2: 99%, 3: 96%, 4: 89%, 5: 81%, 6: 29%, 7: 27%, 8: 19%, 10: 4%, 12: 2%, 15: 0%, 20: 0%.
- Run length: median 165 s, middle half 142 to 247 s. Share of all play time spent in waves 1 and 2: 25%.
- What dealt the last blow: riser 52%, scout 19%, brute 14%, skulker 6%, bulwark 4%, spitter 3%, ram 1%, kind,x,y,sighter 1%.
- Where the last blow came from: out of view, unmarked 41%, out of view, marked 29%, in view 28%, underfoot 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 84%. Different socket sets at the end: 39 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 22.9 | 100% | 100% (84% to 100%) | 3.2 / 7.5 | 0.0 |
| 2 | 297 | 8 | 8 | 3 | 0.0 | 26.5 | 100% | 100% (81% to 100%) | 2.9 / 7.5 | 0.0 |
| 3 | 289 | 23 | 10 | 4 | 0.0 | 32.9 | 99% | 100% (82% to 100%) | 3.1 / 7.8 | 0.0 |
| 4 | 266 | 23 | 11 | 5 | 0.0 | 43.4 | 100% | 100% (87% to 100%) | 7.9 / 16.7 | 0.0 |
| 5 | 243 | 156 | 0 | 0 | 0.0 | 65.3 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 6 | 87 | 5 | 14 | 6 | 1.0 | 40.6 | 100% | 100% (94% to 100%) | 4.6 / 15.8 | 0.0 |
| 7 | 82 | 26 | 15 | 6 | 2.0 | 48.2 | 100% | 100% (89% to 100%) | 7.0 / 15.5 | 0.0 |
| 8 | 56 | 15 | 16 | 6 | 2.0 | 57.2 | 100% | 100% (93% to 100%) | 9.4 / 20.2 | 0.0 |
| 9 | 41 | 29 | 28 | 7 | 3.0 | 54.8 | 100% | 99% (60% to 100%) | 4.9 / 9.9 | 0.0 |
| 10 | 12 | 0 | 0 | 0 | 0.0 | 53.3 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 12 | 7 | 20 | 8 | 4.0 | 56.7 | 100% | 100% (100% to 100%) | 2.3 / 11.0 | 0.0 |
| 12 | 5 | 4 | 25 | 8 | 4.0 | 67.3 | 100% | 100% (100% to 100%) | 0.9 / 0.9 | 0.0 |
| 13 | 1 | 1 | 26 | 7 | 5.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 57% / 28% | 14% / 59% / 26% | 11% / 54% / 35% | 6% | 3.4 |
| 2 | 562 | 18% / 49% / 33% | 14% / 59% / 27% | 16% / 58% / 26% | 11% / 55% / 34% | 5% | 3.5 |
| 3 | 730 | 23% / 50% / 27% | 15% / 58% / 27% | 19% / 57% / 24% | 14% / 54% / 32% | 5% | 3.4 |
| 4 | 724 | 23% / 50% / 27% | 18% / 58% / 24% | 24% / 56% / 21% | 15% / 57% / 28% | 7% | 3.3 |
| 5 | 1102 | 15% / 40% / 45% | 6% / 81% / 13% | - / - / - | - / - / - | 5% | - |
| 6 | 1356 | 12% / 39% / 49% | 6% / 40% / 54% | 6% / 35% / 59% | 3% / 23% / 74% | 4% | 4.9 |
| 7 | 1427 | 12% / 37% / 51% | 17% / 48% / 35% | 18% / 48% / 34% | 9% / 41% / 51% | 3% | 3.8 |
| 8 | 1528 | 12% / 38% / 51% | 11% / 54% / 35% | 10% / 55% / 36% | 7% / 33% / 59% | 3% | 4.1 |
| 9 | 1596 | 11% / 37% / 52% | 16% / 62% / 22% | 16% / 59% / 25% | 8% / 42% / 50% | 2% | 3.3 |
| 10 | 1959 | 9% / 34% / 57% | 3% / 44% / 53% | - / - / - | - / - / - | 7% | - |
| 11 | 2293 | 8% / 34% / 58% | 0% / 65% / 35% | 0% / 70% / 30% | 0% / 27% / 73% | 2% | 4.7 |
| 12 | 2314 | 8% / 33% / 59% | 9% / 56% / 35% | 11% / 50% / 39% | 0% / 34% / 66% | 1% | 3.4 |
| 13 | 2236 | 6% / 28% / 66% | 0% / 19% / 81% | 0% / 20% / 80% | 0% / 20% / 80% | 1% | 2.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 34% | 70% | - | - | Foundry 100% | Foundry 100% | - |
| 6 | 4% | 0% | 0% | 0% | Foundry 84%, Quench Hall 16% | Foundry 100% | Foundry 100% |
| 7 | 5% | 0% | 0% | 0% | Foundry 79%, Quench Hall 21% | Foundry 97%, Quench Hall 3% | Foundry 99%, Quench Hall 1% |
| 8 | 5% | 4% | 5% | 5% | Foundry 78%, Quench Hall 22% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 9 | 2% | 0% | 0% | 0% | Foundry 76%, Quench Hall 24% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 10 | 19% | 55% | - | - | Foundry 61%, Quench Hall 39% | Foundry 30%, Quench Hall 70% | - |
| 11 | 4% | 0% | 0% | 0% | Foundry 54%, Quench Hall 35%, Slag Deep 11% | Foundry 2%, Quench Hall 98% | Foundry 1%, Quench Hall 99% |
| 12 | 3% | 0% | 0% | 0% | Foundry 52%, Quench Hall 34%, Slag Deep 14% | Foundry 17%, Quench Hall 83% | Foundry 15%, Quench Hall 85% |
| 13 | 3% | 0% | 0% | 0% | Foundry 45%, Quench Hall 37%, Slag Deep 18% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 | Melee in reach: while any / most in the wave (mean) |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 72%, scout 28% | 75% | 2% | brute 75%, scout 25% | 92% / 7% / 1% / 0% | 1.1 / 0.8 |
| 2 | 18 | strike 89%, shot 11% | brute 64%, scout 25%, spitter 11% | 68% | 4% | brute 69%, scout 26%, spitter 4% | 91% / 8% / 1% / 0% | 1.1 / 0.9 |
| 3 | 39 | strike 91%, shot 9% | brute 53%, scout 28%, skulker 10%, spitter 9% | 62% | 4% | brute 59%, scout 31%, spitter 6%, skulker 4% | 91% / 8% / 1% / 0% | 1.2 / 1.2 |
| 4 | 43 | strike 93%, shot 7% | brute 45%, scout 24%, skulker 14%, relay 11%, spitter 7% | 58% | 4% | brute 49%, scout 28%, relay 16%, skulker 4% | 91% / 8% / 1% / 0% | 1.1 / 1.2 |
| 5 | 180 | strike 100% | riser 100% | 89% | 77% | riser 100% | 93% / 7% / 0% / 0% | 0.0 / 0.0 |
| 6 | 20 | strike 74%, shot 20%, floor 6% | brute 32%, spitter 20%, bulwark 15%, skulker 11%, scout 8% | 45% | 8% | brute 43%, relay 15%, spitter 15%, bulwark 12% | 92% / 7% / 1% / 0% | 1.1 / 0.8 |
| 7 | 88 | strike 86%, floor 8%, shot 7% | scout 31%, bulwark 16%, brute 15%, skulker 10%, ram 10% | 46% | 2% | scout 38%, brute 18%, bulwark 13%, skulker 11% | 82% / 15% / 3% / 0% | 1.4 / 2.9 |
| 8 | 91 | strike 80%, floor 10%, shot 9% | skulker 27%, bulwark 23%, brute 14%, scout 12%, pod:seeder 10% | 35% | 3% | skulker 29%, brute 22%, bulwark 17%, scout 15% | 86% / 12% / 2% / 0% | 1.2 / 1.5 |
| 9 | 108 | strike 81%, shot 10%, floor 10% | skulker 28%, brute 17%, bulwark 15%, scout 14%, spitter 10% | 39% | 2% | skulker 29%, scout 24%, brute 20%, bulwark 11% | 83% / 13% / 3% / 0% | 1.5 / 2.5 |
| 10 | 0 | strike 75%, shot 25% | blackheat 75%, spitter 25% | 0% | 0% | - | 98% / 2% / 0% / 0% | 0.0 / 0.0 |
| 11 | 138 | other 62%, strike 24%, shot 9%, floor 5% | kind,x,y,sighter 62%, spitter 9%, skulker 8%, scout 6%, bulwark 6% | 40% | 7% | spitter 35%, bulwark 29%, skulker 21%, scout 16% | 78% / 20% / 3% / 0% | 1.3 / 1.2 |
| 12 | 85 | strike 81%, shot 13%, floor 5% | skulker 42%, brute 26%, spitter 13%, scout 8%, pod:seeder 5% | 30% | 0% | skulker 56%, brute 23%, spitter 16%, mite 6% | 72% / 22% / 6% / 1% | 1.5 / 3.2 |
| 13 | 104 | strike 100% | skulker 50%, brute 31%, scout 19% | 75% | 0% | brute 41%, skulker 33%, scout 26% | 66% / 31% / 4% / 0% | 2.8 / 5.0 |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 18% | 46% | 6% | 0.0 |
| 2 | 15% | 46% | 11% | 1.1 |
| 3 | 13% | 45% | 13% | 3.2 |
| 4 | 10% | 48% | 10% | 2.9 |
| 5 | 69% | 0% | 0% | 0.0 |
| 6 | 10% | 19% | 2% | 0.0 |
| 7 | 10% | 19% | 3% | 0.0 |
| 8 | 8% | 21% | 3% | 0.0 |
| 9 | 11% | 13% | 4% | 0.0 |
| 10 | 54% | 3% | 0% | 0.0 |
| 11 | 8% | 6% | 1% | 0.0 |
| 12 | 12% | 3% | 0% | 0.0 |
| 13 | 19% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.5 | rifle 98%, shotgun 2% | rifle 95%, shotgun 4%, melee 2%, aux 0% |
| 3 | 1.7 | rifle 95%, shotgun 5% | rifle 87%, shotgun 10%, melee 3%, aux 0% |
| 4 | 3.2 | rifle 92%, shotgun 8% | rifle 79%, shotgun 17%, melee 4%, aux 0% |
| 5 | 4.2 | rifle 93%, shotgun 7% | - |
| 6 | 2.3 | rifle 97%, shotgun 3% | rifle 91%, shotgun 7%, melee 2%, aux 1% |
| 7 | 5.9 | rifle 89%, shotgun 11% | rifle 71%, shotgun 22%, melee 5%, aux 1% |
| 8 | 7.0 | rifle 91%, shotgun 9% | rifle 77%, shotgun 19%, melee 3%, aux 1% |
| 9 | 6.7 | rifle 85%, shotgun 15% | rifle 62%, shotgun 23%, melee 13%, aux 3% |
| 10 | 6.7 | rifle 94%, shotgun 6% | - |
| 11 | 3.3 | rifle 97%, shotgun 3% | rifle 86%, shotgun 10%, melee 3%, aux 1% |
| 12 | 2.8 | rifle 89%, shotgun 11% | rifle 68%, shotgun 21%, melee 11% |
| 13 | 0.0 | rifle 100% | rifle 80%, melee 20% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 38%, spitter 12% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 10% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | - |
| 6 | brute 28%, scout 25%, spitter 20%, skulker 13%, seeder 7%, bulwark 4%, relay 3% |
| 7 | scout 40%, ram 17%, brute 11%, spitter 9%, skulker 9%, relay 5%, bulwark 5%, seeder 3% |
| 8 | skulker 22%, brute 20%, scout 18%, spitter 16%, bulwark 9%, relay 8%, seeder 7% |
| 9 | mite 43%, skulker 18%, scout 10%, brute 8%, spitter 7%, relay 5%, seeder 5%, bulwark 4% |
| 10 | - |
| 11 | spitter 24%, brute 18%, scout 17%, skulker 10%, sighter 9%, seeder 8%, bulwark 7%, relay 7% |
| 12 | mite 22%, skulker 17%, scout 17%, brute 15%, spitter 10%, bulwark 6%, relay 5%, seeder 3%, arrestor 3% |
| 13 | brute 31%, scout 23%, spitter 15%, skulker 12%, relay 8%, bulwark 8%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 473 | 101 | 13 |
| glassChamber | 466 | 128 | 15 |
| burstChamber | 463 | 118 | 16 |
| nanosplice | 457 | 120 | 38 |
| reservoirMesh | 443 | 97 | 5 |
| disruptor | 440 | 101 | 13 |
| kitingProtocol | 430 | 87 | 10 |
| ablativePlates | 423 | 119 | 9 |
| reverbChamber | 415 | 104 | 22 |
| shotgun | 163 | 0 | 0 |
