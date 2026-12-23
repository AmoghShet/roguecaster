# Measurement: boss/all-full

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 6.48 (standard error 0.11), median 6, middle half 5 to 8, range 1 to 12.
- Share of runs entering wave: 2: 99%, 3: 99%, 4: 93%, 5: 88%, 6: 72%, 7: 48%, 8: 32%, 10: 4%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 202 s, middle half 154 to 262 s. Share of all play time spent in waves 1 and 2: 22%.
- What dealt the last blow: brute 37%, scout 22%, skulker 11%, pod:seeder 10%, spitter 10%, bulwark 9%, ram 1%.
- Where the last blow came from: in view 56%, out of view, marked 32%, underfoot 10%, out of view, unmarked 2%.
- Refits per run: median 5. Different modules offered in a run: median 13. Runs ending with three sockets full: 90%. Different socket sets at the end: 251 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.4 | 100% | 100% (87% to 100%) | 2.7 / 5.1 | 0.0 |
| 2 | 297 | 1 | 8 | 3 | 0.0 | 25.0 | 100% | 100% (86% to 100%) | 2.5 / 7.0 | 0.0 |
| 3 | 296 | 16 | 10 | 4 | 0.0 | 30.0 | 100% | 100% (81% to 100%) | 2.6 / 7.4 | 0.0 |
| 4 | 280 | 15 | 11 | 5 | 0.0 | 39.5 | 100% | 100% (87% to 100%) | 7.5 / 15.3 | 0.0 |
| 5 | 265 | 49 | 12 | 6 | 1.0 | 42.7 | 100% | 93% (75% to 100%) | 8.1 / 14.9 | 0.0 |
| 6 | 216 | 73 | 14 | 6 | 1.0 | 40.8 | 98% | 91% (71% to 100%) | 7.2 / 15.7 | 0.0 |
| 7 | 143 | 47 | 15 | 6 | 2.1 | 47.4 | 96% | 89% (67% to 100%) | 7.3 / 14.2 | 0.0 |
| 8 | 96 | 58 | 16 | 6 | 2.1 | 58.0 | 99% | 92% (73% to 100%) | 11.3 / 21.1 | 0.0 |
| 9 | 38 | 27 | 28 | 7 | 3.0 | 63.2 | 100% | 94% (88% to 100%) | 11.2 / 17.9 | 0.0 |
| 10 | 11 | 9 | 20 | 7 | 3.7 | 56.9 | 100% | 27% (23% to 32%) | 2.0 / 2.4 | 0.0 |
| 11 | 2 | 1 | 22 | 8 | 4.0 | 74.5 | 37% | 78% (78% to 78%) | 8.0 / 8.0 | 0.0 |
| 12 | 1 | 1 | 29 | 8 | 4.0 | - | 84% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 57% / 29% | 15% / 58% / 27% | 10% / 56% / 34% | 5% | 3.3 |
| 2 | 562 | 18% / 49% / 33% | 13% / 58% / 28% | 16% / 56% / 27% | 11% / 54% / 35% | 5% | 3.5 |
| 3 | 733 | 23% / 50% / 27% | 15% / 58% / 27% | 18% / 59% / 23% | 14% / 54% / 33% | 4% | 3.2 |
| 4 | 727 | 23% / 50% / 27% | 17% / 60% / 23% | 21% / 60% / 19% | 16% / 55% / 30% | 6% | 3.1 |
| 5 | 891 | 18% / 47% / 35% | 21% / 60% / 18% | 28% / 59% / 14% | 16% / 56% / 28% | 4% | 3.1 |
| 6 | 938 | 17% / 45% / 38% | 25% / 58% / 18% | 31% / 54% / 15% | 17% / 51% / 32% | 3% | 3.3 |
| 7 | 1007 | 16% / 43% / 41% | 23% / 59% / 18% | 30% / 57% / 13% | 17% / 53% / 30% | 3% | 3.0 |
| 8 | 1163 | 16% / 43% / 41% | 25% / 57% / 18% | 33% / 53% / 14% | 20% / 51% / 29% | 2% | 3.1 |
| 9 | 1213 | 15% / 42% / 42% | 22% / 61% / 18% | 30% / 55% / 15% | 14% / 62% / 25% | 1% | 2.7 |
| 10 | 1339 | 13% / 41% / 46% | 12% / 59% / 29% | 11% / 58% / 32% | 4% / 39% / 57% | 2% | 3.4 |
| 11 | 1548 | 11% / 39% / 50% | 1% / 49% / 50% | 0% / 16% / 84% | 4% / 32% / 64% | 3% | 5.2 |
| 12 | 1665 | 10% / 37% / 52% | 0% / 46% / 54% | 0% / 71% / 29% | 0% / 21% / 79% | 2% | 3.2 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 24% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 6% | 6% | Foundry 81%, Quench Hall 19% | Foundry 95%, Quench Hall 5% | Foundry 94%, Quench Hall 6% |
| 6 | 6% | 2% | 4% | 2% | Foundry 77%, Quench Hall 23% | Foundry 90%, Quench Hall 10% | Foundry 87%, Quench Hall 13% |
| 7 | 7% | 5% | 6% | 5% | Foundry 71%, Quench Hall 29% | Foundry 88%, Quench Hall 12% | Foundry 86%, Quench Hall 14% |
| 8 | 6% | 2% | 3% | 3% | Foundry 70%, Quench Hall 30% | Foundry 79%, Quench Hall 21% | Foundry 78%, Quench Hall 22% |
| 9 | 3% | 5% | 4% | 2% | Foundry 68%, Quench Hall 32% | Foundry 79%, Quench Hall 21% | Foundry 81%, Quench Hall 19% |
| 10 | 13% | 1% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 42%, Quench Hall 57%, Slag Deep 1% | Foundry 38%, Quench Hall 62% |
| 11 | 8% | 0% | 0% | 0% | Foundry 52%, Quench Hall 32%, Slag Deep 16% | Foundry 20%, Quench Hall 80% | Foundry 36%, Quench Hall 64% |
| 12 | 5% | 0% | 0% | 0% | Foundry 52%, Quench Hall 29%, Slag Deep 20% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 67%, scout 33% | 74% | 4% | brute 68%, scout 32% | 93% / 6% / 1% / 0% |
| 2 | 0 | strike 88%, shot 12% | brute 69%, scout 20%, spitter 12% | 66% | 5% | brute 74%, scout 20%, spitter 6% | 92% / 7% / 1% / 0% |
| 3 | 23 | strike 92%, shot 8% | brute 51%, scout 28%, skulker 13%, spitter 8% | 55% | 3% | brute 60%, scout 31%, spitter 5%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 39 | strike 94%, shot 6% | brute 46%, scout 21%, skulker 16%, relay 11%, spitter 6% | 52% | 3% | brute 50%, scout 25%, relay 16%, skulker 6% | 90% / 9% / 1% / 0% |
| 5 | 69 | strike 90%, shot 10% | brute 28%, bulwark 25%, scout 18%, skulker 15%, spitter 10% | 37% | 3% | brute 29%, scout 25%, bulwark 22%, spitter 9% | 87% / 11% / 1% / 0% |
| 6 | 94 | strike 70%, floor 15%, shot 14% | brute 29%, scout 17%, pod:seeder 15%, skulker 15%, spitter 14% | 33% | 2% | brute 36%, scout 30%, spitter 15%, skulker 11% | 84% / 13% / 2% / 0% |
| 7 | 97 | strike 86%, shot 7%, floor 6%, other 1% | scout 31%, skulker 16%, bulwark 14%, brute 12%, ram 10% | 36% | 2% | scout 37%, brute 15%, ram 14%, skulker 12% | 82% / 15% / 2% / 0% |
| 8 | 121 | strike 77%, shot 15%, floor 9%, other 0% | brute 27%, skulker 21%, spitter 15%, bulwark 14%, scout 13% | 32% | 1% | brute 35%, skulker 17%, scout 17%, spitter 14% | 82% / 15% / 3% / 0% |
| 9 | 121 | strike 80%, floor 10%, shot 10%, other 1% | skulker 40%, brute 15%, scout 13%, pod:seeder 10%, spitter 10% | 34% | 2% | skulker 38%, brute 17%, scout 17%, spitter 9% | 79% / 17% / 4% / 0% |
| 10 | 116 | strike 91%, shot 5%, floor 4% | scout 35%, skulker 22%, brute 21%, bulwark 13%, spitter 5% | 34% | 0% | scout 47%, skulker 23%, brute 23%, bulwark 6% | 73% / 21% / 5% / 1% |
| 11 | 138 | other 57%, strike 40%, floor 3% | kind,x,y,sighter 57%, scout 27%, skulker 9%, relay 5%, pod:seeder 3% | 67% | 0% | scout 100% | 80% / 18% / 1% / 0% |
| 12 | 176 | strike 100% | brute 63%, skulker 26%, scout 11% | 35% | 0% | brute 51%, skulker 49% | 66% / 18% / 15% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 44% | 4% | 0.0 |
| 2 | 16% | 41% | 9% | 0.0 |
| 3 | 14% | 40% | 12% | 2.4 |
| 4 | 10% | 45% | 14% | 3.7 |
| 5 | 10% | 32% | 11% | 3.0 |
| 6 | 11% | 26% | 11% | 2.6 |
| 7 | 9% | 25% | 11% | 3.3 |
| 8 | 9% | 27% | 12% | 2.3 |
| 9 | 10% | 23% | 8% | 0.7 |
| 10 | 10% | 11% | 4% | 0.0 |
| 11 | 8% | 9% | 7% | 3.1 |
| 12 | 11% | 1% | 1% | 0.2 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.6 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 1.9 | rifle 95%, shotgun 5% | rifle 84%, shotgun 11%, melee 4%, aux 1% |
| 4 | 4.4 | rifle 91%, shotgun 8%, lance 1% | rifle 74%, shotgun 17%, lance 5%, melee 3%, aux 1% |
| 5 | 6.4 | rifle 87%, shotgun 11%, lance 2% | rifle 64%, shotgun 22%, lance 9%, melee 4%, aux 1% |
| 6 | 7.9 | rifle 85%, shotgun 12%, lance 3%, mortar 0% | rifle 58%, shotgun 23%, lance 13%, melee 5%, aux 1% |
| 7 | 10.1 | rifle 83%, shotgun 14%, lance 3%, mortar 0% | rifle 52%, shotgun 27%, lance 13%, melee 7%, aux 1% |
| 8 | 10.2 | rifle 80%, shotgun 16%, lance 4%, mortar 0% | rifle 46%, shotgun 28%, lance 18%, melee 7%, aux 1% |
| 9 | 11.2 | rifle 70%, shotgun 26%, lance 4%, mortar 0% | rifle 36%, shotgun 31%, melee 17%, lance 12%, aux 4% |
| 10 | 11.4 | rifle 79%, shotgun 17%, lance 4% | rifle 37%, shotgun 33%, lance 20%, melee 9% |
| 11 | 8.5 | rifle 95%, shotgun 3%, lance 2% | rifle 84%, shotgun 8%, lance 8% |
| 12 | 3.0 | rifle 86%, shotgun 14% | rifle 64%, shotgun 36% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 53%, scout 34%, spitter 13% |
| 3 | brute 44%, scout 36%, skulker 10%, spitter 10% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 31%, scout 26%, spitter 14%, skulker 14%, bulwark 8%, relay 7% |
| 6 | brute 29%, scout 26%, spitter 18%, skulker 13%, seeder 7%, relay 4%, bulwark 4% |
| 7 | scout 39%, ram 17%, brute 11%, skulker 9%, spitter 9%, relay 7%, bulwark 5%, seeder 3% |
| 8 | brute 22%, skulker 18%, spitter 17%, scout 17%, bulwark 9%, relay 9%, seeder 7% |
| 9 | mite 43%, skulker 18%, brute 10%, scout 9%, spitter 7%, bulwark 4%, relay 4%, seeder 4% |
| 10 | scout 23%, skulker 23%, brute 17%, spitter 12%, relay 9%, bulwark 8%, seeder 7%, ram 1% |
| 11 | spitter 25%, scout 18%, brute 14%, skulker 11%, sighter 9%, seeder 9%, bulwark 7%, relay 7% |
| 12 | scout 31%, brute 24%, skulker 10%, spitter 10%, bulwark 7%, relay 7%, seeder 7%, arrestor 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| strideProtocol | 204 | 48 | 5 |
| burstChamber | 199 | 48 | 13 |
| nanosplice | 194 | 45 | 10 |
| shotgun | 191 | 0 | 0 |
| sunderArray | 182 | 45 | 7 |
| kitingProtocol | 179 | 39 | 11 |
| disruptor | 179 | 38 | 5 |
| reaperLoop | 178 | 42 | 9 |
| aegisLattice | 177 | 32 | 5 |
| dorsalSheath | 175 | 42 | 9 |
| execution | 175 | 38 | 12 |
| threatReader | 173 | 38 | 14 |
| magClamp | 171 | 42 | 14 |
| ablativePlates | 171 | 47 | 13 |
| reverbChamber | 169 | 40 | 9 |
| deflectorMantle | 168 | 43 | 9 |
| piercing | 164 | 42 | 4 |
| scavenger | 164 | 39 | 11 |
| counterCircuit | 163 | 49 | 7 |
| anchorCradle | 163 | 43 | 10 |
| slipstreamBaffles | 162 | 32 | 7 |
| reservoirMesh | 161 | 42 | 10 |
| fractureRail | 160 | 42 | 12 |
| glassChamber | 159 | 39 | 11 |
| barbMesh | 158 | 44 | 11 |
| chokeChamber | 156 | 45 | 16 |
| shockWeave | 151 | 35 | 7 |
| wakeLattice | 146 | 38 | 9 |
| lance | 104 | 0 | 0 |
| mortar | 29 | 0 | 0 |
| katana | 13 | 0 | 0 |
