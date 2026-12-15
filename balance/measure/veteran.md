# Measurement: veteran

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.65 (standard error 0.09), median 6, middle half 5 to 7, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 95%, 4: 91%, 5: 82%, 6: 59%, 7: 29%, 8: 8%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 176 s, middle half 126 to 213 s. Share of all play time spent in waves 1 and 2: 27%.
- What dealt the last blow: brute 37%, scout 24%, skulker 13%, spitter 11%, bulwark 11%, pod:seeder 5%.
- Where the last blow came from: in view 54%, out of view, marked 40%, underfoot 5%, out of view, unmarked 2%.
- Refits per run: median 5. Different modules offered in a run: median 11. Runs ending with three sockets full: 87%. Different socket sets at the end: 173 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.4 | 100% | 100% (90% to 100%) | 2.7 / 5.4 | 0.0 |
| 2 | 297 | 11 | 8 | 3 | 0.0 | 25.0 | 100% | 100% (85% to 100%) | 2.6 / 6.9 | 0.0 |
| 3 | 286 | 14 | 10 | 4 | 0.0 | 30.2 | 100% | 100% (84% to 100%) | 3.0 / 7.3 | 0.0 |
| 4 | 272 | 27 | 11 | 5 | 0.0 | 39.6 | 100% | 100% (84% to 100%) | 8.0 / 18.6 | 0.0 |
| 5 | 245 | 68 | 12 | 6 | 1.0 | 43.5 | 100% | 88% (68% to 100%) | 8.5 / 15.5 | 0.0 |
| 6 | 177 | 90 | 14 | 6 | 1.0 | 42.3 | 94% | 75% (48% to 100%) | 7.1 / 15.2 | 0.0 |
| 7 | 87 | 63 | 17 | 6 | 2.2 | 58.6 | 83% | 85% (58% to 100%) | 8.2 / 17.0 | 0.0 |
| 8 | 24 | 17 | 18 | 7 | 2.3 | 51.9 | 89% | 88% (77% to 100%) | 14.6 / 16.9 | 0.0 |
| 9 | 7 | 7 | 19 | 7 | 3.4 | - | 94% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 58% / 28% | 15% / 59% / 26% | 10% / 56% / 33% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 13% / 59% / 28% | 17% / 55% / 28% | 12% / 54% / 34% | 5% | 3.5 |
| 3 | 729 | 23% / 50% / 27% | 15% / 58% / 27% | 18% / 59% / 23% | 14% / 53% / 33% | 4% | 3.3 |
| 4 | 733 | 23% / 50% / 27% | 16% / 60% / 24% | 20% / 61% / 19% | 16% / 54% / 30% | 6% | 3.2 |
| 5 | 908 | 18% / 47% / 35% | 24% / 58% / 18% | 31% / 55% / 14% | 19% / 57% / 25% | 4% | 3.0 |
| 6 | 962 | 17% / 45% / 38% | 24% / 57% / 18% | 30% / 55% / 15% | 17% / 53% / 30% | 3% | 3.2 |
| 7 | 1021 | 16% / 43% / 41% | 26% / 58% / 16% | 35% / 51% / 14% | 19% / 53% / 28% | 2% | 2.9 |
| 8 | 1145 | 16% / 43% / 41% | 17% / 62% / 21% | 24% / 58% / 18% | 16% / 44% / 39% | 2% | 3.4 |
| 9 | 1193 | 15% / 41% / 43% | 26% / 51% / 23% | 32% / 44% / 24% | 22% / 39% / 39% | 2% | 2.3 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 3% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 3% | 3% | 4% | Foundry 82%, Quench Hall 18% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 6 | 5% | 2% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 93%, Quench Hall 7% | Foundry 91%, Quench Hall 9% |
| 7 | 7% | 7% | 8% | 7% | Foundry 72%, Quench Hall 28% | Foundry 81%, Quench Hall 19% | Foundry 80%, Quench Hall 20% |
| 8 | 6% | 1% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 65%, Quench Hall 35% | Foundry 68%, Quench Hall 32% |
| 9 | 3% | 0% | 0% | 0% | Foundry 69%, Quench Hall 31% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 68%, scout 32% | 73% | 3% | brute 68%, scout 32% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 85%, shot 15% | brute 58%, scout 27%, spitter 15% | 67% | 5% | brute 62%, scout 30%, spitter 8% | 92% / 7% / 1% / 0% |
| 3 | 20 | strike 92%, shot 8% | brute 51%, scout 26%, skulker 14%, spitter 8% | 55% | 4% | brute 60%, scout 31%, spitter 4%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 35 | strike 95%, shot 5% | brute 48%, scout 21%, skulker 15%, relay 11%, spitter 5% | 58% | 3% | brute 55%, scout 22%, relay 16%, skulker 5% | 90% / 9% / 1% / 0% |
| 5 | 76 | strike 88%, shot 12% | brute 26%, bulwark 24%, scout 18%, skulker 16%, spitter 12% | 40% | 2% | bulwark 24%, brute 24%, scout 24%, skulker 11% | 88% / 11% / 1% / 0% |
| 6 | 105 | strike 70%, shot 16%, floor 14% | brute 27%, scout 18%, spitter 16%, skulker 14%, pod:seeder 14% | 37% | 3% | scout 32%, brute 28%, spitter 15%, bulwark 12% | 83% / 14% / 3% / 0% |
| 7 | 111 | strike 83%, shot 11%, floor 5%, other 1% | brute 31%, scout 20%, skulker 20%, spitter 11%, bulwark 11% | 34% | 3% | brute 34%, scout 21%, skulker 20%, spitter 15% | 81% / 16% / 3% / 0% |
| 8 | 109 | strike 84%, floor 8%, shot 7%, other 1% | brute 22%, scout 21%, skulker 21%, bulwark 13%, pod:seeder 8% | 41% | 2% | brute 24%, scout 20%, relay 17%, skulker 17% | 85% / 13% / 1% / 0% |
| 9 | 124 | strike 84%, shot 12%, floor 3% | scout 32%, brute 25%, skulker 17%, spitter 12%, bulwark 10% | 16% | 3% | scout 43%, brute 23%, skulker 19%, bulwark 15% | 75% / 20% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 44% | 4% | 0.0 |
| 2 | 16% | 42% | 8% | 0.0 |
| 3 | 14% | 41% | 12% | 2.6 |
| 4 | 10% | 44% | 14% | 3.6 |
| 5 | 10% | 32% | 13% | 3.1 |
| 6 | 11% | 25% | 12% | 2.7 |
| 7 | 11% | 22% | 11% | 2.4 |
| 8 | 10% | 24% | 10% | 3.2 |
| 9 | 15% | 17% | 6% | 0.9 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 1.6 | rifle 95%, shotgun 5% | rifle 87%, shotgun 10%, melee 4%, aux 0% |
| 4 | 4.2 | rifle 91%, shotgun 7%, lance 1% | rifle 76%, shotgun 15%, lance 5%, melee 3%, aux 0% |
| 5 | 6.4 | rifle 85%, shotgun 13%, lance 2% | rifle 60%, shotgun 25%, lance 10%, melee 5%, aux 0% |
| 6 | 8.4 | rifle 82%, shotgun 15%, lance 3%, mortar 0% | rifle 53%, shotgun 27%, lance 14%, melee 6%, aux 1% |
| 7 | 8.6 | rifle 79%, shotgun 17%, lance 3%, mortar 0% | rifle 48%, shotgun 31%, lance 14%, melee 7%, aux 0% |
| 8 | 9.4 | rifle 82%, shotgun 15%, lance 3%, mortar 1% | rifle 48%, shotgun 25%, lance 19%, melee 7%, aux 1% |
| 9 | 5.7 | rifle 80%, shotgun 18%, lance 1% | rifle 46%, shotgun 37%, melee 12%, lance 5% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 51%, scout 37%, spitter 13% |
| 3 | brute 46%, scout 34%, skulker 10%, spitter 9% |
| 4 | brute 44%, scout 30%, skulker 11%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 25%, spitter 19%, skulker 12%, seeder 7%, bulwark 4%, relay 3% |
| 7 | brute 26%, scout 23%, spitter 17%, skulker 15%, relay 8%, bulwark 7%, seeder 4% |
| 8 | brute 26%, scout 20%, spitter 17%, skulker 13%, relay 9%, bulwark 8%, seeder 7% |
| 9 | brute 27%, scout 22%, spitter 14%, skulker 13%, bulwark 9%, relay 9%, seeder 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| execution | 232 | 63 | 16 |
| burstChamber | 229 | 68 | 22 |
| shockWeave | 229 | 62 | 10 |
| reservoirMesh | 228 | 57 | 10 |
| kitingProtocol | 227 | 61 | 7 |
| nanosplice | 222 | 52 | 10 |
| sunderArray | 216 | 57 | 9 |
| threatReader | 216 | 54 | 7 |
| ablativePlates | 216 | 54 | 8 |
| disruptor | 215 | 55 | 11 |
| magClamp | 212 | 50 | 9 |
| slipstreamBaffles | 211 | 46 | 9 |
| piercing | 211 | 61 | 9 |
| reverbChamber | 210 | 64 | 8 |
| glassChamber | 209 | 56 | 9 |
| scavenger | 208 | 48 | 10 |
| reaperLoop | 201 | 62 | 12 |
| aegisLattice | 198 | 57 | 10 |
| shotgun | 164 | 0 | 0 |
| lance | 103 | 0 | 0 |
| mortar | 26 | 0 | 0 |
| katana | 2 | 0 | 0 |
