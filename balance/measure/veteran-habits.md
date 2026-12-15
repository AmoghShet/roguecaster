# Measurement: veteran-habits

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 1, temper 1. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.58 (standard error 0.09), median 6, middle half 5 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 91%, 5: 82%, 6: 56%, 7: 25%, 8: 9%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 172 s, middle half 126 to 210 s. Share of all play time spent in waves 1 and 2: 27%.
- What dealt the last blow: brute 40%, scout 23%, skulker 13%, spitter 11%, bulwark 9%, pod:seeder 5%, relay 0%.
- Where the last blow came from: in view 56%, out of view, marked 38%, underfoot 5%, out of view, unmarked 1%.
- Refits per run: median 5. Different modules offered in a run: median 11. Runs ending with three sockets full: 87%. Different socket sets at the end: 172 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.4 | 100% | 100% (90% to 100%) | 2.7 / 5.4 | 0.0 |
| 2 | 297 | 11 | 8 | 3 | 0.0 | 25.0 | 100% | 100% (85% to 100%) | 2.6 / 6.9 | 0.0 |
| 3 | 286 | 14 | 10 | 4 | 0.0 | 30.2 | 100% | 100% (84% to 100%) | 3.0 / 7.3 | 0.0 |
| 4 | 272 | 27 | 11 | 5 | 0.0 | 40.0 | 100% | 100% (82% to 100%) | 8.0 / 18.6 | 0.0 |
| 5 | 245 | 76 | 12 | 6 | 1.0 | 43.5 | 100% | 88% (65% to 100%) | 8.5 / 16.4 | 0.0 |
| 6 | 169 | 94 | 14 | 6 | 1.0 | 44.3 | 96% | 85% (57% to 100%) | 8.7 / 17.4 | 0.0 |
| 7 | 75 | 47 | 17 | 6 | 2.1 | 52.9 | 95% | 87% (67% to 100%) | 10.9 / 16.5 | 0.0 |
| 8 | 28 | 25 | 19 | 7 | 2.2 | 65.2 | 90% | 73% (71% to 74%) | 15.0 / 19.5 | 0.0 |
| 9 | 3 | 3 | 20 | 7 | 3.0 | - | 77% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 10% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 13% / 59% / 28% | 17% / 55% / 28% | 12% / 54% / 34% | 5% | 3.5 |
| 3 | 729 | 23% / 50% / 27% | 15% / 58% / 27% | 18% / 59% / 23% | 14% / 53% / 33% | 4% | 3.3 |
| 4 | 733 | 23% / 50% / 27% | 17% / 60% / 24% | 21% / 60% / 19% | 15% / 54% / 31% | 6% | 3.2 |
| 5 | 908 | 18% / 47% / 35% | 24% / 58% / 18% | 31% / 56% / 13% | 18% / 56% / 26% | 3% | 3.0 |
| 6 | 969 | 17% / 45% / 38% | 24% / 59% / 17% | 30% / 56% / 13% | 18% / 56% / 27% | 3% | 3.2 |
| 7 | 1052 | 16% / 43% / 41% | 29% / 56% / 15% | 34% / 53% / 13% | 21% / 53% / 26% | 2% | 3.2 |
| 8 | 1165 | 16% / 43% / 41% | 27% / 53% / 20% | 33% / 52% / 14% | 21% / 45% / 34% | 2% | 2.9 |
| 9 | 1178 | 15% / 40% / 45% | 11% / 87% / 2% | 9% / 82% / 9% | 9% / 82% / 9% | 1% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 2% | 2% | 3% | Foundry 82%, Quench Hall 18% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 6 | 5% | 1% | 2% | 1% | Foundry 77%, Quench Hall 23% | Foundry 94%, Quench Hall 6% | Foundry 93%, Quench Hall 7% |
| 7 | 7% | 3% | 5% | 3% | Foundry 72%, Quench Hall 28% | Foundry 88%, Quench Hall 12% | Foundry 88%, Quench Hall 12% |
| 8 | 6% | 1% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 89%, Quench Hall 11% | Foundry 87%, Quench Hall 13% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 68%, scout 32% | 73% | 3% | brute 68%, scout 32% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 85%, shot 15% | brute 58%, scout 27%, spitter 15% | 67% | 5% | brute 62%, scout 30%, spitter 8% | 92% / 7% / 1% / 0% |
| 3 | 20 | strike 92%, shot 8% | brute 51%, scout 26%, skulker 14%, spitter 8% | 55% | 4% | brute 60%, scout 31%, spitter 4%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 34 | strike 95%, shot 5% | brute 48%, scout 21%, skulker 15%, relay 11%, spitter 5% | 57% | 3% | brute 53%, scout 23%, relay 16%, skulker 6% | 90% / 9% / 1% / 0% |
| 5 | 85 | strike 88%, shot 12% | brute 25%, bulwark 24%, scout 17%, skulker 17%, spitter 12% | 40% | 3% | bulwark 25%, scout 23%, brute 22%, skulker 12% | 88% / 11% / 1% / 0% |
| 6 | 103 | strike 73%, shot 16%, floor 11% | brute 31%, scout 18%, skulker 16%, spitter 16%, pod:seeder 11% | 35% | 2% | brute 39%, scout 29%, spitter 13%, skulker 9% | 84% / 14% / 2% / 0% |
| 7 | 93 | strike 80%, shot 14%, floor 5%, other 1% | brute 25%, skulker 24%, scout 18%, spitter 14%, bulwark 9% | 35% | 1% | brute 28%, scout 26%, skulker 23%, spitter 11% | 86% / 12% / 2% / 0% |
| 8 | 122 | strike 82%, shot 10%, floor 8% | brute 27%, scout 22%, skulker 21%, spitter 10%, bulwark 9% | 35% | 5% | brute 30%, scout 26%, skulker 21%, spitter 11% | 82% / 14% / 4% / 0% |
| 9 | 100 | strike 71%, floor 29% | scout 30%, pod:seeder 29%, skulker 22%, bulwark 19% | 18% | 0% | scout 100% | 85% / 13% / 3% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 44% | 4% | 0.0 |
| 2 | 16% | 42% | 8% | 0.0 |
| 3 | 14% | 41% | 12% | 2.6 |
| 4 | 10% | 43% | 13% | 3.5 |
| 5 | 10% | 31% | 13% | 3.4 |
| 6 | 11% | 27% | 13% | 2.7 |
| 7 | 10% | 24% | 11% | 2.0 |
| 8 | 11% | 25% | 11% | 2.2 |
| 9 | 20% | 21% | 17% | 2.3 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 1.6 | rifle 95%, shotgun 5% | rifle 87%, shotgun 10%, melee 4%, aux 0% |
| 4 | 4.4 | rifle 91%, shotgun 8%, lance 2% | rifle 76%, shotgun 15%, lance 5%, melee 3%, aux 0% |
| 5 | 6.8 | rifle 85%, shotgun 13%, lance 2% | rifle 58%, shotgun 25%, lance 11%, melee 6%, aux 0% |
| 6 | 7.7 | rifle 82%, shotgun 15%, lance 3%, mortar 0% | rifle 54%, shotgun 27%, lance 12%, melee 6%, aux 1% |
| 7 | 9.4 | rifle 81%, shotgun 16%, lance 3%, mortar 0% | rifle 49%, shotgun 30%, lance 15%, melee 6%, aux 1% |
| 8 | 8.5 | rifle 73%, shotgun 21%, lance 6% | shotgun 36%, rifle 34%, lance 20%, melee 10%, aux 0% |
| 9 | 4.7 | rifle 78%, shotgun 22% | shotgun 73%, rifle 27% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 13% |
| 3 | brute 46%, scout 34%, skulker 10%, spitter 9% |
| 4 | brute 44%, scout 31%, skulker 10%, relay 9%, spitter 6% |
| 5 | brute 32%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 31%, scout 25%, spitter 19%, skulker 12%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 27%, scout 23%, spitter 18%, skulker 15%, relay 8%, bulwark 6%, seeder 4% |
| 8 | brute 23%, scout 22%, spitter 17%, skulker 14%, bulwark 8%, relay 8%, seeder 8% |
| 9 | scout 25%, brute 22%, skulker 13%, spitter 12%, relay 10%, seeder 10%, bulwark 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 239 | 64 | 13 |
| disruptor | 228 | 53 | 8 |
| shockWeave | 227 | 59 | 6 |
| sunderArray | 225 | 47 | 6 |
| kitingProtocol | 223 | 54 | 4 |
| reservoirMesh | 222 | 51 | 6 |
| ablativePlates | 219 | 49 | 3 |
| execution | 217 | 63 | 12 |
| threatReader | 214 | 50 | 7 |
| nanosplice | 212 | 52 | 6 |
| magClamp | 210 | 44 | 5 |
| piercing | 209 | 56 | 6 |
| reaperLoop | 206 | 58 | 10 |
| scavenger | 204 | 48 | 3 |
| glassChamber | 202 | 51 | 3 |
| slipstreamBaffles | 199 | 45 | 6 |
| reverbChamber | 192 | 59 | 4 |
| aegisLattice | 190 | 52 | 6 |
| shotgun | 157 | 0 | 0 |
| lance | 103 | 0 | 0 |
| mortar | 23 | 0 | 0 |
| katana | 4 | 0 | 0 |
