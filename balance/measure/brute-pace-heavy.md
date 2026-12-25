# Measurement: brute-pace-heavy

300 seeded runs from seed 1. Options: max-wave 15, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game, pace game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.64 (standard error 0.12), median 5, middle half 5 to 6, range 1 to 13.
- Share of runs entering wave: 2: 99%, 3: 98%, 4: 92%, 5: 85%, 6: 25%, 7: 24%, 8: 16%, 10: 5%, 12: 4%, 15: 0%, 20: 0%.
- Run length: median 165 s, middle half 146 to 217 s. Share of all play time spent in waves 1 and 2: 25%.
- What dealt the last blow: riser 59%, brute 13%, scout 12%, skulker 6%, bulwark 4%, pod:seeder 2%, spitter 2%, kind,x,y,sighter 1%.
- Where the last blow came from: out of view, unmarked 46%, in view 33%, out of view, marked 18%, underfoot 3%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 90%. Different socket sets at the end: 37 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 22.8 | 100% | 100% (84% to 100%) | 3.3 / 7.6 | 0.0 |
| 2 | 297 | 2 | 8 | 3 | 0.0 | 27.2 | 100% | 100% (75% to 100%) | 2.7 / 7.4 | 0.0 |
| 3 | 295 | 18 | 10 | 4 | 0.0 | 33.0 | 99% | 100% (84% to 100%) | 3.1 / 7.7 | 0.0 |
| 4 | 277 | 23 | 11 | 5 | 0.0 | 43.3 | 100% | 100% (87% to 100%) | 7.8 / 15.7 | 0.0 |
| 5 | 254 | 178 | 0 | 0 | 0.0 | 64.9 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 6 | 76 | 5 | 14 | 6 | 1.0 | 39.8 | 100% | 100% (94% to 100%) | 4.1 / 14.9 | 0.0 |
| 7 | 71 | 22 | 15 | 6 | 2.0 | 49.5 | 100% | 100% (98% to 100%) | 9.8 / 19.3 | 0.0 |
| 8 | 49 | 17 | 16 | 6 | 2.0 | 58.4 | 100% | 94% (72% to 100%) | 11.0 / 21.1 | 0.0 |
| 9 | 32 | 18 | 28 | 7 | 3.0 | 61.4 | 100% | 95% (80% to 100%) | 6.6 / 19.7 | 0.0 |
| 10 | 14 | 0 | 0 | 0 | 0.0 | 50.7 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 14 | 3 | 20 | 8 | 4.0 | 65.6 | 100% | 100% (94% to 100%) | 3.3 / 22.8 | 0.0 |
| 12 | 11 | 9 | 23 | 8 | 4.0 | 78.2 | 100% | 96% (94% to 98%) | 18.7 / 20.8 | 0.0 |
| 13 | 2 | 2 | 31 | 9 | 5.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 14% / 60% / 26% | 11% / 55% / 34% | 6% | 3.4 |
| 2 | 560 | 18% / 49% / 33% | 15% / 60% / 25% | 18% / 58% / 24% | 12% / 55% / 33% | 6% | 3.4 |
| 3 | 730 | 23% / 50% / 27% | 15% / 58% / 27% | 20% / 57% / 23% | 13% / 53% / 34% | 5% | 3.3 |
| 4 | 740 | 23% / 50% / 27% | 17% / 58% / 25% | 24% / 57% / 20% | 16% / 55% / 29% | 7% | 3.3 |
| 5 | 1120 | 15% / 40% / 45% | 6% / 77% / 17% | - / - / - | - / - / - | 5% | - |
| 6 | 1335 | 12% / 38% / 50% | 5% / 41% / 53% | 4% / 36% / 60% | 3% / 23% / 74% | 3% | 5.0 |
| 7 | 1401 | 12% / 37% / 51% | 14% / 52% / 34% | 14% / 53% / 32% | 7% / 37% / 56% | 3% | 3.7 |
| 8 | 1553 | 12% / 38% / 50% | 15% / 55% / 30% | 17% / 53% / 30% | 9% / 41% / 51% | 3% | 3.8 |
| 9 | 1594 | 12% / 37% / 51% | 22% / 60% / 18% | 24% / 62% / 14% | 13% / 55% / 32% | 2% | 2.8 |
| 10 | 1948 | 9% / 34% / 57% | 5% / 58% / 38% | - / - / - | - / - / - | 5% | - |
| 11 | 2290 | 8% / 34% / 58% | 1% / 59% / 40% | 0% / 60% / 40% | 0% / 27% / 73% | 3% | 4.8 |
| 12 | 2350 | 8% / 33% / 60% | 2% / 49% / 48% | 4% / 48% / 48% | 1% / 26% / 73% | 1% | 4.0 |
| 13 | 2498 | 8% / 31% / 61% | 9% / 60% / 30% | 24% / 46% / 30% | 4% / 65% / 30% | 2% | 2.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 3% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 34% | 69% | - | - | Foundry 100% | Foundry 100% | - |
| 6 | 4% | 0% | 0% | 0% | Foundry 84%, Quench Hall 16% | Foundry 100% | Foundry 100% |
| 7 | 5% | 0% | 0% | 0% | Foundry 79%, Quench Hall 21% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 8 | 5% | 5% | 6% | 7% | Foundry 78%, Quench Hall 22% | Foundry 95%, Quench Hall 5% | Foundry 94%, Quench Hall 6% |
| 9 | 2% | 0% | 0% | 0% | Foundry 76%, Quench Hall 24% | Foundry 97%, Quench Hall 3% | Foundry 95%, Quench Hall 5% |
| 10 | 19% | 61% | - | - | Foundry 61%, Quench Hall 39% | Foundry 23%, Quench Hall 77% | - |
| 11 | 4% | 0% | 0% | 0% | Foundry 54%, Quench Hall 35%, Slag Deep 11% | Foundry 4%, Quench Hall 96% | Foundry 1%, Quench Hall 99% |
| 12 | 3% | 0% | 0% | 0% | Foundry 52%, Quench Hall 34%, Slag Deep 14% | Foundry 19%, Quench Hall 81% | Foundry 11%, Quench Hall 89% |
| 13 | 3% | 0% | 0% | 0% | Foundry 49%, Quench Hall 35%, Slag Deep 16% | Foundry 34%, Quench Hall 66% | Foundry 54%, Quench Hall 46% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 77%, scout 23% | 81% | 2% | brute 79%, scout 21% | 93% / 7% / 1% / 0% |
| 2 | 18 | strike 91%, shot 9% | brute 71%, scout 19%, spitter 9% | 72% | 4% | brute 77%, scout 20%, spitter 3% | 91% / 8% / 1% / 0% |
| 3 | 32 | strike 92%, shot 8% | brute 53%, scout 27%, skulker 12%, spitter 8% | 63% | 4% | brute 64%, scout 28%, spitter 4%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 43 | strike 93%, shot 7% | brute 50%, scout 22%, skulker 12%, relay 10%, spitter 7% | 60% | 4% | brute 57%, scout 24%, relay 13%, skulker 3% | 91% / 9% / 1% / 0% |
| 5 | 180 | strike 100% | riser 100% | 87% | 75% | riser 100% | 93% / 7% / 0% / 0% |
| 6 | 17 | strike 71%, shot 20%, floor 9% | brute 37%, spitter 20%, bulwark 13%, skulker 11%, pod:seeder 9% | 48% | 7% | brute 54%, spitter 16%, relay 13%, skulker 11% | 91% / 8% / 1% / 0% |
| 7 | 73 | strike 85%, floor 8%, shot 7% | scout 35%, skulker 14%, bulwark 11%, brute 10%, ram 10% | 46% | 2% | scout 44%, skulker 12%, bulwark 12%, relay 10% | 83% / 15% / 3% / 0% |
| 8 | 112 | strike 81%, floor 13%, shot 7% | bulwark 28%, skulker 20%, scout 13%, brute 13%, pod:seeder 13% | 39% | 1% | bulwark 22%, skulker 20%, scout 18%, brute 17% | 86% / 12% / 2% / 0% |
| 9 | 122 | strike 84%, floor 11%, shot 5% | skulker 35%, scout 16%, bulwark 14%, pod:seeder 11%, brute 9% | 36% | 2% | scout 33%, skulker 23%, relay 12%, brute 10% | 84% / 13% / 3% / 0% |
| 10 | 0 | strike 100% | blackheat 100% | 0% | 0% | - | 98% / 2% / 0% / 0% |
| 11 | 158 | other 67%, strike 24%, shot 7%, floor 1% | kind,x,y,sighter 67%, skulker 7%, spitter 7%, bulwark 7%, scout 6% | 31% | 9% | brute 27%, scout 26%, skulker 22%, spitter 19% | 83% / 15% / 2% / 0% |
| 12 | 108 | strike 87%, shot 7%, floor 5% | skulker 30%, scout 21%, brute 19%, bulwark 15%, spitter 7% | 34% | 0% | skulker 38%, brute 33%, scout 16%, bulwark 9% | 78% / 18% / 3% / 1% |
| 13 | 214 | strike 91%, shot 8%, floor 1% | skulker 37%, bulwark 25%, brute 12%, scout 10%, spitter 8% | 30% | 0% | skulker 45%, bulwark 28%, spitter 10%, scout 9% | 79% / 17% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 18% | 46% | 6% | 0.0 |
| 2 | 15% | 45% | 10% | 1.6 |
| 3 | 12% | 44% | 12% | 2.8 |
| 4 | 10% | 46% | 11% | 2.9 |
| 5 | 70% | 0% | 0% | 0.0 |
| 6 | 10% | 19% | 2% | 0.0 |
| 7 | 9% | 21% | 2% | 0.0 |
| 8 | 8% | 24% | 3% | 0.2 |
| 9 | 9% | 22% | 4% | 0.8 |
| 10 | 48% | 6% | 0% | 0.0 |
| 11 | 6% | 12% | 1% | 0.1 |
| 12 | 11% | 12% | 0% | 0.0 |
| 13 | 6% | 7% | 1% | 0.5 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 97%, shotgun 3% | rifle 92%, shotgun 6%, melee 2%, aux 0% |
| 3 | 2.0 | rifle 95%, shotgun 5% | rifle 85%, shotgun 11%, melee 4%, aux 0% |
| 4 | 3.3 | rifle 92%, shotgun 8% | rifle 80%, shotgun 16%, melee 3%, aux 1% |
| 5 | 3.5 | rifle 93%, shotgun 7% | - |
| 6 | 2.2 | rifle 97%, shotgun 3% | rifle 91%, shotgun 6%, aux 2%, melee 1% |
| 7 | 5.8 | rifle 91%, shotgun 9% | rifle 73%, shotgun 20%, melee 5%, aux 2% |
| 8 | 6.5 | rifle 91%, shotgun 9% | rifle 73%, shotgun 22%, melee 4%, aux 1% |
| 9 | 8.0 | rifle 81%, shotgun 19% | rifle 53%, shotgun 30%, melee 14%, aux 3% |
| 10 | 5.4 | rifle 95%, shotgun 5% | - |
| 11 | 5.4 | rifle 95%, shotgun 5% | rifle 84%, shotgun 12%, melee 2%, aux 1% |
| 12 | 4.6 | rifle 92%, shotgun 8% | rifle 72%, shotgun 21%, melee 7% |
| 13 | 14.5 | rifle 81%, shotgun 19% | shotgun 50%, rifle 37%, melee 13% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 36%, spitter 13% |
| 3 | brute 46%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 42%, scout 32%, skulker 10%, relay 9%, spitter 7% |
| 5 | - |
| 6 | brute 27%, scout 26%, spitter 20%, skulker 12%, seeder 7%, relay 4%, bulwark 3% |
| 7 | scout 40%, ram 16%, brute 11%, skulker 11%, spitter 8%, relay 6%, bulwark 5%, seeder 3% |
| 8 | brute 23%, skulker 19%, spitter 16%, scout 16%, relay 9%, bulwark 9%, seeder 8% |
| 9 | mite 44%, skulker 18%, brute 9%, scout 9%, spitter 6%, relay 5%, bulwark 5%, seeder 4% |
| 10 | - |
| 11 | spitter 23%, scout 17%, brute 15%, skulker 11%, sighter 10%, seeder 9%, bulwark 8%, relay 7% |
| 12 | brute 24%, scout 18%, skulker 16%, spitter 10%, bulwark 8%, relay 6%, seeder 6%, mite 6%, arrestor 4% |
| 13 | mite 26%, brute 16%, scout 15%, skulker 11%, bulwark 8%, spitter 8%, relay 7%, seeder 5%, arrestor 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 460 | 101 | 22 |
| reservoirMesh | 457 | 115 | 7 |
| disruptor | 455 | 103 | 17 |
| reverbChamber | 454 | 120 | 14 |
| glassChamber | 447 | 115 | 14 |
| burstChamber | 440 | 107 | 18 |
| kitingProtocol | 438 | 109 | 8 |
| slipstreamBaffles | 432 | 97 | 14 |
| ablativePlates | 430 | 110 | 5 |
| shotgun | 163 | 0 | 0 |
