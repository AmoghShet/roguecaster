# Measurement: m-mixed-aegisLattice

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat aegisLattice, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 309 s, middle half 291 to 324 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 62.6 | 100% | 100% (100% to 100%) | 8.1 / 19.5 | 0.0 |
| 8 | 40 | 0 | 16 | 7 | 2.0 | 73.0 | 100% | 100% (100% to 100%) | 11.5 / 19.3 | 0.0 |
| 9 | 40 | 0 | 20 | 7 | 3.0 | 79.5 | 100% | 100% (100% to 100%) | 11.2 / 20.2 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 89.2 | 100% | 100% (100% to 100%) | 11.3 / 19.2 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 30% / 57% / 14% | 40% / 52% / 8% | 19% / 59% / 22% | 6% | 2.4 |
| 8 | 1175 | 16% / 43% / 41% | 38% / 51% / 11% | 49% / 45% / 7% | 20% / 62% / 18% | 5% | 2.6 |
| 9 | 1213 | 16% / 42% / 42% | 41% / 47% / 12% | 53% / 40% / 7% | 24% / 59% / 17% | 6% | 2.2 |
| 10 | 1393 | 13% / 41% / 46% | 36% / 52% / 11% | 46% / 46% / 8% | 19% / 65% / 17% | 5% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 1% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 5% | 5% | 5% | Foundry 70%, Quench Hall 30% | Foundry 93%, Quench Hall 7% | Foundry 92%, Quench Hall 8% |
| 9 | 3% | 2% | 2% | 2% | Foundry 68%, Quench Hall 32% | Foundry 92%, Quench Hall 8% | Foundry 92%, Quench Hall 8% |
| 10 | 13% | 7% | 6% | 5% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 91%, Quench Hall 2%, Slag Deep 7% | Foundry 91%, Quench Hall 3%, Slag Deep 6% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 338 | strike 70%, shot 21%, floor 9% | brute 30%, spitter 21%, bulwark 18%, scout 10%, skulker 9% | 28% | 1% | brute 40%, spitter 17%, scout 17%, bulwark 11% | 81% / 16% / 3% / 0% |
| 8 | 487 | strike 62%, shot 26%, floor 11% | spitter 26%, brute 26%, bulwark 20%, pod:seeder 11%, scout 7% | 22% | 1% | brute 37%, spitter 17%, bulwark 16%, scout 14% | 81% / 16% / 3% / 0% |
| 9 | 1036 | strike 64%, shot 22%, floor 15% | brute 30%, spitter 22%, pod:seeder 15%, bulwark 14%, scout 14% | 30% | 1% | brute 34%, scout 21%, spitter 19%, bulwark 13% | 74% / 20% / 5% / 0% |
| 10 | 1285 | strike 64%, shot 20%, floor 16% | brute 32%, spitter 20%, pod:seeder 15%, bulwark 15%, scout 11% | 28% | 1% | brute 42%, scout 17%, spitter 16%, bulwark 13% | 75% / 20% / 5% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 6% | 25% | 0% | 0.0 |
| 8 | 6% | 23% | 0% | 0.0 |
| 9 | 5% | 20% | 0% | 0.0 |
| 10 | 5% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 8 | 0.0 | rifle 100% | rifle 85%, melee 15% |
| 9 | 0.0 | rifle 100% | rifle 80%, melee 20% |
| 10 | 0.0 | rifle 100% | rifle 77%, melee 23% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 22%, scout 18%, spitter 17%, skulker 14%, bulwark 10%, relay 10%, seeder 8% |
| 9 | brute 23%, scout 23%, spitter 16%, skulker 13%, relay 9%, bulwark 9%, seeder 8% |
| 10 | brute 25%, scout 22%, spitter 16%, skulker 13%, bulwark 9%, relay 9%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 41 | 0 | 0 |
| ablativePlates | 41 | 0 | 0 |
| disruptor | 40 | 0 | 0 |
| reverbChamber | 39 | 0 | 0 |
| slipstreamBaffles | 39 | 0 | 0 |
| kitingProtocol | 35 | 0 | 0 |
| glassChamber | 35 | 0 | 0 |
| burstChamber | 34 | 0 | 0 |
| reservoirMesh | 29 | 0 | 0 |
| shotgun | 27 | 0 | 0 |
