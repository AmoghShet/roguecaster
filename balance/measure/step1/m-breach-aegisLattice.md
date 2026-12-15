# Measurement: m-breach-aegisLattice

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat aegisLattice, without none, elites 1, formation breach, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 277 s, middle half 260 to 292 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 19 | 5 | 2.0 | 57.7 | 100% | 100% (100% to 100%) | 11.7 / 17.8 | 0.0 |
| 8 | 40 | 0 | 21 | 6 | 2.0 | 64.7 | 100% | 100% (100% to 100%) | 12.0 / 20.4 | 0.0 |
| 9 | 40 | 0 | 25 | 6 | 3.0 | 73.1 | 100% | 100% (100% to 100%) | 11.5 / 18.3 | 0.0 |
| 10 | 40 | 0 | 26 | 6 | 3.0 | 81.5 | 100% | 100% (100% to 100%) | 11.1 / 16.7 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 31% / 55% / 14% | 44% / 49% / 7% | 18% / 65% / 17% | 4% | 1.8 |
| 8 | 1175 | 16% / 43% / 41% | 39% / 52% / 10% | 53% / 42% / 5% | 31% / 55% / 14% | 5% | 1.7 |
| 9 | 1213 | 15% / 42% / 42% | 44% / 48% / 9% | 57% / 39% / 5% | 31% / 56% / 13% | 5% | 1.7 |
| 10 | 1393 | 13% / 41% / 46% | 43% / 48% / 9% | 53% / 41% / 6% | 31% / 56% / 13% | 5% | 1.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 100% | Foundry 100% |
| 8 | 6% | 1% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 9 | 3% | 2% | 2% | 1% | Foundry 68%, Quench Hall 32% | Foundry 93%, Quench Hall 7% | Foundry 93%, Quench Hall 7% |
| 10 | 13% | 3% | 2% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 90%, Quench Hall 8%, Slag Deep 3% | Foundry 90%, Quench Hall 8%, Slag Deep 2% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 554 | strike 92%, shot 5%, floor 3% | scout 57%, brute 21%, skulker 7%, bulwark 6%, spitter 5% | 42% | 1% | scout 66%, brute 18%, skulker 7%, spitter 4% | 77% / 19% / 4% / 0% |
| 8 | 790 | strike 87%, shot 7%, floor 6% | scout 59%, brute 13%, bulwark 10%, spitter 7%, pod:seeder 6% | 39% | 1% | scout 69%, brute 12%, bulwark 7%, spitter 5% | 78% / 18% / 4% / 1% |
| 9 | 1774 | strike 84%, shot 9%, floor 7% | scout 54%, brute 21%, spitter 9%, pod:seeder 7%, bulwark 6% | 39% | 1% | scout 68%, brute 20%, spitter 4%, bulwark 4% | 77% / 16% / 6% / 1% |
| 10 | 2011 | strike 79%, shot 13%, floor 8% | scout 49%, brute 19%, spitter 13%, pod:seeder 8%, bulwark 6% | 36% | 1% | scout 68%, brute 17%, skulker 5%, spitter 4% | 75% / 18% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 24% | 0% | 0.0 |
| 8 | 6% | 24% | 0% | 0.0 |
| 9 | 6% | 20% | 0% | 0.0 |
| 10 | 5% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 74%, melee 26% |
| 8 | 0.0 | rifle 100% | rifle 71%, melee 29% |
| 9 | 0.0 | rifle 100% | rifle 67%, melee 33% |
| 10 | 0.0 | rifle 100% | rifle 69%, melee 31% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | scout 62%, brute 10%, skulker 9%, spitter 7%, relay 5%, bulwark 4%, seeder 3% |
| 8 | scout 61%, brute 9%, skulker 8%, spitter 7%, relay 5%, bulwark 5%, seeder 3% |
| 9 | scout 57%, brute 13%, spitter 9%, skulker 8%, relay 5%, bulwark 5%, seeder 3% |
| 10 | scout 54%, brute 13%, spitter 10%, skulker 9%, relay 5%, bulwark 5%, seeder 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 48 | 0 | 0 |
| glassChamber | 40 | 0 | 0 |
| burstChamber | 39 | 0 | 0 |
| nanosplice | 39 | 0 | 0 |
| reservoirMesh | 38 | 0 | 0 |
| disruptor | 36 | 0 | 0 |
| ablativePlates | 34 | 0 | 0 |
| reverbChamber | 33 | 0 | 0 |
| slipstreamBaffles | 31 | 0 | 0 |
| shotgun | 22 | 0 | 0 |
