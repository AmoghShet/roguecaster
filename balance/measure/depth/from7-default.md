# Measurement: depth/from7-default

150 seeded runs from seed 1. Options: max-wave 20, mortal-from 1, own all, upgrades 1, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 7, cache 0, intercept 0. Scripted player: tools/balance/pilot.js.

- Last wave: mean 7.43 (standard error 0.05), median 7, middle half 7 to 8, range 7 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 39%, 10: 1%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 32 s, middle half 16 to 73 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: scout 37%, brute 22%, skulker 15%, bulwark 10%, pod:seeder 7%, spitter 5%, ram 4%, id,kind,x,y 1%.
- Where the last blow came from: in view 56%, out of view, marked 37%, underfoot 7%.
- Refits per run: median 0. Different modules offered in a run: median 0. Runs ending with three sockets full: 53%. Different socket sets at the end: 123 in 150 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 150 | 92 | 15 | 6 | 2.1 | 57.3 | 100% | 84% (58% to 100%) | 9.0 / 19.0 | 0.0 |
| 8 | 58 | 52 | 16 | 6 | 2.1 | 59.0 | 93% | 84% (49% to 97%) | 6.8 / 10.0 | 0.0 |
| 9 | 6 | 5 | 29 | 7 | 3.0 | 34.2 | 91% | 94% (94% to 94%) | 4.8 / 4.8 | 0.0 |
| 10 | 1 | 1 | 19 | 7 | 3.0 | - | 100% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1022 | 16% / 43% / 41% | 21% / 56% / 22% | 31% / 55% / 15% | 15% / 55% / 30% | 3% | 2.7 |
| 8 | 1150 | 16% / 43% / 42% | 25% / 56% / 19% | 32% / 51% / 17% | 20% / 48% / 32% | 2% | 2.9 |
| 9 | 1236 | 15% / 43% / 43% | 25% / 57% / 18% | 36% / 53% / 11% | 12% / 69% / 18% | 1% | 2.6 |
| 10 | 1413 | 12% / 40% / 48% | 24% / 76% / 0% | 25% / 75% / 0% | 75% / 25% / 0% | 0% | 3.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100%, Quench Hall 0% | Foundry 100%, Quench Hall 0% |
| 8 | 6% | 1% | 1% | 1% | Foundry 70%, Quench Hall 30% | Foundry 95%, Quench Hall 5% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 4% | 8% | 8% | Foundry 69%, Quench Hall 31% | Foundry 92%, Quench Hall 8% | Foundry 91%, Quench Hall 9% |
| 10 | 13% | 0% | 0% | 0% | Foundry 60%, Quench Hall 27%, Slag Deep 13% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 108 | strike 87%, shot 7%, floor 6%, other 1% | scout 40%, skulker 15%, brute 14%, bulwark 10%, spitter 7% | 43% | 2% | scout 55%, brute 15%, skulker 11%, ram 6% | 83% / 14% / 3% / 0% |
| 8 | 114 | strike 84%, shot 10%, floor 5%, other 0% | skulker 29%, brute 26%, scout 17%, bulwark 13%, spitter 10% | 32% | 2% | brute 34%, scout 24%, skulker 24%, spitter 10% | 81% / 16% / 3% / 0% |
| 9 | 154 | strike 73%, shot 26%, floor 1% | skulker 42%, spitter 26%, brute 15%, scout 14%, pod:seeder 1% | 31% | 3% | brute 37%, skulker 36%, spitter 17%, scout 8% | 78% / 17% / 5% / 0% |
| 10 | 98 | strike 100% | scout 41%, brute 33%, skulker 27% | 33% | 0% | brute 100% | 83% / 15% / 2% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 10% | 27% | 9% | 0.6 |
| 8 | 13% | 22% | 13% | 2.7 |
| 9 | 14% | 22% | 15% | 2.8 |
| 10 | 21% | 29% | 5% | 0.7 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 6.3 | rifle 88%, shotgun 11%, lance 1%, mortar 1% | rifle 60%, shotgun 24%, melee 10%, lance 6%, aux 1% |
| 8 | 5.3 | rifle 81%, shotgun 17%, lance 2%, mortar 1% | rifle 49%, shotgun 27%, melee 13%, lance 9%, katana 2%, aux 0% |
| 9 | 10.5 | rifle 80%, shotgun 14%, lance 6% | rifle 44%, melee 18%, lance 14%, shotgun 12%, katana 11% |
| 10 | 4.0 | rifle 87%, lance 13% | lance 75%, rifle 25% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 38%, ram 17%, brute 12%, skulker 10%, spitter 9%, relay 6%, bulwark 5%, seeder 3% |
| 8 | brute 25%, skulker 18%, spitter 17%, scout 15%, bulwark 10%, relay 9%, seeder 6% |
| 9 | mite 42%, skulker 18%, scout 12%, brute 9%, spitter 8%, seeder 4%, relay 4%, bulwark 2% |
| 10 | brute 32%, scout 16%, skulker 16%, relay 11%, bulwark 11%, spitter 11%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| piercing | 14 | 0 | 1 |
| execution | 10 | 2 | 0 |
| reaperLoop | 10 | 2 | 1 |
| disruptor | 10 | 8 | 0 |
| deflectorMantle | 9 | 3 | 0 |
| shockWeave | 9 | 0 | 0 |
| aegisLattice | 8 | 0 | 0 |
| kitingProtocol | 8 | 5 | 0 |
| slipstreamBaffles | 8 | 3 | 0 |
| reverbChamber | 8 | 1 | 1 |
| sunderArray | 7 | 2 | 1 |
| anchorCradle | 7 | 5 | 0 |
| wakeLattice | 6 | 3 | 0 |
| ablativePlates | 6 | 0 | 0 |
| shotgun | 6 | 0 | 0 |
| dorsalSheath | 6 | 0 | 0 |
| burstChamber | 6 | 0 | 1 |
| reservoirMesh | 6 | 0 | 0 |
| nanosplice | 6 | 0 | 2 |
| strideProtocol | 6 | 5 | 0 |
| threatReader | 6 | 4 | 0 |
| counterCircuit | 4 | 0 | 1 |
| lance | 4 | 0 | 0 |
| magClamp | 4 | 3 | 1 |
| mortar | 4 | 0 | 0 |
| scavenger | 4 | 2 | 0 |
| glassChamber | 4 | 1 | 0 |
| chokeChamber | 3 | 0 | 1 |
| katana | 3 | 0 | 0 |
| fractureRail | 3 | 0 | 0 |
