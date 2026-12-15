# Measurement: calibrated

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.67 (standard error 0.09), median 6, middle half 5 to 7, range 1 to 10.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 91%, 5: 83%, 6: 60%, 7: 28%, 8: 8%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 178 s, middle half 130 to 215 s. Share of all play time spent in waves 1 and 2: 26%.
- What dealt the last blow: brute 40%, scout 20%, spitter 12%, skulker 11%, bulwark 10%, pod:seeder 7%, relay 0%.
- Where the last blow came from: in view 55%, out of view, marked 35%, underfoot 7%, out of view, unmarked 2%.
- Refits per run: median 5. Different modules offered in a run: median 11. Runs ending with three sockets full: 89%. Different socket sets at the end: 170 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.4 | 100% | 100% (90% to 100%) | 2.7 / 5.4 | 0.0 |
| 2 | 297 | 11 | 8 | 3 | 0.0 | 25.0 | 100% | 100% (85% to 100%) | 2.6 / 6.9 | 0.0 |
| 3 | 286 | 14 | 10 | 4 | 0.0 | 30.2 | 100% | 100% (84% to 100%) | 3.0 / 7.3 | 0.0 |
| 4 | 272 | 22 | 11 | 5 | 0.0 | 40.0 | 100% | 100% (83% to 100%) | 8.2 / 17.8 | 0.0 |
| 5 | 250 | 71 | 12 | 6 | 1.0 | 45.3 | 100% | 88% (70% to 100%) | 8.5 / 16.3 | 0.0 |
| 6 | 179 | 95 | 14 | 6 | 1.0 | 43.6 | 95% | 74% (50% to 100%) | 7.9 / 16.1 | 0.0 |
| 7 | 84 | 59 | 17 | 6 | 2.0 | 58.6 | 82% | 100% (66% to 100%) | 9.5 / 19.2 | 0.0 |
| 8 | 25 | 19 | 17 | 6 | 2.0 | 75.9 | 96% | 92% (82% to 100%) | 14.8 / 17.3 | 0.0 |
| 9 | 6 | 5 | 18 | 7 | 3.0 | 75.7 | 100% | 100% (100% to 100%) | 12.4 / 12.4 | 0.0 |
| 10 | 1 | 1 | 19 | 7 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 10% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 13% / 59% / 28% | 17% / 55% / 28% | 12% / 54% / 34% | 5% | 3.5 |
| 3 | 729 | 23% / 50% / 27% | 15% / 58% / 27% | 18% / 59% / 23% | 14% / 53% / 33% | 4% | 3.3 |
| 4 | 733 | 23% / 50% / 27% | 17% / 60% / 24% | 21% / 61% / 19% | 16% / 54% / 30% | 6% | 3.2 |
| 5 | 907 | 18% / 47% / 35% | 25% / 59% / 17% | 32% / 56% / 12% | 18% / 58% / 24% | 4% | 2.9 |
| 6 | 969 | 17% / 45% / 38% | 26% / 56% / 19% | 32% / 53% / 15% | 18% / 52% / 30% | 3% | 3.0 |
| 7 | 1021 | 16% / 43% / 41% | 30% / 55% / 15% | 37% / 51% / 12% | 24% / 52% / 24% | 2% | 2.9 |
| 8 | 1119 | 16% / 42% / 42% | 19% / 57% / 24% | 24% / 56% / 20% | 12% / 42% / 46% | 2% | 3.3 |
| 9 | 1200 | 15% / 41% / 44% | 27% / 61% / 12% | 37% / 54% / 10% | 20% / 66% / 15% | 2% | 2.5 |
| 10 | 1316 | 13% / 41% / 46% | 7% / 83% / 9% | - / - / - | - / - / - | 2% | - |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 3% | 4% | 4% | Foundry 81%, Quench Hall 19% | Foundry 96%, Quench Hall 4% | Foundry 96%, Quench Hall 4% |
| 6 | 5% | 2% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 93%, Quench Hall 7% | Foundry 92%, Quench Hall 8% |
| 7 | 7% | 5% | 5% | 5% | Foundry 72%, Quench Hall 28% | Foundry 81%, Quench Hall 19% | Foundry 79%, Quench Hall 21% |
| 8 | 6% | 0% | 0% | 1% | Foundry 70%, Quench Hall 30% | Foundry 60%, Quench Hall 40% | Foundry 52%, Quench Hall 49% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 96%, Quench Hall 4% | Foundry 98%, Quench Hall 2% |
| 10 | 13% | 0% | - | - | Foundry 58%, Quench Hall 29%, Slag Deep 14% | Foundry 100% | - |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 68%, scout 32% | 73% | 3% | brute 68%, scout 32% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 85%, shot 15% | brute 58%, scout 27%, spitter 15% | 67% | 5% | brute 62%, scout 30%, spitter 8% | 92% / 7% / 1% / 0% |
| 3 | 20 | strike 92%, shot 8% | brute 51%, scout 26%, skulker 14%, spitter 8% | 55% | 4% | brute 60%, scout 31%, spitter 4%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 31 | strike 95%, shot 5% | brute 49%, scout 19%, skulker 15%, relay 12%, spitter 5% | 56% | 3% | brute 53%, scout 21%, relay 18%, skulker 5% | 90% / 9% / 1% / 0% |
| 5 | 78 | strike 88%, shot 12% | brute 26%, bulwark 23%, scout 18%, skulker 17%, spitter 12% | 38% | 3% | scout 25%, brute 25%, bulwark 22%, skulker 12% | 88% / 11% / 1% / 0% |
| 6 | 104 | strike 71%, shot 16%, floor 13% | brute 28%, scout 16%, spitter 16%, skulker 16%, pod:seeder 13% | 31% | 3% | brute 30%, scout 27%, spitter 15%, bulwark 13% | 82% / 15% / 3% / 0% |
| 7 | 112 | strike 85%, shot 10%, floor 5% | brute 33%, skulker 19%, scout 17%, bulwark 13%, spitter 10% | 34% | 2% | brute 30%, skulker 24%, scout 18%, bulwark 12% | 82% / 15% / 3% / 0% |
| 8 | 106 | strike 83%, shot 9%, floor 8% | brute 28%, skulker 24%, bulwark 14%, scout 13%, spitter 9% | 27% | 2% | brute 28%, bulwark 19%, scout 16%, skulker 14% | 85% / 13% / 2% / 0% |
| 9 | 135 | strike 84%, shot 13%, floor 3% | brute 34%, skulker 28%, bulwark 17%, spitter 13%, relay 3% | 37% | 8% | skulker 34%, brute 31%, spitter 14%, bulwark 12% | 78% / 18% / 4% / 0% |
| 10 | 90 | strike 100% | brute 71%, skulker 29% | 71% | 0% | brute 100% | 82% / 14% / 3% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 44% | 4% | 0.0 |
| 2 | 16% | 42% | 8% | 0.0 |
| 3 | 14% | 41% | 12% | 2.6 |
| 4 | 10% | 45% | 14% | 3.5 |
| 5 | 10% | 31% | 13% | 3.0 |
| 6 | 11% | 23% | 11% | 2.5 |
| 7 | 10% | 21% | 9% | 1.9 |
| 8 | 10% | 24% | 7% | 1.4 |
| 9 | 11% | 25% | 9% | 1.7 |
| 10 | 30% | 46% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 1.6 | rifle 95%, shotgun 5% | rifle 87%, shotgun 10%, melee 4%, aux 0% |
| 4 | 2.9 | rifle 93%, shotgun 7% | rifle 82%, shotgun 15%, melee 3%, aux 0% |
| 5 | 4.7 | rifle 88%, shotgun 12% | rifle 68%, shotgun 25%, melee 6%, aux 0% |
| 6 | 6.2 | rifle 86%, shotgun 14% | rifle 63%, shotgun 30%, melee 7%, aux 1% |
| 7 | 6.5 | rifle 82%, shotgun 18% | rifle 57%, shotgun 35%, melee 7%, aux 0% |
| 8 | 5.3 | rifle 81%, shotgun 19% | rifle 55%, shotgun 36%, melee 9%, aux 1% |
| 9 | 5.2 | rifle 79%, shotgun 21% | rifle 56%, shotgun 34%, melee 10% |
| 10 | 0.0 | rifle 100% | - |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 13% |
| 3 | brute 46%, scout 34%, skulker 10%, spitter 9% |
| 4 | brute 44%, scout 30%, skulker 11%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 30%, scout 26%, spitter 18%, skulker 13%, seeder 7%, bulwark 4%, relay 3% |
| 7 | brute 27%, scout 23%, spitter 16%, skulker 16%, bulwark 7%, relay 7%, seeder 4% |
| 8 | brute 24%, scout 19%, spitter 18%, skulker 14%, relay 9%, bulwark 9%, seeder 7% |
| 9 | brute 28%, spitter 17%, scout 17%, skulker 12%, bulwark 10%, relay 9%, seeder 7% |
| 10 | brute 26%, scout 16%, spitter 16%, skulker 16%, bulwark 11%, relay 11%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| shockWeave | 244 | 61 | 13 |
| reservoirMesh | 238 | 56 | 10 |
| burstChamber | 236 | 67 | 21 |
| execution | 235 | 64 | 17 |
| scavenger | 233 | 60 | 11 |
| kitingProtocol | 228 | 55 | 6 |
| disruptor | 227 | 59 | 15 |
| sunderArray | 225 | 59 | 8 |
| threatReader | 223 | 57 | 9 |
| piercing | 223 | 62 | 10 |
| nanosplice | 223 | 58 | 14 |
| reverbChamber | 219 | 65 | 8 |
| magClamp | 219 | 52 | 10 |
| ablativePlates | 217 | 53 | 7 |
| glassChamber | 214 | 56 | 13 |
| slipstreamBaffles | 212 | 44 | 8 |
| reaperLoop | 211 | 64 | 13 |
| aegisLattice | 206 | 61 | 11 |
| shotgun | 167 | 0 | 0 |
