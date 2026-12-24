# Measurement: boss2-full

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.37 (standard error 0.09), median 5, middle half 5 to 5, range 1 to 13.
- Share of runs entering wave: 2: 99%, 3: 99%, 4: 93%, 5: 88%, 6: 18%, 7: 17%, 8: 10%, 10: 3%, 12: 1%, 15: 0%, 20: 0%.
- Run length: median 139 s, middle half 126 to 160 s. Share of all play time spent in waves 1 and 2: 29%.
- What dealt the last blow: riser 71%, scout 10%, brute 8%, spitter 4%, skulker 3%, bulwark 2%, kind,x,y,sighter 1%, pod:seeder 1%.
- Where the last blow came from: out of view, unmarked 52%, in view 27%, out of view, marked 19%, underfoot 2%.
- Refits per run: median 4. Different modules offered in a run: median 10. Runs ending with three sockets full: 89%. Different socket sets at the end: 250 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.4 | 100% | 100% (87% to 100%) | 2.7 / 5.1 | 0.0 |
| 2 | 297 | 1 | 8 | 3 | 0.0 | 25.0 | 100% | 100% (86% to 100%) | 2.5 / 7.0 | 0.0 |
| 3 | 296 | 16 | 10 | 4 | 0.0 | 30.0 | 100% | 100% (81% to 100%) | 2.6 / 7.4 | 0.0 |
| 4 | 280 | 15 | 11 | 5 | 0.0 | 39.5 | 100% | 100% (87% to 100%) | 7.5 / 15.3 | 0.0 |
| 5 | 265 | 212 | 0 | 0 | 0.0 | 50.3 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 6 | 53 | 2 | 14 | 6 | 1.0 | 37.0 | 100% | 100% (92% to 100%) | 3.7 / 11.7 | 0.0 |
| 7 | 51 | 20 | 15 | 6 | 2.1 | 48.4 | 100% | 100% (93% to 100%) | 4.0 / 15.1 | 0.0 |
| 8 | 31 | 13 | 16 | 6 | 2.0 | 60.2 | 100% | 93% (84% to 100%) | 10.7 / 14.8 | 0.0 |
| 9 | 18 | 9 | 28 | 7 | 3.1 | 53.0 | 93% | 100% (92% to 100%) | 6.7 / 11.4 | 0.0 |
| 10 | 9 | 0 | 0 | 0 | 0.0 | 50.6 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 11 | 9 | 7 | 20 | 8 | 4.3 | 59.4 | 100% | 92% (88% to 96%) | 3.1 / 3.2 | 0.0 |
| 12 | 2 | 1 | 24 | 8 | 4.0 | 55.9 | 97% | 100% (100% to 100%) | 7.7 / 7.7 | 0.0 |
| 13 | 1 | 1 | 27 | 8 | 5.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 14% / 57% / 29% | 15% / 58% / 27% | 10% / 56% / 34% | 5% | 3.3 |
| 2 | 562 | 18% / 49% / 33% | 13% / 58% / 28% | 16% / 56% / 27% | 11% / 54% / 35% | 5% | 3.5 |
| 3 | 733 | 23% / 50% / 27% | 15% / 58% / 27% | 18% / 59% / 23% | 14% / 54% / 33% | 4% | 3.2 |
| 4 | 727 | 23% / 50% / 27% | 17% / 60% / 23% | 21% / 60% / 19% | 16% / 55% / 30% | 6% | 3.1 |
| 5 | 1102 | 15% / 40% / 45% | 0% / 76% / 24% | - / - / - | - / - / - | 1% | - |
| 6 | 1299 | 12% / 38% / 50% | 6% / 44% / 51% | 5% / 37% / 58% | 4% / 27% / 70% | 3% | 5.0 |
| 7 | 1371 | 12% / 37% / 52% | 18% / 46% / 36% | 19% / 46% / 35% | 7% / 42% / 51% | 3% | 3.9 |
| 8 | 1494 | 12% / 37% / 51% | 17% / 49% / 34% | 18% / 49% / 33% | 11% / 34% / 55% | 3% | 4.0 |
| 9 | 1537 | 11% / 37% / 52% | 17% / 65% / 18% | 24% / 55% / 21% | 10% / 48% / 42% | 2% | 3.3 |
| 10 | 1900 | 9% / 33% / 58% | 0% / 44% / 56% | - / - / - | - / - / - | 3% | - |
| 11 | 2253 | 8% / 33% / 59% | 0% / 57% / 43% | 0% / 58% / 42% | 0% / 24% / 76% | 2% | 4.0 |
| 12 | 2340 | 8% / 32% / 60% | 0% / 40% / 60% | 0% / 48% / 52% | 0% / 21% / 79% | 3% | 5.3 |
| 13 | 2460 | 9% / 33% / 58% | 0% / 15% / 85% | 0% / 0% / 100% | 0% / 0% / 100% | 0% | 5.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 24% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 0% | 0% | - | - | Foundry 100% | Foundry 100% | - |
| 6 | 4% | 0% | 0% | 0% | Foundry 83%, Quench Hall 17% | Foundry 100% | Foundry 100% |
| 7 | 5% | 0% | 0% | 0% | Foundry 79%, Quench Hall 21% | Foundry 100%, Quench Hall 0% | Foundry 100% |
| 8 | 5% | 4% | 5% | 4% | Foundry 77%, Quench Hall 23% | Foundry 100%, Quench Hall 0% | Foundry 100% |
| 9 | 2% | 4% | 2% | 2% | Foundry 75%, Quench Hall 25% | Foundry 86%, Quench Hall 14% | Foundry 86%, Quench Hall 14% |
| 10 | 0% | 0% | - | - | Foundry 60%, Quench Hall 40% | Quench Hall 100% | - |
| 11 | 4% | 0% | 0% | 0% | Foundry 53%, Quench Hall 36%, Slag Deep 11% | Quench Hall 100% | Quench Hall 100% |
| 12 | 3% | 0% | 0% | 0% | Foundry 51%, Quench Hall 35%, Slag Deep 14% | Quench Hall 100% | Quench Hall 100% |
| 13 | 3% | 0% | 0% | 0% | Foundry 53%, Quench Hall 31%, Slag Deep 16% | Quench Hall 100% | Quench Hall 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 67%, scout 33% | 74% | 4% | brute 68%, scout 32% | 93% / 6% / 1% / 0% |
| 2 | 0 | strike 88%, shot 12% | brute 69%, scout 20%, spitter 12% | 66% | 5% | brute 74%, scout 20%, spitter 6% | 92% / 7% / 1% / 0% |
| 3 | 23 | strike 92%, shot 8% | brute 51%, scout 28%, skulker 13%, spitter 8% | 55% | 3% | brute 60%, scout 31%, spitter 5%, skulker 4% | 91% / 8% / 1% / 0% |
| 4 | 39 | strike 94%, shot 6% | brute 46%, scout 21%, skulker 16%, relay 11%, spitter 6% | 52% | 3% | brute 50%, scout 25%, relay 16%, skulker 6% | 90% / 9% / 1% / 0% |
| 5 | 152 | strike 100% | riser 100% | 86% | 74% | riser 100% | 90% / 10% / 0% / 0% |
| 6 | 24 | strike 70%, floor 16%, shot 15% | brute 34%, bulwark 21%, pod:seeder 16%, spitter 15%, scout 8% | 42% | 1% | brute 54%, bulwark 31%, spitter 10%, scout 4% | 91% / 8% / 1% / 0% |
| 7 | 95 | strike 89%, shot 8%, floor 2%, other 1% | scout 39%, bulwark 18%, skulker 12%, ram 10%, brute 9% | 34% | 3% | scout 49%, skulker 17%, bulwark 13%, brute 8% | 84% / 13% / 2% / 0% |
| 8 | 102 | strike 74%, shot 20%, floor 6%, other 0% | skulker 22%, spitter 20%, brute 18%, scout 14%, bulwark 14% | 43% | 1% | brute 25%, skulker 22%, scout 20%, spitter 14% | 83% / 14% / 2% / 0% |
| 9 | 114 | strike 84%, shot 10%, floor 5%, other 1% | skulker 33%, scout 16%, bulwark 13%, spitter 10%, mite 10% | 30% | 1% | scout 21%, mite 18%, skulker 17%, brute 14% | 84% / 13% / 3% / 0% |
| 10 | 0 | strike 100% | blackheat 100% | 36% | 0% | blackheat 100% | 97% / 3% / 0% / 0% |
| 11 | 124 | other 59%, strike 28%, shot 10%, floor 3% | kind,x,y,sighter 59%, skulker 18%, spitter 10%, bulwark 5%, scout 4% | 40% | 0% | spitter 54%, skulker 35%, scout 11% | 64% / 29% / 7% / 1% |
| 12 | 108 | strike 97%, floor 3% | skulker 50%, bulwark 27%, brute 20%, pod:seeder 3% | 42% | 0% | skulker 61%, bulwark 39% | 82% / 12% / 5% / 1% |
| 13 | 106 | strike 100% | scout 75%, skulker 25% | 38% | 0% | scout 100% | 73% / 12% / 14% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 44% | 4% | 0.0 |
| 2 | 16% | 41% | 9% | 0.0 |
| 3 | 14% | 40% | 12% | 2.4 |
| 4 | 10% | 45% | 14% | 3.7 |
| 5 | 58% | 0% | 0% | 0.0 |
| 6 | 11% | 18% | 3% | 0.0 |
| 7 | 10% | 19% | 4% | 0.0 |
| 8 | 8% | 21% | 5% | 1.9 |
| 9 | 9% | 17% | 5% | 0.5 |
| 10 | 9% | 14% | 4% | 0.0 |
| 11 | 9% | 3% | 1% | 0.0 |
| 12 | 8% | 19% | 0% | 0.0 |
| 13 | 30% | 0% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 98%, melee 2% |
| 2 | 0.6 | rifle 98%, shotgun 2% | rifle 93%, shotgun 5%, melee 2%, aux 0% |
| 3 | 1.9 | rifle 95%, shotgun 5% | rifle 84%, shotgun 11%, melee 4%, aux 1% |
| 4 | 4.4 | rifle 91%, shotgun 8%, lance 1% | rifle 74%, shotgun 17%, lance 5%, melee 3%, aux 1% |
| 5 | 3.7 | rifle 89%, shotgun 8%, lance 4% | - |
| 6 | 6.4 | rifle 93%, lance 4%, shotgun 3%, mortar 0% | rifle 74%, lance 19%, shotgun 6%, melee 1%, aux 0% |
| 7 | 9.4 | rifle 83%, shotgun 13%, lance 4% | rifle 56%, shotgun 22%, lance 17%, melee 5%, aux 0% |
| 8 | 7.9 | rifle 89%, shotgun 8%, lance 2% | rifle 62%, shotgun 19%, lance 14%, melee 4%, aux 1% |
| 9 | 8.9 | rifle 85%, shotgun 13%, lance 1% | rifle 58%, shotgun 23%, melee 8%, lance 6%, aux 4% |
| 10 | 9.4 | rifle 95%, shotgun 3%, lance 2% | - |
| 11 | 8.2 | rifle 91%, shotgun 7%, lance 2% | rifle 56%, shotgun 21%, lance 19%, melee 4% |
| 12 | 18.5 | rifle 66%, lance 20%, shotgun 14% | lance 70%, rifle 15%, shotgun 9%, melee 6% |
| 13 | 8.0 | lance 67%, rifle 33% | lance 100% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 53%, scout 34%, spitter 13% |
| 3 | brute 44%, scout 36%, skulker 10%, spitter 10% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | - |
| 6 | brute 30%, scout 23%, spitter 19%, skulker 13%, seeder 7%, bulwark 4%, relay 3% |
| 7 | scout 41%, ram 16%, brute 11%, skulker 10%, spitter 9%, bulwark 6%, relay 4%, seeder 3% |
| 8 | brute 22%, spitter 19%, skulker 19%, scout 18%, bulwark 9%, relay 8%, seeder 5% |
| 9 | mite 43%, skulker 18%, scout 11%, spitter 8%, brute 7%, bulwark 5%, relay 5%, seeder 4% |
| 10 | - |
| 11 | spitter 27%, brute 17%, scout 16%, sighter 10%, skulker 9%, seeder 9%, bulwark 7%, relay 6% |
| 12 | skulker 23%, scout 19%, spitter 17%, brute 13%, bulwark 10%, relay 8%, seeder 6%, arrestor 4% |
| 13 | brute 30%, scout 30%, skulker 11%, seeder 7%, relay 7%, bulwark 7%, spitter 4%, arrestor 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 160 | 43 | 4 |
| nanosplice | 159 | 42 | 18 |
| shotgun | 153 | 0 | 0 |
| sunderArray | 151 | 41 | 4 |
| reverbChamber | 148 | 36 | 4 |
| strideProtocol | 146 | 39 | 6 |
| aegisLattice | 146 | 31 | 1 |
| kitingProtocol | 144 | 36 | 3 |
| piercing | 141 | 40 | 4 |
| magClamp | 141 | 41 | 4 |
| reaperLoop | 141 | 42 | 7 |
| deflectorMantle | 140 | 39 | 4 |
| dorsalSheath | 139 | 33 | 7 |
| threatReader | 139 | 32 | 5 |
| execution | 134 | 36 | 12 |
| scavenger | 133 | 34 | 7 |
| ablativePlates | 133 | 43 | 1 |
| fractureRail | 130 | 41 | 7 |
| anchorCradle | 130 | 34 | 7 |
| disruptor | 130 | 28 | 1 |
| slipstreamBaffles | 129 | 30 | 5 |
| wakeLattice | 129 | 39 | 8 |
| shockWeave | 124 | 29 | 3 |
| reservoirMesh | 123 | 36 | 1 |
| chokeChamber | 122 | 38 | 8 |
| counterCircuit | 122 | 35 | 2 |
| barbMesh | 122 | 42 | 6 |
| glassChamber | 121 | 33 | 1 |
| lance | 89 | 0 | 0 |
| mortar | 13 | 0 | 0 |
| katana | 4 | 0 | 0 |
