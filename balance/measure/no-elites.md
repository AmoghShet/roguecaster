# Measurement: no-elites

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.28 (standard error 0.09), median 5, middle half 4 to 6, range 1 to 10.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 86%, 5: 74%, 6: 47%, 7: 23%, 8: 4%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 157 s, middle half 110 to 207 s. Share of all play time spent in waves 1 and 2: 29%.
- What dealt the last blow: brute 40%, scout 27%, skulker 11%, spitter 10%, bulwark 8%, pod:seeder 4%.
- Where the last blow came from: in view 57%, out of view, marked 38%, underfoot 4%, out of view, unmarked 1%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 82%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (82% to 100%) | 2.8 / 7.4 | 0.0 |
| 2 | 297 | 15 | 8 | 3 | 0.0 | 25.2 | 100% | 100% (84% to 100%) | 2.7 / 7.0 | 0.0 |
| 3 | 282 | 25 | 10 | 4 | 0.0 | 30.1 | 100% | 100% (83% to 100%) | 2.8 / 7.0 | 0.0 |
| 4 | 257 | 35 | 11 | 5 | 0.0 | 40.4 | 100% | 94% (79% to 100%) | 8.2 / 18.3 | 0.0 |
| 5 | 222 | 80 | 12 | 6 | 0.0 | 46.3 | 100% | 90% (67% to 100%) | 8.5 / 16.3 | 0.0 |
| 6 | 142 | 72 | 14 | 6 | 0.0 | 44.9 | 95% | 90% (64% to 100%) | 7.9 / 14.9 | 0.0 |
| 7 | 70 | 57 | 16 | 6 | 0.0 | 56.9 | 96% | 75% (48% to 100%) | 9.4 / 18.6 | 0.0 |
| 8 | 13 | 12 | 18 | 7 | 0.0 | 61.5 | 81% | 100% (100% to 100%) | 13.8 / 13.8 | 0.0 |
| 9 | 1 | 0 | 18 | 7 | 0.0 | 68.3 | 100% | 91% (91% to 91%) | 0.4 / 0.4 | 0.0 |
| 10 | 1 | 1 | 22 | 7 | 0.0 | - | 85% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 11% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 14% / 60% / 26% | 15% / 60% / 25% | 12% / 53% / 36% | 5% | 3.4 |
| 3 | 727 | 23% / 50% / 27% | 15% / 60% / 25% | 18% / 60% / 22% | 13% / 54% / 33% | 4% | 3.2 |
| 4 | 715 | 23% / 50% / 27% | 18% / 59% / 23% | 23% / 58% / 19% | 16% / 53% / 31% | 6% | 3.2 |
| 5 | 881 | 18% / 47% / 35% | 26% / 57% / 16% | 35% / 54% / 11% | 19% / 56% / 25% | 4% | 3.1 |
| 6 | 932 | 17% / 45% / 38% | 27% / 56% / 17% | 34% / 53% / 13% | 17% / 54% / 29% | 2% | 3.2 |
| 7 | 1008 | 16% / 43% / 41% | 30% / 57% / 13% | 35% / 56% / 9% | 16% / 58% / 26% | 2% | 2.8 |
| 8 | 1172 | 16% / 44% / 40% | 18% / 64% / 18% | 24% / 59% / 17% | 12% / 46% / 43% | 2% | 3.3 |
| 9 | 1250 | 16% / 43% / 41% | 0% / 80% / 20% | 0% / 78% / 22% | 0% / 28% / 72% | 6% | 4.4 |
| 10 | 1431 | 13% / 42% / 44% | 0% / 66% / 34% | 0% / 56% / 44% | 0% / 44% / 56% | 2% | 4.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 1% | 3% | 1% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 5% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 3% | 3% | Foundry 81%, Quench Hall 19% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 6 | 6% | 2% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 93%, Quench Hall 7% | Foundry 92%, Quench Hall 8% |
| 7 | 7% | 3% | 4% | 3% | Foundry 71%, Quench Hall 29% | Foundry 90%, Quench Hall 10% | Foundry 89%, Quench Hall 11% |
| 8 | 6% | 0% | 0% | 0% | Foundry 71%, Quench Hall 29% | Foundry 61%, Quench Hall 39% | Foundry 60%, Quench Hall 40% |
| 9 | 3% | 26% | 22% | 22% | Foundry 70%, Quench Hall 30% | Quench Hall 100% | Quench Hall 100% |
| 10 | 12% | 0% | 0% | 0% | Foundry 61%, Quench Hall 27%, Slag Deep 13% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 76% | 3% | brute 73%, scout 27% | 93% / 7% / 1% / 0% |
| 2 | 12 | strike 89%, shot 11% | brute 61%, scout 28%, spitter 11% | 66% | 4% | brute 63%, scout 33%, spitter 5% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 55%, scout 20%, skulker 16%, spitter 9% | 52% | 4% | brute 65%, scout 24%, skulker 6%, spitter 5% | 90% / 9% / 1% / 0% |
| 4 | 43 | strike 95%, shot 5% | brute 42%, scout 26%, skulker 15%, relay 12%, spitter 5% | 56% | 3% | brute 46%, scout 28%, relay 17%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 78 | strike 92%, shot 8% | brute 28%, bulwark 22%, scout 19%, skulker 19%, spitter 8% | 34% | 2% | brute 31%, scout 25%, bulwark 18%, skulker 13% | 88% / 10% / 1% / 0% |
| 6 | 88 | strike 72%, shot 15%, floor 14% | brute 26%, skulker 18%, scout 16%, spitter 15%, pod:seeder 14% | 31% | 2% | brute 30%, scout 24%, skulker 19%, spitter 12% | 85% / 13% / 2% / 0% |
| 7 | 107 | strike 85%, shot 11%, floor 4% | brute 30%, skulker 21%, scout 17%, bulwark 15%, spitter 11% | 28% | 1% | brute 33%, scout 21%, bulwark 17%, skulker 17% | 83% / 14% / 2% / 0% |
| 8 | 101 | strike 87%, shot 8%, floor 6% | brute 29%, bulwark 25%, skulker 20%, scout 14%, spitter 8% | 25% | 0% | brute 56%, skulker 15%, spitter 13%, bulwark 10% | 82% / 17% / 1% / 0% |
| 9 | 104 | strike 62%, floor 38% | pod:seeder 38%, bulwark 33%, brute 29% | 47% | 0% | brute 100% | 81% / 15% / 4% / 0% |
| 10 | 115 | strike 100% | brute 55%, skulker 45% | 22% | 0% | skulker 100% | 61% / 37% / 2% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.0 |
| 3 | 14% | 38% | 10% | 1.7 |
| 4 | 10% | 43% | 10% | 2.7 |
| 5 | 10% | 29% | 9% | 1.9 |
| 6 | 11% | 23% | 9% | 2.2 |
| 7 | 11% | 19% | 8% | 1.6 |
| 8 | 11% | 14% | 6% | 1.8 |
| 9 | 6% | 0% | 0% | 0.1 |
| 10 | 15% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.8 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 2.0 | rifle 94%, shotgun 6% | rifle 85%, shotgun 12%, melee 3%, aux 0% |
| 4 | 3.6 | rifle 91%, shotgun 9% | rifle 76%, shotgun 20%, melee 3%, aux 0% |
| 5 | 5.2 | rifle 87%, shotgun 13% | rifle 66%, shotgun 28%, melee 6%, aux 1% |
| 6 | 6.2 | rifle 85%, shotgun 15% | rifle 65%, shotgun 29%, melee 6%, aux 1% |
| 7 | 6.3 | rifle 83%, shotgun 17% | rifle 58%, shotgun 34%, melee 8%, aux 0% |
| 8 | 6.7 | rifle 86%, shotgun 14% | rifle 58%, shotgun 37%, melee 5% |
| 9 | 9.0 | rifle 97%, shotgun 3% | rifle 94%, shotgun 6% |
| 10 | 5.0 | rifle 84%, shotgun 16% | rifle 56%, shotgun 33%, melee 11% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 50%, scout 37%, spitter 13% |
| 3 | brute 45%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 40%, scout 34%, skulker 11%, relay 9%, spitter 7% |
| 5 | brute 30%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 28%, scout 25%, spitter 19%, skulker 13%, seeder 7%, bulwark 4%, relay 4% |
| 7 | brute 26%, scout 24%, spitter 17%, skulker 15%, bulwark 8%, relay 7%, seeder 4% |
| 8 | scout 28%, brute 19%, spitter 14%, skulker 12%, bulwark 11%, relay 9%, seeder 7% |
| 9 | brute 28%, spitter 22%, skulker 11%, seeder 11%, scout 11%, bulwark 11%, relay 6% |
| 10 | scout 23%, brute 23%, skulker 14%, spitter 14%, bulwark 9%, seeder 9%, relay 9% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 439 | 101 | 17 |
| burstChamber | 415 | 116 | 17 |
| glassChamber | 414 | 109 | 11 |
| reservoirMesh | 414 | 111 | 10 |
| nanosplice | 410 | 107 | 11 |
| reverbChamber | 407 | 116 | 16 |
| ablativePlates | 398 | 96 | 17 |
| disruptor | 397 | 77 | 8 |
| kitingProtocol | 391 | 103 | 10 |
| shotgun | 170 | 0 | 0 |
