# Measurement: m-mixed-threatReader

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat threatReader, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 290 s, middle half 270 to 308 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 60.4 | 100% | 100% (100% to 100%) | 11.3 / 20.2 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 66.3 | 100% | 100% (100% to 100%) | 8.7 / 20.0 | 0.0 |
| 9 | 40 | 0 | 20 | 7 | 3.0 | 77.9 | 100% | 100% (100% to 100%) | 13.8 / 20.6 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 79.8 | 100% | 100% (100% to 100%) | 8.3 / 17.1 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 25% / 57% / 17% | 32% / 54% / 14% | 18% / 51% / 30% | 5% | 2.5 |
| 8 | 1175 | 16% / 43% / 41% | 38% / 51% / 11% | 46% / 46% / 8% | 26% / 57% / 16% | 5% | 2.4 |
| 9 | 1213 | 15% / 42% / 42% | 39% / 49% / 12% | 49% / 43% / 8% | 27% / 57% / 16% | 6% | 2.3 |
| 10 | 1393 | 13% / 41% / 46% | 38% / 51% / 11% | 44% / 47% / 9% | 21% / 57% / 21% | 5% | 2.2 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 99%, Quench Hall 1% |
| 8 | 6% | 2% | 3% | 3% | Foundry 70%, Quench Hall 30% | Foundry 94%, Quench Hall 6% | Foundry 93%, Quench Hall 7% |
| 9 | 3% | 1% | 2% | 2% | Foundry 68%, Quench Hall 32% | Foundry 93%, Quench Hall 7% | Foundry 93%, Quench Hall 7% |
| 10 | 13% | 3% | 3% | 3% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 92%, Quench Hall 5%, Slag Deep 4% | Foundry 91%, Quench Hall 5%, Slag Deep 3% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 251 | strike 81%, shot 12%, floor 7% | brute 31%, bulwark 17%, scout 16%, skulker 14%, spitter 12% | 34% | 3% | brute 32%, scout 17%, skulker 17%, spitter 15% | 82% / 16% / 3% / 0% |
| 8 | 389 | strike 69%, shot 18%, floor 13% | brute 25%, spitter 18%, scout 16%, bulwark 15%, pod:seeder 13% | 27% | 2% | scout 24%, brute 22%, spitter 19%, bulwark 16% | 81% / 16% / 3% / 0% |
| 9 | 683 | strike 70%, shot 17%, floor 12% | brute 37%, spitter 17%, scout 13%, pod:seeder 12%, bulwark 11% | 32% | 1% | brute 46%, spitter 19%, scout 16%, skulker 9% | 80% / 16% / 4% / 1% |
| 10 | 1030 | strike 64%, shot 18%, floor 18% | brute 34%, spitter 18%, pod:seeder 17%, bulwark 12%, scout 12% | 28% | 1% | brute 46%, spitter 18%, scout 15%, bulwark 9% | 76% / 19% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 28% | 0% | 0.0 |
| 8 | 6% | 26% | 0% | 0.0 |
| 9 | 5% | 24% | 0% | 0.0 |
| 10 | 5% | 18% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 8 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 9 | 0.0 | rifle 100% | rifle 82%, melee 18% |
| 10 | 0.0 | rifle 100% | rifle 80%, melee 20% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 23%, scout 19%, spitter 17%, skulker 16%, relay 10%, bulwark 8%, seeder 7% |
| 9 | brute 25%, scout 22%, spitter 16%, skulker 14%, relay 9%, bulwark 8%, seeder 7% |
| 10 | brute 25%, scout 23%, spitter 16%, skulker 13%, relay 8%, bulwark 8%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 45 | 0 | 0 |
| reverbChamber | 43 | 0 | 0 |
| reservoirMesh | 41 | 0 | 0 |
| disruptor | 41 | 0 | 0 |
| slipstreamBaffles | 40 | 0 | 0 |
| glassChamber | 38 | 0 | 0 |
| kitingProtocol | 33 | 0 | 0 |
| burstChamber | 30 | 0 | 0 |
| nanosplice | 25 | 0 | 0 |
| shotgun | 24 | 0 | 0 |
