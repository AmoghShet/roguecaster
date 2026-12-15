# Measurement: m-hunt-reverbChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reverbChamber, without none, elites 1, formation hunt, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 245 s, middle half 226 to 260 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 5 | 2.0 | 52.6 | 100% | 100% (100% to 100%) | 7.8 / 18.7 | 0.0 |
| 8 | 40 | 0 | 17 | 6 | 2.0 | 57.2 | 100% | 100% (100% to 100%) | 8.6 / 17.5 | 0.0 |
| 9 | 40 | 0 | 20 | 6 | 3.0 | 62.6 | 100% | 100% (100% to 100%) | 11.9 / 20.3 | 0.0 |
| 10 | 40 | 0 | 21 | 6 | 3.0 | 70.5 | 100% | 100% (100% to 100%) | 10.3 / 23.5 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 28% / 58% / 15% | 40% / 53% / 7% | 18% / 62% / 20% | 5% | 2.3 |
| 8 | 1175 | 16% / 43% / 41% | 38% / 50% / 12% | 51% / 42% / 6% | 27% / 55% / 18% | 4% | 2.2 |
| 9 | 1213 | 15% / 42% / 42% | 35% / 50% / 15% | 45% / 45% / 10% | 25% / 54% / 21% | 5% | 2.2 |
| 10 | 1393 | 13% / 41% / 46% | 43% / 46% / 11% | 60% / 33% / 7% | 26% / 62% / 12% | 4% | 2.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 1% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 96%, Quench Hall 4% | Foundry 97%, Quench Hall 3% |
| 9 | 3% | 3% | 6% | 4% | Foundry 68%, Quench Hall 32% | Foundry 86%, Quench Hall 14% | Foundry 86%, Quench Hall 14% |
| 10 | 13% | 0% | 0% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 93%, Quench Hall 6%, Slag Deep 0% | Foundry 94%, Quench Hall 6%, Slag Deep 0% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 266 | strike 87%, shot 9%, floor 5% | skulker 38%, brute 22%, bulwark 17%, spitter 9%, scout 8% | 34% | 1% | skulker 32%, brute 31%, bulwark 17%, scout 8% | 82% / 15% / 2% / 0% |
| 8 | 512 | strike 85%, shot 8%, floor 7% | skulker 31%, brute 22%, bulwark 18%, scout 13%, spitter 8% | 34% | 1% | skulker 28%, brute 25%, scout 19%, bulwark 12% | 80% / 16% / 4% / 1% |
| 9 | 628 | strike 81%, shot 10%, floor 9% | skulker 32%, brute 28%, bulwark 12%, spitter 10%, pod:seeder 9% | 37% | 1% | skulker 40%, brute 32%, spitter 9%, bulwark 9% | 77% / 17% / 6% / 1% |
| 10 | 1101 | strike 69%, shot 17%, floor 15% | brute 24%, skulker 23%, spitter 17%, pod:seeder 15%, bulwark 10% | 31% | 1% | skulker 31%, brute 30%, spitter 18%, scout 11% | 76% / 17% / 6% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 27% | 0% | 0.0 |
| 8 | 7% | 22% | 0% | 0.0 |
| 9 | 6% | 23% | 0% | 0.0 |
| 10 | 6% | 22% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 79%, melee 18%, aux 3% |
| 8 | 0.0 | rifle 100% | rifle 77%, melee 16%, aux 6% |
| 9 | 0.0 | rifle 100% | rifle 73%, melee 19%, aux 8% |
| 10 | 0.0 | rifle 100% | rifle 69%, melee 21%, aux 10% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | skulker 46%, brute 14%, scout 13%, spitter 12%, relay 6%, bulwark 6%, seeder 3% |
| 8 | skulker 42%, scout 16%, brute 14%, spitter 10%, bulwark 7%, relay 6%, seeder 6% |
| 9 | skulker 45%, brute 14%, scout 11%, spitter 11%, seeder 7%, relay 7%, bulwark 6% |
| 10 | skulker 42%, brute 14%, scout 14%, spitter 11%, relay 7%, seeder 6%, bulwark 6% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| nanosplice | 45 | 0 | 0 |
| reverbChamber | 42 | 0 | 0 |
| slipstreamBaffles | 42 | 0 | 0 |
| disruptor | 39 | 0 | 0 |
| kitingProtocol | 36 | 0 | 0 |
| reservoirMesh | 34 | 0 | 0 |
| burstChamber | 33 | 0 | 0 |
| glassChamber | 31 | 0 | 0 |
| ablativePlates | 30 | 0 | 0 |
| shotgun | 28 | 0 | 0 |
