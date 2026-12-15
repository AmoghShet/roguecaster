# Measurement: m-gunline-burstChamber

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat burstChamber, without none, elites 1, formation gunline, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 245 s, middle half 238 to 259 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 54.0 | 100% | 100% (100% to 100%) | 7.6 / 16.2 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 55.0 | 100% | 100% (100% to 100%) | 8.1 / 19.5 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 64.8 | 100% | 100% (100% to 100%) | 7.9 / 16.4 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 67.3 | 100% | 100% (100% to 100%) | 7.5 / 17.0 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 22% / 60% / 18% | 29% / 59% / 12% | 19% / 53% / 28% | 5% | 3.1 |
| 8 | 1175 | 16% / 43% / 41% | 29% / 56% / 15% | 36% / 53% / 12% | 21% / 55% / 24% | 4% | 3.1 |
| 9 | 1213 | 15% / 42% / 42% | 30% / 57% / 13% | 37% / 56% / 8% | 20% / 53% / 27% | 5% | 2.9 |
| 10 | 1393 | 13% / 41% / 46% | 41% / 49% / 9% | 53% / 41% / 6% | 21% / 62% / 16% | 3% | 2.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 99%, Quench Hall 1% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 1% | 1% | 0% | Foundry 70%, Quench Hall 30% | Foundry 93%, Quench Hall 7% | Foundry 92%, Quench Hall 8% |
| 9 | 3% | 2% | 4% | 2% | Foundry 68%, Quench Hall 32% | Foundry 90%, Quench Hall 10% | Foundry 89%, Quench Hall 11% |
| 10 | 13% | 1% | 1% | 1% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 92%, Quench Hall 6%, Slag Deep 1% | Foundry 92%, Quench Hall 7%, Slag Deep 1% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 190 | strike 60%, shot 23%, floor 17% | spitter 23%, brute 20%, pod:seeder 17%, bulwark 14%, scout 11% | 36% | 2% | brute 24%, spitter 21%, scout 20%, skulker 13% | 82% / 15% / 3% / 0% |
| 8 | 194 | strike 61%, shot 25%, floor 14% | spitter 25%, brute 21%, bulwark 16%, pod:seeder 14%, scout 12% | 30% | 3% | spitter 27%, scout 24%, brute 16%, bulwark 15% | 82% / 15% / 3% / 0% |
| 9 | 440 | strike 50%, shot 29%, floor 21% | spitter 29%, pod:seeder 21%, brute 17%, bulwark 13%, skulker 8% | 25% | 2% | brute 25%, spitter 23%, bulwark 15%, scout 13% | 79% / 17% / 4% / 0% |
| 10 | 933 | strike 45%, shot 35%, floor 20% | spitter 35%, pod:seeder 20%, brute 20%, bulwark 13%, scout 7% | 24% | 1% | spitter 38%, brute 22%, bulwark 16%, scout 11% | 79% / 17% / 4% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 8% | 28% | 0% | 0.0 |
| 8 | 7% | 25% | 0% | 0.0 |
| 9 | 6% | 22% | 0% | 0.0 |
| 10 | 6% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 8 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 9 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 10 | 0.0 | rifle 100% | rifle 88%, melee 12% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | spitter 27%, brute 20%, scout 18%, skulker 14%, seeder 9%, relay 6%, bulwark 6% |
| 8 | spitter 29%, brute 19%, scout 17%, skulker 12%, seeder 9%, relay 7%, bulwark 7% |
| 9 | spitter 29%, scout 17%, brute 16%, skulker 13%, seeder 10%, relay 8%, bulwark 7% |
| 10 | spitter 28%, brute 19%, scout 18%, skulker 11%, seeder 10%, bulwark 8%, relay 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| disruptor | 42 | 0 | 0 |
| burstChamber | 41 | 0 | 0 |
| reservoirMesh | 41 | 0 | 0 |
| nanosplice | 37 | 0 | 0 |
| kitingProtocol | 36 | 0 | 0 |
| reverbChamber | 35 | 0 | 0 |
| glassChamber | 34 | 0 | 0 |
| slipstreamBaffles | 34 | 0 | 0 |
| ablativePlates | 32 | 0 | 0 |
| shotgun | 28 | 0 | 0 |
