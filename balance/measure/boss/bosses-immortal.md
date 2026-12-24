# Measurement: boss/bosses-immortal

40 seeded runs from seed 1. Options: max-wave 23, mortal-from 26, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 15, cache 0, intercept 0, module-gain game, frame-health game, slope game. Scripted player: tools/balance/pilot.js.

- Last wave: mean 22.27 (standard error 0.30), median 23, middle half 23 to 23, range 15 to 23.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 100%, 15: 100%, 20: 90%.
- Run length: median 920 s, middle half 764 to 1043 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: brute 36%, spitter 27%, scout 18%, assay 18%.
- Where the last blow came from: out of view, marked 64%, in view 36%.
- Refits per run: median 8. Different modules offered in a run: median 17. Runs ending with three sockets full: 98%. Different socket sets at the end: 40 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 15 | 40 | 2 | 0 | 0 | 0.0 | 76.9 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 16 | 38 | 0 | 32 | 9 | 6.2 | 86.7 | 100% | 100% (100% to 100%) | 2.9 / 10.5 | 0.0 |
| 17 | 38 | 0 | 32 | 9 | 7.2 | 97.5 | 100% | 100% (100% to 100%) | 3.0 / 24.0 | 0.0 |
| 18 | 38 | 0 | 34 | 9 | 7.2 | 100.8 | 100% | 100% (100% to 100%) | 4.8 / 20.5 | 0.0 |
| 19 | 38 | 2 | 35 | 9 | 8.2 | 105.1 | 100% | 100% (100% to 100%) | 6.0 / 15.3 | 0.0 |
| 20 | 36 | 0 | 0 | 0 | 0.0 | 129.5 | 100% | 0% (0% to 0%) | - / - | 0.0 |
| 21 | 36 | 1 | 38 | 9 | 9.3 | 119.4 | 100% | 100% (100% to 100%) | 3.5 / 24.6 | 0.0 |
| 22 | 35 | 3 | 38 | 9 | 9.2 | 116.6 | 100% | 100% (100% to 100%) | 4.0 / 16.1 | 0.0 |
| 23 | 32 | 3 | 38 | 8 | 10.1 | 99.8 | 100% | 100% (100% to 100%) | 6.2 / 18.6 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 15 | 3091 | 6% / 31% / 62% | 0% / 53% / 47% | - / - / - | - / - / - | 2% | - |
| 16 | 3174 | 6% / 32% / 62% | 1% / 72% / 27% | 1% / 75% / 24% | 0% / 46% / 53% | 3% | 2.8 |
| 17 | 3338 | 6% / 32% / 62% | 7% / 69% / 24% | 7% / 71% / 22% | 6% / 48% / 46% | 3% | 2.5 |
| 18 | 3399 | 6% / 32% / 62% | 14% / 65% / 21% | 18% / 64% / 18% | 11% / 49% / 40% | 3% | 2.3 |
| 19 | 3445 | 6% / 32% / 62% | 19% / 61% / 20% | 21% / 62% / 17% | 11% / 53% / 36% | 3% | 2.3 |
| 20 | 3924 | 5% / 31% / 64% | 1% / 21% / 78% | - / - / - | - / - / - | 2% | - |
| 21 | 4019 | 5% / 31% / 64% | 3% / 67% / 30% | 2% / 71% / 28% | 1% / 46% / 53% | 3% | 2.6 |
| 22 | 4122 | 5% / 31% / 64% | 11% / 63% / 26% | 13% / 65% / 21% | 6% / 50% / 44% | 3% | 2.4 |
| 23 | 4230 | 5% / 31% / 64% | 18% / 60% / 22% | 25% / 56% / 18% | 18% / 47% / 34% | 2% | 2.2 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 15 | 0% | 0% | - | - | Foundry 28%, Quench Hall 52%, Slag Deep 15%, Synod Vault 5% | Quench Hall 100% | - |
| 16 | 2% | 0% | 0% | 0% | Foundry 28%, Quench Hall 50%, Slag Deep 15%, Synod Vault 7% | Foundry 2%, Quench Hall 98% | Foundry 2%, Quench Hall 98% |
| 17 | 3% | 0% | 0% | 0% | Foundry 27%, Quench Hall 50%, Slag Deep 15%, Synod Vault 8% | Foundry 16%, Quench Hall 80%, Slag Deep 3% | Foundry 15%, Quench Hall 83%, Slag Deep 2% |
| 18 | 2% | 0% | 0% | 0% | Foundry 27%, Quench Hall 49%, Slag Deep 15%, Synod Vault 10% | Foundry 29%, Quench Hall 64%, Slag Deep 7% | Foundry 29%, Quench Hall 65%, Slag Deep 6% |
| 19 | 1% | 1% | 1% | 1% | Foundry 26%, Quench Hall 48%, Slag Deep 15%, Synod Vault 11% | Foundry 34%, Quench Hall 52%, Slag Deep 12%, Synod Vault 2% | Foundry 33%, Quench Hall 53%, Slag Deep 12%, Synod Vault 2% |
| 20 | 3% | 0% | - | - | Foundry 24%, Quench Hall 53%, Slag Deep 13%, Synod Vault 10% | Quench Hall 100% | - |
| 21 | 3% | 0% | 0% | 0% | Foundry 24%, Quench Hall 52%, Slag Deep 14%, Synod Vault 10% | Foundry 6%, Quench Hall 86%, Slag Deep 4%, Synod Vault 4% | Foundry 3%, Quench Hall 91%, Slag Deep 3%, Synod Vault 2% |
| 22 | 2% | 0% | 0% | 0% | Foundry 24%, Quench Hall 51%, Slag Deep 14%, Synod Vault 11% | Foundry 19%, Quench Hall 75%, Slag Deep 5%, Synod Vault 0% | Foundry 18%, Quench Hall 74%, Slag Deep 8% |
| 23 | 2% | 0% | 0% | 0% | Foundry 24%, Quench Hall 51%, Slag Deep 14%, Synod Vault 11% | Foundry 29%, Quench Hall 64%, Slag Deep 5%, Synod Vault 2% | Foundry 35%, Quench Hall 58%, Slag Deep 6%, Synod Vault 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 15 | 127 | strike 100% | assay 100% | 71% | 0% | assay 100% | 94% / 6% / 0% / 0% |
| 16 | 1401 | strike 86%, shot 7%, other 4%, floor 4% | brute 35%, scout 26%, skulker 11%, bulwark 10%, spitter 7% | 51% | 1% | brute 41%, scout 27%, skulker 13%, bulwark 8% | 57% / 27% / 13% / 2% |
| 17 | 1745 | strike 83%, shot 9%, floor 5%, other 3% | brute 38%, scout 23%, skulker 10%, spitter 9%, bulwark 9% | 46% | 0% | brute 43%, scout 23%, skulker 13%, spitter 10% | 60% / 26% / 12% / 2% |
| 18 | 1699 | strike 81%, shot 11%, floor 6%, other 2% | scout 31%, brute 26%, spitter 11%, skulker 9%, bulwark 9% | 50% | 1% | scout 36%, brute 29%, skulker 11%, spitter 9% | 63% / 24% / 11% / 3% |
| 19 | 2265 | strike 73%, shot 15%, floor 8%, other 4% | scout 29%, brute 26%, spitter 15%, bulwark 8%, skulker 8% | 45% | 1% | scout 37%, brute 33%, spitter 12%, skulker 9% | 61% / 25% / 11% / 3% |
| 20 | 749 | other 100% | other 100% | - | - | - | 96% / 4% / 0% / 0% |
| 21 | 3603 | strike 85%, shot 8%, floor 5%, other 3% | brute 32%, scout 29%, skulker 12%, bulwark 8%, spitter 8% | 52% | 1% | brute 34%, scout 32%, skulker 14%, spitter 8% | 55% / 28% / 14% / 3% |
| 22 | 3571 | strike 79%, shot 12%, floor 6%, other 3% | brute 33%, scout 28%, spitter 12%, bulwark 9%, skulker 6% | 49% | 1% | brute 39%, scout 30%, spitter 11%, skulker 7% | 55% / 29% / 13% / 4% |
| 23 | 2516 | strike 76%, shot 13%, floor 7%, other 3% | brute 30%, scout 28%, spitter 13%, skulker 9%, pod:seeder 7% | 47% | 0% | brute 37%, scout 31%, skulker 12%, spitter 10% | 61% / 26% / 11% / 3% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 15 | 25% | 3% | 0% | 0.0 |
| 16 | 5% | 4% | 0% | 0.0 |
| 17 | 4% | 8% | 0% | 0.0 |
| 18 | 4% | 9% | 0% | 0.0 |
| 19 | 4% | 7% | 0% | 0.0 |
| 20 | 1% | 19% | 0% | 0.1 |
| 21 | 3% | 8% | 0% | 0.0 |
| 22 | 4% | 6% | 0% | 0.0 |
| 23 | 4% | 9% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 15 | 7.5 | rifle 97%, shotgun 2%, lance 1%, mortar 0% | - |
| 16 | 18.6 | rifle 88%, shotgun 10%, mortar 1%, lance 1% | rifle 52%, shotgun 16%, melee 14%, katana 8%, lance 6%, aux 4% |
| 17 | 21.2 | rifle 89%, shotgun 10%, mortar 1%, lance 1% | rifle 51%, shotgun 18%, melee 15%, katana 9%, lance 4%, aux 3% |
| 18 | 20.6 | rifle 88%, shotgun 11%, mortar 1%, lance 0% | rifle 42%, melee 22%, shotgun 21%, katana 8%, lance 4%, aux 3% |
| 19 | 25.9 | rifle 82%, shotgun 17%, mortar 1%, lance 1% | rifle 42%, shotgun 26%, melee 17%, katana 7%, lance 5%, aux 2% |
| 20 | 6.9 | rifle 97%, shotgun 2%, lance 2% | - |
| 21 | 30.4 | rifle 86%, shotgun 12%, lance 1%, mortar 1% | rifle 44%, shotgun 20%, melee 15%, katana 10%, lance 8%, aux 3% |
| 22 | 23.7 | rifle 84%, shotgun 15%, mortar 1%, lance 1% | rifle 42%, shotgun 22%, melee 18%, katana 11%, lance 4%, aux 4% |
| 23 | 23.1 | rifle 85%, shotgun 13%, lance 1%, mortar 1% | rifle 36%, shotgun 20%, melee 20%, katana 14%, lance 6%, aux 4% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 15 | - |
| 16 | scout 21%, brute 18%, skulker 14%, mite 12%, spitter 11%, bulwark 6%, relay 6%, seeder 5%, arrestor 3% |
| 17 | scout 23%, brute 18%, skulker 13%, spitter 12%, mite 11%, bulwark 6%, relay 6%, seeder 5%, arrestor 3% |
| 18 | scout 19%, mite 17%, skulker 17%, brute 16%, spitter 9%, bulwark 6%, seeder 5%, relay 5%, arrestor 3% |
| 19 | scout 24%, brute 18%, spitter 12%, skulker 11%, mite 11%, bulwark 6%, seeder 5%, relay 5%, arrestor 3% |
| 20 | - |
| 21 | scout 24%, brute 17%, skulker 13%, spitter 11%, mite 8%, bulwark 6%, arrestor 5%, seeder 5%, relay 5% |
| 22 | scout 23%, brute 19%, skulker 12%, spitter 12%, mite 8%, bulwark 7%, seeder 5%, arrestor 5%, relay 5% |
| 23 | scout 21%, mite 20%, brute 15%, skulker 12%, spitter 10%, arrestor 5%, bulwark 5%, seeder 4%, relay 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| slipstreamBaffles | 41 | 6 | 1 |
| ablativePlates | 40 | 3 | 1 |
| strideProtocol | 38 | 2 | 2 |
| dorsalSheath | 36 | 3 | 3 |
| burstChamber | 36 | 2 | 1 |
| execution | 35 | 2 | 3 |
| kitingProtocol | 35 | 5 | 1 |
| reverbChamber | 34 | 2 | 5 |
| nanosplice | 34 | 3 | 0 |
| magClamp | 33 | 5 | 0 |
| reaperLoop | 33 | 2 | 3 |
| glassChamber | 32 | 3 | 1 |
| piercing | 30 | 2 | 3 |
| reservoirMesh | 29 | 3 | 2 |
| chokeChamber | 29 | 3 | 0 |
| shotgun | 29 | 0 | 0 |
| wakeLattice | 28 | 6 | 0 |
| counterCircuit | 25 | 5 | 6 |
| anchorCradle | 25 | 4 | 1 |
| barbMesh | 25 | 4 | 4 |
| shockWeave | 25 | 6 | 4 |
| aegisLattice | 23 | 1 | 5 |
| sunderArray | 23 | 2 | 1 |
| threatReader | 22 | 0 | 1 |
| fractureRail | 22 | 3 | 4 |
| deflectorMantle | 22 | 2 | 3 |
| scavenger | 22 | 2 | 0 |
| disruptor | 20 | 4 | 1 |
| mortar | 17 | 0 | 0 |
| katana | 17 | 0 | 0 |
| lance | 13 | 0 | 0 |
