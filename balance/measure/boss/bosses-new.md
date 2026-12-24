# Measurement: boss/bosses-new

400 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.46 (standard error 0.10), median 5, middle half 5 to 6, range 1 to 14.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 90%, 5: 81%, 6: 26%, 7: 23%, 8: 18%, 10: 2%, 12: 1%, 15: 0%, 20: 0%.
- Run length: median 149 s, middle half 124 to 189 s. Share of all play time spent in waves 1 and 2: 27%.
- What dealt the last blow: riser 55%, brute 18%, scout 13%, skulker 6%, bulwark 3%, pod:seeder 2%, spitter 2%, ram 1%.
- Where the last blow came from: out of view, unmarked 47%, in view 33%, out of view, marked 18%, underfoot 2%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 86%. Different socket sets at the end: 40 in 400 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 400 | 4 | 6 | 2 | 0.0 | 20.6 | 100% | 100% (87% to 100%) | 2.7 / 6.4 | 0.0 |
| 2 | 396 | 15 | 8 | 3 | 0.0 | 24.7 | 100% | 100% (85% to 100%) | 2.4 / 6.9 | 0.0 |
| 3 | 381 | 22 | 10 | 4 | 0.0 | 29.8 | 100% | 100% (87% to 100%) | 2.8 / 7.4 | 0.0 |
| 4 | 359 | 37 | 11 | 5 | 0.0 | 41.7 | 100% | 100% (88% to 100%) | 8.3 / 16.4 | 0.0 |
| 5 | 322 | 220 | 0 | 0 | 0.0 | 45.1 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 6 | 102 | 11 | 14 | 6 | 1.0 | 38.9 | 100% | 100% (100% to 100%) | 4.7 / 15.7 | 0.0 |
| 7 | 91 | 21 | 15 | 6 | 2.0 | 46.4 | 100% | 100% (88% to 100%) | 6.1 / 14.9 | 0.0 |
| 8 | 70 | 29 | 16 | 6 | 2.0 | 57.6 | 100% | 100% (91% to 100%) | 8.1 / 15.1 | 0.0 |
| 9 | 41 | 33 | 28 | 7 | 3.0 | 62.8 | 100% | 99% (89% to 100%) | 14.2 / 23.1 | 0.0 |
| 10 | 8 | 0 | 0 | 0 | 0.0 | 41.0 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 8 | 4 | 20 | 8 | 4.0 | 65.3 | 100% | 98% (96% to 100%) | 5.9 / 14.1 | 0.0 |
| 12 | 4 | 3 | 24 | 8 | 4.0 | 112.2 | 100% | 100% (100% to 100%) | 20.9 / 20.9 | 0.0 |
| 13 | 1 | 0 | 26 | 9 | 5.0 | 59.5 | 100% | 79% (79% to 79%) | 1.6 / 1.6 | 0.0 |
| 14 | 1 | 1 | 27 | 9 | 5.0 | - | 97% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 448 | 16% / 50% / 34% | 15% / 57% / 28% | 17% / 58% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 559 | 18% / 49% / 33% | 16% / 58% / 26% | 17% / 57% / 27% | 12% / 56% / 33% | 5% | 3.5 |
| 3 | 733 | 23% / 50% / 27% | 16% / 58% / 26% | 21% / 57% / 23% | 13% / 55% / 32% | 4% | 3.2 |
| 4 | 730 | 23% / 50% / 27% | 19% / 58% / 23% | 24% / 56% / 20% | 17% / 54% / 29% | 7% | 3.2 |
| 5 | 1274 | 13% / 39% / 48% | 0% / 23% / 77% | - / - / - | - / - / - | 2% | - |
| 6 | 1334 | 12% / 39% / 49% | 4% / 42% / 54% | 3% / 40% / 57% | 3% / 20% / 77% | 3% | 5.0 |
| 7 | 1411 | 11% / 37% / 51% | 11% / 53% / 37% | 10% / 55% / 35% | 8% / 34% / 58% | 3% | 3.9 |
| 8 | 1510 | 12% / 38% / 51% | 12% / 58% / 31% | 13% / 61% / 26% | 6% / 38% / 56% | 3% | 3.9 |
| 9 | 1589 | 11% / 37% / 51% | 15% / 64% / 21% | 17% / 59% / 24% | 9% / 46% / 46% | 2% | 3.3 |
| 10 | 2185 | 8% / 34% / 57% | 0% / 69% / 31% | - / - / - | - / - / - | 2% | - |
| 11 | 2356 | 8% / 34% / 58% | 1% / 64% / 35% | 1% / 62% / 37% | 1% / 19% / 80% | 2% | 4.7 |
| 12 | 2480 | 8% / 33% / 59% | 2% / 62% / 36% | 0% / 70% / 30% | 0% / 30% / 70% | 2% | 4.2 |
| 13 | 2575 | 8% / 32% / 60% | 0% / 80% / 20% | 0% / 81% / 19% | 0% / 38% / 62% | 3% | 4.0 |
| 14 | 2721 | 7% / 32% / 60% | 0% / 76% / 24% | 0% / 100% / 0% | 0% / 50% / 50% | 0% | 2.6 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 3% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 0% | 0% | - | - | Foundry 57%, Quench Hall 43% | Quench Hall 100% | - |
| 6 | 4% | 0% | 0% | 0% | Foundry 55%, Quench Hall 45% | Foundry 13%, Quench Hall 87% | Foundry 7%, Quench Hall 93% |
| 7 | 5% | 0% | 0% | 0% | Foundry 52%, Quench Hall 48% | Foundry 37%, Quench Hall 63% | Foundry 29%, Quench Hall 71% |
| 8 | 5% | 3% | 2% | 2% | Foundry 53%, Quench Hall 47% | Foundry 43%, Quench Hall 57% | Foundry 34%, Quench Hall 66% |
| 9 | 2% | 0% | 0% | 0% | Foundry 52%, Quench Hall 48% | Foundry 52%, Quench Hall 48% | Foundry 47%, Quench Hall 53% |
| 10 | 0% | 0% | - | - | Foundry 39%, Quench Hall 53%, Slag Deep 8% | Quench Hall 100% | - |
| 11 | 4% | 0% | 0% | 0% | Foundry 38%, Quench Hall 51%, Slag Deep 11% | Foundry 2%, Quench Hall 98% | Foundry 1%, Quench Hall 99% |
| 12 | 3% | 20% | 18% | 5% | Foundry 38%, Quench Hall 48%, Slag Deep 13% | Foundry 12%, Quench Hall 50%, Slag Deep 37% | Foundry 2%, Quench Hall 61%, Slag Deep 37% |
| 13 | 3% | 0% | 0% | 0% | Foundry 37%, Quench Hall 47%, Slag Deep 16% | Quench Hall 100% | Quench Hall 100% |
| 14 | 4% | 0% | 0% | 0% | Foundry 35%, Quench Hall 49%, Slag Deep 16% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 74% | 2% | brute 72%, scout 28% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 59%, scout 29%, spitter 12% | 71% | 4% | brute 63%, scout 30%, spitter 6% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 90%, shot 10% | brute 52%, scout 24%, skulker 15%, spitter 10% | 54% | 3% | brute 61%, scout 30%, spitter 5%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 39 | strike 95%, shot 5% | brute 46%, scout 25%, skulker 14%, relay 11%, spitter 5% | 57% | 3% | brute 48%, scout 28%, relay 16%, skulker 5% | 91% / 8% / 1% / 0% |
| 5 | 172 | strike 100% | riser 100% | 91% | 80% | riser 100% | 91% / 9% / 0% / 0% |
| 6 | 16 | strike 77%, floor 12%, shot 11% | brute 31%, skulker 16%, scout 16%, pod:seeder 12%, spitter 11% | 43% | 4% | brute 37%, scout 22%, skulker 13%, relay 13% | 92% / 7% / 1% / 0% |
| 7 | 70 | strike 85%, floor 8%, shot 7% | scout 30%, bulwark 16%, brute 14%, ram 10%, skulker 10% | 46% | 2% | scout 35%, brute 16%, bulwark 15%, relay 11% | 83% / 14% / 3% / 0% |
| 8 | 103 | strike 77%, shot 12%, floor 11% | bulwark 24%, skulker 23%, brute 19%, spitter 12%, pod:seeder 11% | 35% | 3% | bulwark 27%, skulker 25%, spitter 15%, brute 14% | 85% / 13% / 2% / 0% |
| 9 | 112 | strike 91%, floor 6%, shot 3% | skulker 43%, brute 17%, scout 14%, bulwark 10%, pod:seeder 6% | 41% | 4% | skulker 51%, brute 18%, scout 16%, bulwark 7% | 81% / 14% / 4% / 1% |
| 10 | 0 | strike 100% | blackheat 100% | 100% | 0% | blackheat 100% | 99% / 1% / 0% / 0% |
| 11 | 161 | other 65%, strike 23%, shot 8%, floor 4% | kind,x,y,sighter 65%, bulwark 14%, spitter 8%, brute 6%, pod:seeder 4% | 22% | 0% | brute 59%, spitter 41% | 75% / 22% / 2% / 1% |
| 12 | 138 | strike 48%, floor 40%, shot 11% | slag 40%, bulwark 14%, brute 12%, spitter 11%, scout 10% | 56% | 8% | skulker 30%, bulwark 28%, brute 25%, spitter 17% | 85% / 11% / 3% / 1% |
| 13 | 196 | strike 47%, other 29%, shot 22%, floor 2% | bulwark 37%, kind,x,y,sighter 29%, spitter 22%, scout 10%, pod:seeder 2% | 0% | 0% | - | 75% / 19% / 6% / 1% |
| 14 | 114 | strike 100% | skulker 71%, brute 29% | 76% | 0% | skulker 62%, brute 38% | 64% / 21% / 12% / 3% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 17% | 42% | 9% | 0.5 |
| 3 | 14% | 40% | 11% | 1.8 |
| 4 | 10% | 45% | 10% | 2.3 |
| 5 | 52% | 0% | 0% | 0.0 |
| 6 | 10% | 19% | 2% | 0.0 |
| 7 | 10% | 17% | 3% | 0.0 |
| 8 | 8% | 19% | 5% | 0.1 |
| 9 | 11% | 17% | 2% | 0.0 |
| 10 | 3% | 11% | 0% | 0.0 |
| 11 | 7% | 7% | 2% | 0.1 |
| 12 | 6% | 19% | 2% | 0.0 |
| 13 | 7% | 5% | 2% | 1.3 |
| 14 | 28% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.6 | rifle 98%, shotgun 2% | rifle 93%, shotgun 4%, melee 2%, aux 0% |
| 3 | 2.0 | rifle 94%, shotgun 6% | rifle 85%, shotgun 11%, melee 4%, aux 0% |
| 4 | 3.6 | rifle 90%, shotgun 10% | rifle 77%, shotgun 19%, melee 3%, aux 0% |
| 5 | 4.8 | rifle 93%, shotgun 7% | - |
| 6 | 1.9 | rifle 97%, shotgun 3% | rifle 91%, shotgun 6%, melee 2%, aux 1% |
| 7 | 5.2 | rifle 92%, shotgun 8% | rifle 78%, shotgun 19%, melee 3%, aux 1% |
| 8 | 4.8 | rifle 93%, shotgun 7% | rifle 80%, shotgun 16%, melee 4%, aux 0% |
| 9 | 4.9 | rifle 86%, shotgun 14% | rifle 62%, shotgun 25%, melee 11%, aux 2% |
| 10 | 6.3 | rifle 98%, shotgun 2% | - |
| 11 | 4.6 | rifle 97%, shotgun 3% | rifle 90%, shotgun 8%, melee 2% |
| 12 | 2.3 | rifle 98%, shotgun 2% | rifle 89%, shotgun 7%, melee 4% |
| 13 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 14 | 0.0 | rifle 100% | rifle 75%, melee 25% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 35%, spitter 13% |
| 3 | brute 46%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | - |
| 6 | brute 30%, scout 25%, spitter 18%, skulker 13%, seeder 7%, relay 4%, bulwark 4% |
| 7 | scout 38%, ram 18%, brute 14%, skulker 9%, spitter 8%, bulwark 5%, relay 5%, seeder 4% |
| 8 | skulker 22%, brute 21%, spitter 17%, scout 14%, bulwark 10%, relay 9%, seeder 7% |
| 9 | mite 43%, skulker 18%, brute 9%, scout 9%, spitter 7%, relay 5%, bulwark 5%, seeder 4% |
| 10 | - |
| 11 | spitter 25%, brute 18%, scout 15%, sighter 9%, seeder 9%, skulker 9%, relay 8%, bulwark 8% |
| 12 | brute 19%, skulker 17%, mite 15%, scout 13%, spitter 13%, bulwark 9%, relay 7%, arrestor 4%, seeder 3% |
| 13 | spitter 27%, scout 23%, skulker 12%, sighter 8%, seeder 8%, relay 8%, brute 8%, bulwark 4%, arrestor 4% |
| 14 | skulker 33%, brute 15%, scout 15%, shade 7%, relay 7%, spitter 7%, bulwark 7%, seeder 4%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| glassChamber | 607 | 162 | 19 |
| kitingProtocol | 597 | 132 | 21 |
| reservoirMesh | 577 | 167 | 9 |
| reverbChamber | 570 | 149 | 22 |
| ablativePlates | 569 | 137 | 9 |
| slipstreamBaffles | 564 | 126 | 12 |
| disruptor | 562 | 135 | 18 |
| nanosplice | 561 | 120 | 32 |
| burstChamber | 533 | 143 | 21 |
| shotgun | 213 | 0 | 0 |
