# Measurement: m-hunt-shockWeave

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat shockWeave, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 257 s, middle half 243 to 272 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 52.7 | 100% | 100% (100% to 100%) | 9.3 / 20.1 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 59.4 | 100% | 100% (100% to 100%) | 7.7 / 16.1 | 0.0 |
| 9 | 40 | 0 | 20 | 7 | 3.0 | 66.3 | 100% | 100% (100% to 100%) | 8.6 / 16.1 | 0.0 |
| 10 | 40 | 0 | 22 | 6 | 3.0 | 70.6 | 100% | 100% (100% to 100%) | 8.3 / 20.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 30% / 53% / 16% | 42% / 50% / 9% | 19% / 62% / 19% | 5% | 2.3 |
| 8 | 1175 | 16% / 43% / 41% | 35% / 55% / 10% | 42% / 51% / 7% | 24% / 58% / 18% | 4% | 2.1 |
| 9 | 1213 | 16% / 42% / 42% | 41% / 49% / 10% | 54% / 42% / 5% | 26% / 59% / 15% | 4% | 1.9 |
| 10 | 1393 | 13% / 41% / 46% | 41% / 48% / 11% | 56% / 39% / 6% | 21% / 63% / 16% | 4% | 1.9 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 99%, Quench Hall 1% |
| 8 | 6% | 2% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 97%, Quench Hall 3% | Foundry 98%, Quench Hall 2% |
| 9 | 3% | 0% | 0% | 0% | Foundry 68%, Quench Hall 32% | Foundry 97%, Quench Hall 3% | Foundry 98%, Quench Hall 2% |
| 10 | 13% | 7% | 6% | 7% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 88%, Quench Hall 5%, Slag Deep 7% | Foundry 90%, Quench Hall 4%, Slag Deep 6% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 312 | strike 82%, shot 11%, floor 8% | skulker 36%, brute 24%, bulwark 12%, spitter 11%, scout 8% | 31% | 1% | skulker 38%, brute 27%, scout 12%, bulwark 10% | 82% / 15% / 3% / 0% |
| 8 | 482 | strike 80%, shot 12%, floor 8% | skulker 32%, brute 22%, bulwark 16%, spitter 12%, scout 10% | 34% | 2% | skulker 32%, brute 22%, bulwark 17%, spitter 16% | 78% / 17% / 4% / 0% |
| 9 | 879 | strike 76%, floor 13%, shot 11% | brute 28%, skulker 25%, pod:seeder 13%, bulwark 12%, spitter 11% | 32% | 1% | brute 34%, skulker 30%, bulwark 14%, scout 13% | 76% / 18% / 6% / 1% |
| 10 | 1467 | strike 71%, floor 15%, shot 13% | brute 34%, skulker 17%, pod:seeder 14%, spitter 13%, bulwark 12% | 33% | 1% | brute 43%, skulker 24%, spitter 13%, bulwark 10% | 74% / 19% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 29% | 0% | 0.0 |
| 8 | 7% | 22% | 0% | 0.0 |
| 9 | 6% | 22% | 0% | 0.0 |
| 10 | 6% | 20% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 8 | 0.0 | rifle 100% | rifle 83%, melee 17% |
| 9 | 0.0 | rifle 100% | rifle 76%, melee 24% |
| 10 | 0.0 | rifle 100% | rifle 77%, melee 23% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, scout 14%, brute 14%, spitter 11%, bulwark 7%, relay 6%, seeder 5% |
| 9 | skulker 45%, brute 13%, scout 13%, spitter 10%, bulwark 7%, relay 6%, seeder 6% |
| 10 | skulker 42%, brute 16%, scout 13%, spitter 9%, bulwark 8%, relay 6%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| disruptor | 48 | 0 | 0 |
| burstChamber | 46 | 0 | 0 |
| reservoirMesh | 41 | 0 | 0 |
| glassChamber | 35 | 0 | 0 |
| ablativePlates | 35 | 0 | 0 |
| slipstreamBaffles | 34 | 0 | 0 |
| reverbChamber | 33 | 0 | 0 |
| nanosplice | 33 | 0 | 0 |
| kitingProtocol | 31 | 0 | 0 |
| shotgun | 24 | 0 | 0 |
