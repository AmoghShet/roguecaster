# Measurement: m-mixed-slipstreamBaffles

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat slipstreamBaffles, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 282 s, middle half 263 to 304 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 60.9 | 100% | 100% (100% to 100%) | 11.1 / 19.7 | 0.0 |
| 8 | 40 | 0 | 16 | 7 | 2.0 | 64.0 | 100% | 100% (100% to 100%) | 8.4 / 18.0 | 0.0 |
| 9 | 40 | 0 | 20 | 7 | 3.0 | 69.1 | 100% | 100% (100% to 100%) | 8.0 / 17.3 | 0.0 |
| 10 | 40 | 0 | 22 | 7 | 3.0 | 78.9 | 100% | 100% (100% to 100%) | 8.0 / 15.7 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 26% / 58% / 16% | 32% / 58% / 10% | 16% / 54% / 30% | 6% | 2.8 |
| 8 | 1175 | 16% / 43% / 41% | 34% / 53% / 13% | 44% / 46% / 10% | 23% / 57% / 21% | 4% | 2.6 |
| 9 | 1213 | 16% / 42% / 42% | 40% / 49% / 11% | 53% / 40% / 7% | 22% / 62% / 16% | 4% | 2.2 |
| 10 | 1393 | 13% / 41% / 46% | 32% / 54% / 14% | 38% / 53% / 9% | 16% / 58% / 26% | 6% | 2.5 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 1% | 0% | Foundry 72%, Quench Hall 28% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 8 | 6% | 2% | 3% | 3% | Foundry 70%, Quench Hall 30% | Foundry 91%, Quench Hall 9% | Foundry 90%, Quench Hall 10% |
| 9 | 3% | 2% | 2% | 2% | Foundry 68%, Quench Hall 32% | Foundry 93%, Quench Hall 7% | Foundry 93%, Quench Hall 7% |
| 10 | 13% | 4% | 5% | 5% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 81%, Quench Hall 15%, Slag Deep 4% | Foundry 80%, Quench Hall 15%, Slag Deep 5% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 250 | strike 81%, shot 14%, floor 5% | brute 30%, bulwark 17%, scout 16%, skulker 14%, spitter 14% | 32% | 2% | brute 30%, scout 26%, skulker 14%, bulwark 13% | 83% / 14% / 3% / 0% |
| 8 | 456 | strike 64%, shot 23%, floor 13% | brute 28%, spitter 23%, bulwark 18%, pod:seeder 13%, scout 11% | 24% | 1% | brute 31%, spitter 22%, scout 18%, bulwark 15% | 82% / 16% / 2% / 0% |
| 9 | 950 | strike 64%, shot 20%, floor 16% | brute 30%, spitter 20%, pod:seeder 16%, bulwark 16%, scout 11% | 24% | 1% | brute 34%, spitter 21%, scout 18%, bulwark 15% | 76% / 20% / 3% / 0% |
| 10 | 1199 | strike 69%, shot 18%, floor 13% | brute 31%, spitter 18%, scout 17%, bulwark 15%, pod:seeder 12% | 35% | 1% | brute 37%, scout 28%, spitter 13%, bulwark 12% | 74% / 20% / 5% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 27% | 0% | 0.0 |
| 8 | 6% | 23% | 0% | 0.0 |
| 9 | 6% | 21% | 0% | 0.0 |
| 10 | 5% | 19% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 8 | 0.0 | rifle 100% | rifle 88%, melee 12% |
| 9 | 0.0 | rifle 100% | rifle 80%, melee 20% |
| 10 | 0.0 | rifle 100% | rifle 83%, melee 17% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 22%, scout 19%, spitter 17%, skulker 14%, bulwark 10%, relay 9%, seeder 8% |
| 9 | brute 24%, scout 21%, spitter 16%, skulker 13%, relay 10%, bulwark 9%, seeder 8% |
| 10 | brute 25%, scout 23%, spitter 15%, skulker 13%, relay 9%, bulwark 8%, seeder 7% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| ablativePlates | 41 | 0 | 0 |
| nanosplice | 39 | 0 | 0 |
| burstChamber | 38 | 0 | 0 |
| kitingProtocol | 38 | 0 | 0 |
| glassChamber | 38 | 0 | 0 |
| disruptor | 37 | 0 | 0 |
| reverbChamber | 36 | 0 | 0 |
| slipstreamBaffles | 36 | 0 | 0 |
| reservoirMesh | 36 | 0 | 0 |
| shotgun | 21 | 0 | 0 |
