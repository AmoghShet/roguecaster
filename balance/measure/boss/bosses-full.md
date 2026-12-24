# Measurement: boss/bosses-full

400 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.74 (standard error 0.10), median 5, middle half 5 to 7, range 1 to 13.
- Share of runs entering wave: 2: 99%, 3: 98%, 4: 92%, 5: 87%, 6: 28%, 7: 27%, 8: 20%, 10: 4%, 12: 2%, 15: 0%, 20: 0%.
- Run length: median 149 s, middle half 129 to 204 s. Share of all play time spent in waves 1 and 2: 26%.
- What dealt the last blow: riser 59%, brute 14%, scout 11%, skulker 6%, bulwark 4%, spitter 3%, pod:seeder 2%, mite 1%.
- Where the last blow came from: out of view, unmarked 46%, in view 34%, out of view, marked 19%, underfoot 2%.
- Refits per run: median 4. Different modules offered in a run: median 11. Runs ending with three sockets full: 88%. Different socket sets at the end: 310 in 400 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 400 | 3 | 6 | 2 | 0.0 | 20.4 | 100% | 100% (86% to 100%) | 2.6 / 5.1 | 0.0 |
| 2 | 397 | 4 | 8 | 3 | 0.0 | 25.0 | 100% | 100% (86% to 100%) | 2.5 / 7.1 | 0.0 |
| 3 | 393 | 24 | 10 | 4 | 0.0 | 30.0 | 100% | 100% (81% to 100%) | 2.5 / 7.3 | 0.0 |
| 4 | 369 | 23 | 11 | 5 | 0.0 | 39.6 | 100% | 100% (87% to 100%) | 7.6 / 15.7 | 0.0 |
| 5 | 346 | 235 | 0 | 0 | 0.0 | 40.1 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 6 | 111 | 5 | 14 | 6 | 1.0 | 36.4 | 100% | 100% (93% to 100%) | 3.1 / 13.3 | 0.0 |
| 7 | 106 | 27 | 15 | 6 | 2.1 | 41.0 | 100% | 100% (85% to 100%) | 3.6 / 11.6 | 0.0 |
| 8 | 79 | 31 | 16 | 6 | 2.1 | 56.6 | 100% | 99% (73% to 100%) | 7.3 / 15.5 | 0.0 |
| 9 | 48 | 31 | 28 | 7 | 3.1 | 52.1 | 100% | 100% (68% to 100%) | 10.0 / 20.3 | 0.0 |
| 10 | 17 | 0 | 0 | 0 | 0.0 | 32.5 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 17 | 9 | 20 | 8 | 4.1 | 49.7 | 100% | 85% (69% to 100%) | 5.7 / 23.1 | 0.0 |
| 12 | 8 | 5 | 25 | 8 | 4.0 | 56.4 | 96% | 93% (88% to 96%) | 8.7 / 18.0 | 0.0 |
| 13 | 3 | 3 | 25 | 8 | 5.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 448 | 16% / 50% / 34% | 14% / 57% / 28% | 15% / 59% / 26% | 10% / 56% / 34% | 5% | 3.3 |
| 2 | 559 | 18% / 49% / 33% | 14% / 59% / 27% | 16% / 58% / 26% | 12% / 54% / 34% | 5% | 3.4 |
| 3 | 730 | 23% / 50% / 27% | 15% / 58% / 26% | 18% / 58% / 24% | 14% / 53% / 33% | 4% | 3.2 |
| 4 | 728 | 23% / 50% / 27% | 18% / 60% / 23% | 21% / 60% / 19% | 17% / 54% / 29% | 6% | 3.1 |
| 5 | 1270 | 13% / 39% / 48% | 0% / 17% / 83% | - / - / - | - / - / - | 2% | - |
| 6 | 1304 | 12% / 38% / 49% | 5% / 44% / 52% | 4% / 42% / 54% | 3% / 20% / 77% | 3% | 5.0 |
| 7 | 1376 | 12% / 37% / 51% | 10% / 56% / 34% | 9% / 55% / 35% | 6% / 37% / 57% | 3% | 3.9 |
| 8 | 1506 | 12% / 38% / 51% | 11% / 58% / 31% | 11% / 57% / 32% | 6% / 36% / 58% | 3% | 4.1 |
| 9 | 1542 | 11% / 37% / 52% | 19% / 60% / 21% | 20% / 63% / 17% | 12% / 48% / 39% | 2% | 3.5 |
| 10 | 2099 | 8% / 34% / 58% | 0% / 46% / 54% | - / - / - | - / - / - | 2% | - |
| 11 | 2268 | 8% / 33% / 59% | 2% / 52% / 46% | 0% / 49% / 51% | 0% / 26% / 74% | 1% | 5.0 |
| 12 | 2370 | 7% / 32% / 61% | 5% / 51% / 44% | 10% / 45% / 45% | 8% / 32% / 60% | 2% | 5.1 |
| 13 | 2384 | 7% / 32% / 61% | 9% / 52% / 39% | 0% / 48% / 52% | 0% / 22% / 78% | 1% | 2.4 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 4% | 6% | 5% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 0% | 0% | - | - | Foundry 57%, Quench Hall 43% | Quench Hall 100% | - |
| 6 | 4% | 0% | 0% | 0% | Foundry 55%, Quench Hall 45% | Foundry 13%, Quench Hall 87% | Foundry 7%, Quench Hall 93% |
| 7 | 5% | 0% | 0% | 0% | Foundry 52%, Quench Hall 48% | Foundry 34%, Quench Hall 66% | Foundry 25%, Quench Hall 75% |
| 8 | 5% | 1% | 2% | 2% | Foundry 52%, Quench Hall 48% | Foundry 36%, Quench Hall 64% | Foundry 28%, Quench Hall 72% |
| 9 | 2% | 0% | 0% | 0% | Foundry 51%, Quench Hall 49% | Foundry 58%, Quench Hall 42% | Foundry 51%, Quench Hall 49% |
| 10 | 0% | 0% | - | - | Foundry 38%, Quench Hall 54%, Slag Deep 9% | Quench Hall 100% | - |
| 11 | 4% | 0% | 0% | 0% | Foundry 36%, Quench Hall 53%, Slag Deep 11% | Foundry 9%, Quench Hall 91% | Foundry 3%, Quench Hall 97% |
| 12 | 3% | 0% | 0% | 0% | Foundry 35%, Quench Hall 52%, Slag Deep 14% | Foundry 28%, Quench Hall 72% | Foundry 25%, Quench Hall 75% |
| 13 | 3% | 0% | 0% | 0% | Foundry 33%, Quench Hall 51%, Slag Deep 17% | Foundry 46%, Quench Hall 54% | Foundry 15%, Quench Hall 85% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 69%, scout 31% | 75% | 3% | brute 70%, scout 30% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 66%, scout 22%, spitter 12% | 66% | 5% | brute 70%, scout 23%, spitter 7% | 92% / 7% / 1% / 0% |
| 3 | 22 | strike 93%, shot 7% | brute 50%, scout 31%, skulker 13%, spitter 7% | 57% | 3% | brute 57%, scout 35%, spitter 4%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 39 | strike 94%, shot 6% | brute 44%, scout 24%, skulker 16%, relay 10%, spitter 6% | 53% | 3% | brute 46%, scout 31%, relay 15%, skulker 6% | 91% / 9% / 1% / 0% |
| 5 | 150 | strike 100% | riser 100% | 90% | 78% | riser 100% | 91% / 9% / 0% / 0% |
| 6 | 15 | strike 76%, shot 17%, floor 7% | brute 30%, bulwark 21%, spitter 17%, skulker 12%, scout 11% | 33% | 3% | brute 40%, bulwark 20%, scout 16%, spitter 10% | 90% / 9% / 1% / 0% |
| 7 | 51 | strike 88%, shot 7%, floor 6% | scout 34%, bulwark 18%, skulker 14%, brute 11%, ram 9% | 33% | 1% | scout 44%, bulwark 15%, skulker 13%, brute 11% | 82% / 15% / 3% / 0% |
| 8 | 96 | strike 81%, shot 12%, floor 7%, other 0% | brute 24%, skulker 23%, bulwark 21%, spitter 12%, scout 10% | 32% | 2% | skulker 24%, brute 24%, bulwark 19%, scout 16% | 83% / 14% / 2% / 0% |
| 9 | 119 | strike 86%, floor 7%, shot 6%, other 0% | skulker 36%, scout 17%, brute 14%, bulwark 11%, pod:seeder 7% | 37% | 2% | skulker 32%, brute 19%, scout 17%, bulwark 15% | 82% / 14% / 3% / 0% |
| 10 | 0 | strike 100% | blackheat 100% | 2% | 0% | blackheat 100% | 99% / 1% / 0% / 0% |
| 11 | 129 | other 45%, strike 35%, shot 14%, floor 6% | kind,x,y,sighter 45%, spitter 14%, brute 12%, skulker 10%, bulwark 7% | 34% | 0% | brute 37%, bulwark 23%, skulker 18%, spitter 12% | 76% / 19% / 4% / 1% |
| 12 | 122 | strike 91%, shot 8%, floor 1% | brute 32%, scout 28%, bulwark 20%, skulker 8%, spitter 8% | 47% | 0% | scout 27%, brute 24%, bulwark 22%, skulker 18% | 84% / 13% / 3% / 0% |
| 13 | 154 | strike 98%, floor 2% | scout 37%, skulker 34%, mite 17%, brute 9%, pod:seeder 2% | 26% | 0% | mite 63%, scout 22%, skulker 15% | 66% / 25% / 7% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 44% | 4% | 0.0 |
| 2 | 16% | 41% | 9% | 0.0 |
| 3 | 14% | 40% | 12% | 2.2 |
| 4 | 10% | 45% | 13% | 3.5 |
| 5 | 53% | 0% | 0% | 0.0 |
| 6 | 11% | 16% | 3% | 0.0 |
| 7 | 10% | 16% | 5% | 0.2 |
| 8 | 9% | 19% | 7% | 0.2 |
| 9 | 10% | 21% | 10% | 0.4 |
| 10 | 3% | 8% | 4% | 1.0 |
| 11 | 10% | 14% | 4% | 0.0 |
| 12 | 8% | 21% | 8% | 2.8 |
| 13 | 17% | 23% | 1% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 1.9 | rifle 95%, shotgun 5% | rifle 85%, shotgun 11%, melee 4%, aux 0% |
| 4 | 4.4 | rifle 91%, shotgun 8%, lance 1% | rifle 74%, shotgun 17%, lance 5%, melee 3%, aux 1% |
| 5 | 5.1 | rifle 89%, shotgun 7%, lance 3% | - |
| 6 | 7.5 | rifle 92%, lance 5%, shotgun 3%, mortar 0% | rifle 68%, lance 24%, shotgun 7%, melee 1%, aux 0% |
| 7 | 11.2 | rifle 86%, shotgun 8%, lance 5%, mortar 0% | rifle 56%, lance 23%, shotgun 15%, melee 5%, aux 1% |
| 8 | 9.8 | rifle 88%, shotgun 8%, lance 4%, mortar 0% | rifle 56%, lance 22%, shotgun 18%, melee 3%, aux 1%, katana 0% |
| 9 | 10.1 | rifle 80%, shotgun 16%, lance 4% | rifle 47%, shotgun 22%, melee 13%, lance 11%, aux 5%, katana 1% |
| 10 | 9.1 | rifle 88%, lance 8%, shotgun 4% | - |
| 11 | 14.2 | rifle 78%, lance 14%, shotgun 8% | lance 51%, rifle 33%, shotgun 14%, melee 2% |
| 12 | 21.8 | rifle 76%, lance 17%, shotgun 7% | lance 62%, rifle 27%, shotgun 10%, melee 1% |
| 13 | 7.3 | rifle 69%, shotgun 17%, lance 15% | rifle 44%, lance 26%, melee 22%, shotgun 7% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 35%, spitter 13% |
| 3 | brute 44%, scout 36%, skulker 10%, spitter 10% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | - |
| 6 | brute 30%, scout 24%, spitter 19%, skulker 13%, seeder 7%, bulwark 4%, relay 3% |
| 7 | scout 39%, ram 17%, brute 12%, spitter 10%, skulker 10%, bulwark 5%, relay 5%, seeder 3% |
| 8 | brute 22%, skulker 22%, spitter 17%, scout 14%, bulwark 9%, relay 9%, seeder 7% |
| 9 | mite 43%, skulker 18%, brute 10%, scout 10%, spitter 7%, relay 4%, seeder 4%, bulwark 4% |
| 10 | - |
| 11 | spitter 24%, scout 17%, brute 15%, skulker 11%, sighter 9%, seeder 8%, relay 8%, bulwark 7% |
| 12 | brute 23%, scout 19%, spitter 11%, skulker 10%, bulwark 8%, mite 8%, relay 6%, seeder 6%, arrestor 4% |
| 13 | mite 19%, spitter 16%, scout 16%, brute 16%, skulker 12%, bulwark 6%, seeder 6%, arrestor 3%, relay 3% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| shotgun | 226 | 0 | 0 |
| sunderArray | 220 | 56 | 7 |
| nanosplice | 219 | 52 | 25 |
| reaperLoop | 211 | 60 | 7 |
| burstChamber | 211 | 57 | 4 |
| piercing | 206 | 53 | 8 |
| scavenger | 204 | 51 | 12 |
| aegisLattice | 203 | 43 | 2 |
| magClamp | 200 | 52 | 7 |
| shockWeave | 200 | 51 | 4 |
| disruptor | 199 | 41 | 1 |
| kitingProtocol | 198 | 45 | 3 |
| strideProtocol | 197 | 50 | 11 |
| dorsalSheath | 196 | 49 | 17 |
| chokeChamber | 196 | 57 | 15 |
| slipstreamBaffles | 194 | 45 | 5 |
| threatReader | 194 | 41 | 11 |
| reverbChamber | 193 | 54 | 5 |
| anchorCradle | 190 | 46 | 8 |
| execution | 189 | 49 | 21 |
| deflectorMantle | 189 | 53 | 5 |
| fractureRail | 189 | 55 | 10 |
| ablativePlates | 188 | 56 | 2 |
| glassChamber | 187 | 49 | 7 |
| barbMesh | 183 | 50 | 11 |
| wakeLattice | 177 | 46 | 7 |
| reservoirMesh | 175 | 45 | 3 |
| counterCircuit | 169 | 47 | 3 |
| lance | 134 | 0 | 0 |
| mortar | 29 | 0 | 0 |
| katana | 16 | 0 | 0 |
