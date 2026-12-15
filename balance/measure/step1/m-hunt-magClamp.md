# Measurement: m-hunt-magClamp

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat magClamp, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 255 s, middle half 240 to 271 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 6. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 56.7 | 100% | 100% (100% to 100%) | 9.8 / 18.4 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 55.9 | 100% | 100% (100% to 100%) | 7.9 / 14.9 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 65.0 | 100% | 100% (100% to 100%) | 8.3 / 15.9 | 0.0 |
| 10 | 40 | 0 | 22 | 6 | 3.0 | 70.1 | 100% | 100% (100% to 100%) | 8.1 / 15.4 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 30% / 55% / 15% | 44% / 48% / 9% | 19% / 59% / 22% | 5% | 2.3 |
| 8 | 1175 | 16% / 43% / 41% | 38% / 49% / 13% | 50% / 43% / 7% | 17% / 63% / 20% | 4% | 2.1 |
| 9 | 1213 | 16% / 42% / 42% | 39% / 49% / 12% | 50% / 43% / 7% | 21% / 62% / 18% | 5% | 2.0 |
| 10 | 1393 | 13% / 41% / 46% | 48% / 43% / 9% | 63% / 32% / 5% | 27% / 60% / 12% | 3% | 1.8 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 1% | 1% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 2% | 2% | 2% | Foundry 70%, Quench Hall 30% | Foundry 96%, Quench Hall 4% | Foundry 95%, Quench Hall 5% |
| 9 | 3% | 2% | 3% | 3% | Foundry 68%, Quench Hall 32% | Foundry 93%, Quench Hall 7% | Foundry 93%, Quench Hall 7% |
| 10 | 13% | 1% | 1% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 95%, Quench Hall 4%, Slag Deep 1% | Foundry 95%, Quench Hall 4%, Slag Deep 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 339 | strike 85%, shot 11%, floor 4% | skulker 36%, brute 24%, bulwark 15%, spitter 11%, scout 8% | 33% | 2% | brute 35%, skulker 34%, spitter 10%, bulwark 9% | 83% / 14% / 3% / 0% |
| 8 | 561 | strike 73%, shot 15%, floor 11% | skulker 25%, brute 24%, spitter 15%, bulwark 14%, pod:seeder 11% | 30% | 2% | skulker 31%, brute 25%, spitter 18%, scout 14% | 78% / 18% / 4% / 1% |
| 9 | 910 | strike 75%, shot 13%, floor 12% | brute 30%, skulker 22%, spitter 13%, pod:seeder 12%, scout 11% | 31% | 1% | brute 36%, skulker 28%, spitter 15%, scout 14% | 77% / 18% / 5% / 1% |
| 10 | 1624 | strike 65%, shot 19%, floor 15% | brute 27%, spitter 19%, skulker 18%, pod:seeder 15%, bulwark 11% | 26% | 1% | brute 38%, skulker 29%, spitter 13%, scout 11% | 77% / 16% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 27% | 0% | 0.0 |
| 8 | 7% | 20% | 0% | 0.0 |
| 9 | 6% | 18% | 0% | 0.0 |
| 10 | 6% | 17% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 83%, melee 17% |
| 8 | 0.0 | rifle 100% | rifle 79%, melee 21% |
| 9 | 0.0 | rifle 100% | rifle 76%, melee 24% |
| 10 | 0.0 | rifle 100% | rifle 72%, melee 28% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, brute 16%, scout 13%, spitter 9%, relay 8%, bulwark 7%, seeder 5% |
| 9 | skulker 44%, scout 15%, brute 13%, spitter 11%, relay 6%, seeder 6%, bulwark 5% |
| 10 | skulker 41%, brute 14%, scout 14%, spitter 13%, relay 7%, bulwark 6%, seeder 5% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| glassChamber | 48 | 0 | 0 |
| reservoirMesh | 41 | 0 | 0 |
| kitingProtocol | 40 | 0 | 0 |
| slipstreamBaffles | 37 | 0 | 0 |
| disruptor | 37 | 0 | 0 |
| nanosplice | 35 | 0 | 0 |
| reverbChamber | 32 | 0 | 0 |
| ablativePlates | 32 | 0 | 0 |
| burstChamber | 31 | 0 | 0 |
| shotgun | 27 | 0 | 0 |
