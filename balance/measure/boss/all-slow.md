# Measurement: boss/all-slow

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 2.4, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 4.57 (standard error 0.12), median 5, middle half 3 to 6, range 1 to 10.
- Share of runs entering wave: 2: 92%, 3: 82%, 4: 68%, 5: 54%, 6: 32%, 7: 16%, 8: 9%, 10: 1%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 131 s, middle half 67 to 203 s. Share of all play time spent in waves 1 and 2: 33%.
- What dealt the last blow: brute 45%, scout 35%, spitter 7%, skulker 6%, bulwark 5%, pod:seeder 3%.
- Where the last blow came from: out of view, marked 55%, in view 42%, underfoot 3%.
- Refits per run: median 4. Different modules offered in a run: median 7. Runs ending with three sockets full: 63%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 24 | 7 | 2 | 0.0 | 23.5 | 100% | 100% (73% to 100%) | 2.8 / 8.3 | 0.0 |
| 2 | 276 | 30 | 8 | 3 | 0.0 | 26.9 | 100% | 100% (73% to 100%) | 2.6 / 7.8 | 0.0 |
| 3 | 246 | 43 | 10 | 4 | 0.0 | 32.2 | 94% | 100% (73% to 100%) | 2.9 / 8.0 | 0.0 |
| 4 | 203 | 42 | 11 | 5 | 0.0 | 45.6 | 100% | 100% (91% to 100%) | 11.6 / 19.9 | 0.0 |
| 5 | 161 | 64 | 12 | 6 | 1.0 | 50.1 | 100% | 100% (83% to 100%) | 11.1 / 18.8 | 0.0 |
| 6 | 97 | 49 | 13 | 6 | 1.0 | 44.2 | 100% | 100% (78% to 100%) | 6.5 / 17.3 | 0.0 |
| 7 | 48 | 22 | 15 | 6 | 2.0 | 54.2 | 100% | 100% (87% to 100%) | 8.3 / 23.9 | 0.0 |
| 8 | 26 | 17 | 16 | 6 | 2.0 | 76.0 | 100% | 90% (66% to 100%) | 9.6 / 21.1 | 0.0 |
| 9 | 9 | 5 | 28 | 7 | 3.0 | 54.5 | 100% | 85% (68% to 100%) | 8.5 / 24.0 | 0.0 |
| 10 | 4 | 4 | 21 | 6 | 4.0 | - | 89% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 16% / 57% / 27% | 21% / 58% / 21% | 12% / 51% / 38% | 5% | 3.0 |
| 2 | 561 | 18% / 49% / 33% | 16% / 57% / 27% | 21% / 57% / 22% | 11% / 52% / 38% | 5% | 3.3 |
| 3 | 719 | 23% / 50% / 27% | 17% / 57% / 26% | 23% / 56% / 20% | 14% / 52% / 35% | 4% | 3.1 |
| 4 | 709 | 23% / 50% / 27% | 21% / 56% / 23% | 26% / 56% / 18% | 18% / 50% / 32% | 6% | 3.1 |
| 5 | 881 | 18% / 47% / 34% | 31% / 55% / 14% | 42% / 49% / 9% | 20% / 59% / 21% | 4% | 2.7 |
| 6 | 934 | 17% / 45% / 37% | 26% / 54% / 19% | 35% / 50% / 15% | 15% / 53% / 32% | 3% | 3.3 |
| 7 | 999 | 16% / 43% / 41% | 25% / 56% / 19% | 33% / 52% / 15% | 15% / 55% / 30% | 2% | 3.1 |
| 8 | 1121 | 16% / 43% / 41% | 20% / 59% / 21% | 25% / 61% / 14% | 14% / 46% / 40% | 2% | 3.0 |
| 9 | 1229 | 15% / 42% / 43% | 28% / 60% / 12% | 33% / 49% / 18% | 26% / 42% / 32% | 3% | 3.6 |
| 10 | 1328 | 13% / 41% / 46% | 6% / 85% / 9% | 0% / 96% / 4% | 2% / 54% / 44% | 1% | 3.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 3% | 6% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 24% | 5% | 8% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 5% | 5% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 6 | 6% | 5% | 8% | 3% | Foundry 77%, Quench Hall 23% | Foundry 85%, Quench Hall 15% | Foundry 81%, Quench Hall 19% |
| 7 | 7% | 8% | 12% | 8% | Foundry 71%, Quench Hall 29% | Foundry 80%, Quench Hall 20% | Foundry 76%, Quench Hall 24% |
| 8 | 7% | 1% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 67%, Quench Hall 33% | Foundry 59%, Quench Hall 41% |
| 9 | 3% | 11% | 11% | 7% | Foundry 68%, Quench Hall 32% | Foundry 66%, Quench Hall 34% | Foundry 65%, Quench Hall 35% |
| 10 | 13% | 0% | 0% | 0% | Foundry 58%, Quench Hall 29%, Slag Deep 13% | Foundry 39%, Quench Hall 61% | Foundry 35%, Quench Hall 65% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 16 | strike 100% | brute 58%, scout 42% | 79% | 2% | brute 57%, scout 43% | 85% / 13% / 2% / 0% |
| 2 | 33 | strike 91%, shot 9% | brute 54%, scout 36%, spitter 9% | 71% | 2% | brute 56%, scout 41%, spitter 2% | 85% / 13% / 2% / 0% |
| 3 | 49 | strike 95%, shot 5% | brute 50%, scout 33%, skulker 12%, spitter 5% | 65% | 2% | brute 54%, scout 38%, skulker 6%, spitter 2% | 84% / 13% / 2% / 0% |
| 4 | 61 | strike 95%, shot 5% | brute 46%, scout 31%, skulker 11%, relay 8%, spitter 5% | 61% | 4% | brute 46%, scout 35%, relay 11%, skulker 7% | 85% / 13% / 2% / 0% |
| 5 | 111 | strike 91%, shot 9% | brute 32%, bulwark 19%, scout 19%, skulker 18%, spitter 9% | 44% | 2% | brute 30%, scout 26%, bulwark 19%, skulker 15% | 83% / 14% / 3% / 0% |
| 6 | 113 | strike 73%, shot 16%, floor 12% | brute 25%, scout 22%, skulker 19%, spitter 16%, pod:seeder 12% | 42% | 2% | scout 37%, brute 29%, skulker 23%, spitter 7% | 82% / 14% / 4% / 0% |
| 7 | 103 | strike 87%, shot 7%, floor 6% | scout 39%, skulker 18%, brute 14%, spitter 7%, pod:seeder 6% | 46% | 1% | scout 48%, brute 15%, skulker 14%, ram 8% | 81% / 15% / 3% / 0% |
| 8 | 125 | strike 82%, shot 12%, floor 6% | brute 28%, bulwark 20%, skulker 19%, scout 13%, spitter 12% | 39% | 2% | brute 30%, skulker 24%, bulwark 20%, scout 14% | 84% / 14% / 2% / 0% |
| 9 | 103 | strike 78%, shot 14%, floor 8% | skulker 31%, spitter 14%, mite 13%, brute 13%, scout 12% | 34% | 0% | mite 32%, skulker 31%, scout 20%, brute 11% | 82% / 14% / 4% / 0% |
| 10 | 169 | strike 87%, floor 13% | scout 42%, skulker 35%, pod:seeder 13%, bulwark 5%, brute 5% | 49% | 4% | scout 47%, skulker 40%, bulwark 12% | 78% / 15% / 7% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 18% | 37% | 7% | 0.0 |
| 2 | 15% | 36% | 10% | 1.8 |
| 3 | 13% | 35% | 11% | 2.2 |
| 4 | 10% | 41% | 11% | 2.4 |
| 5 | 9% | 31% | 10% | 2.0 |
| 6 | 10% | 23% | 6% | 1.0 |
| 7 | 9% | 23% | 6% | 0.5 |
| 8 | 8% | 25% | 8% | 0.6 |
| 9 | 9% | 19% | 3% | 0.0 |
| 10 | 10% | 3% | 2% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 96%, melee 4% |
| 2 | 0.8 | rifle 97%, shotgun 3% | rifle 90%, shotgun 6%, melee 4%, aux 0% |
| 3 | 1.6 | rifle 95%, shotgun 5% | rifle 84%, shotgun 11%, melee 5%, aux 1% |
| 4 | 3.1 | rifle 92%, shotgun 8% | rifle 80%, shotgun 16%, melee 4%, aux 0% |
| 5 | 4.8 | rifle 85%, shotgun 15% | rifle 63%, shotgun 29%, melee 7%, aux 1% |
| 6 | 5.1 | rifle 88%, shotgun 12% | rifle 69%, shotgun 23%, melee 6%, aux 2% |
| 7 | 5.5 | rifle 83%, shotgun 17% | rifle 62%, shotgun 30%, melee 7%, aux 1% |
| 8 | 7.2 | rifle 83%, shotgun 17% | rifle 56%, shotgun 35%, melee 9% |
| 9 | 5.8 | rifle 86%, shotgun 14% | rifle 61%, shotgun 25%, melee 14% |
| 10 | 5.5 | rifle 91%, shotgun 9% | rifle 65%, shotgun 27%, melee 8% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 36%, spitter 13% |
| 3 | brute 46%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 32%, scout 26%, skulker 14%, spitter 13%, bulwark 8%, relay 7% |
| 6 | brute 27%, scout 24%, spitter 21%, skulker 13%, seeder 7%, relay 4%, bulwark 4% |
| 7 | scout 39%, ram 17%, brute 12%, skulker 10%, spitter 9%, relay 7%, bulwark 4%, seeder 2% |
| 8 | brute 22%, skulker 20%, spitter 17%, scout 17%, bulwark 10%, relay 9%, seeder 6% |
| 9 | mite 43%, skulker 18%, brute 10%, spitter 10%, scout 10%, bulwark 4%, relay 3%, seeder 2% |
| 10 | skulker 33%, scout 23%, brute 16%, spitter 9%, relay 6%, bulwark 5%, seeder 5%, ram 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 360 | 100 | 16 |
| glassChamber | 354 | 99 | 14 |
| kitingProtocol | 353 | 81 | 15 |
| reverbChamber | 343 | 102 | 10 |
| slipstreamBaffles | 341 | 74 | 12 |
| reservoirMesh | 341 | 92 | 10 |
| burstChamber | 340 | 105 | 7 |
| disruptor | 331 | 68 | 6 |
| ablativePlates | 329 | 89 | 19 |
| shotgun | 120 | 0 | 0 |
