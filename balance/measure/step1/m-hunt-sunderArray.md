# Measurement: m-hunt-sunderArray

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat sunderArray, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 247 s, middle half 231 to 272 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 54.9 | 100% | 100% (100% to 100%) | 10.6 / 19.5 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 58.1 | 100% | 100% (100% to 100%) | 10.3 / 19.4 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 65.2 | 100% | 100% (100% to 100%) | 10.6 / 17.8 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 73.6 | 100% | 100% (100% to 100%) | 10.6 / 18.8 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 28% / 55% / 16% | 40% / 51% / 9% | 22% / 59% / 19% | 5% | 2.4 |
| 8 | 1175 | 16% / 43% / 41% | 40% / 50% / 10% | 50% / 43% / 7% | 27% / 54% / 19% | 5% | 2.2 |
| 9 | 1213 | 16% / 42% / 42% | 47% / 46% / 8% | 60% / 36% / 4% | 30% / 60% / 11% | 5% | 1.9 |
| 10 | 1393 | 13% / 41% / 46% | 40% / 49% / 11% | 53% / 40% / 7% | 23% / 63% / 14% | 5% | 2.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 1% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 1% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 93%, Quench Hall 7% | Foundry 94%, Quench Hall 6% |
| 9 | 3% | 0% | 1% | 0% | Foundry 68%, Quench Hall 32% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 10 | 13% | 0% | 0% | 0% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 85%, Quench Hall 14%, Slag Deep 1% | Foundry 88%, Quench Hall 11%, Slag Deep 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 256 | strike 85%, shot 10%, floor 5% | skulker 36%, brute 21%, bulwark 17%, spitter 10%, scout 9% | 37% | 3% | skulker 31%, brute 24%, bulwark 17%, spitter 12% | 80% / 16% / 3% / 0% |
| 8 | 413 | strike 77%, floor 14%, shot 9% | skulker 32%, brute 17%, bulwark 16%, pod:seeder 14%, scout 11% | 30% | 2% | skulker 34%, scout 19%, bulwark 17%, brute 14% | 81% / 15% / 3% / 1% |
| 9 | 817 | strike 74%, shot 14%, floor 12% | skulker 27%, brute 24%, spitter 14%, bulwark 13%, pod:seeder 12% | 31% | 1% | skulker 34%, brute 28%, spitter 13%, scout 12% | 79% / 15% / 6% / 1% |
| 10 | 1046 | strike 68%, shot 18%, floor 14% | brute 26%, skulker 21%, spitter 18%, pod:seeder 14%, scout 10% | 27% | 1% | brute 34%, skulker 30%, spitter 16%, scout 13% | 79% / 16% / 4% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 29% | 0% | 0.0 |
| 8 | 7% | 24% | 0% | 0.0 |
| 9 | 6% | 23% | 0% | 0.0 |
| 10 | 6% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 87%, melee 13% |
| 8 | 0.0 | rifle 100% | rifle 84%, melee 16% |
| 9 | 0.0 | rifle 100% | rifle 77%, melee 23% |
| 10 | 0.0 | rifle 100% | rifle 81%, melee 19% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, brute 14%, scout 14%, spitter 10%, bulwark 7%, seeder 7%, relay 6% |
| 9 | skulker 45%, brute 15%, scout 12%, spitter 11%, bulwark 7%, relay 6%, seeder 5% |
| 10 | skulker 41%, brute 14%, scout 14%, spitter 12%, bulwark 7%, relay 6%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| reverbChamber | 42 | 0 | 0 |
| disruptor | 42 | 0 | 0 |
| nanosplice | 41 | 0 | 0 |
| ablativePlates | 41 | 0 | 0 |
| burstChamber | 39 | 0 | 0 |
| slipstreamBaffles | 36 | 0 | 0 |
| glassChamber | 34 | 0 | 0 |
| reservoirMesh | 34 | 0 | 0 |
| kitingProtocol | 28 | 0 | 0 |
| shotgun | 23 | 0 | 0 |
