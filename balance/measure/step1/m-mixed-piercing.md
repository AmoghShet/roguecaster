# Measurement: m-mixed-piercing

40 seeded runs from seed 1. Options: max-wave 10, mortal-from 99, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat piercing, without none, elites 1, formation mixed, start-wave 7. Scripted player: tools/balance/pilot.js.

- Last wave: mean 10.00 (standard error 0.00), median 10, middle half 10 to 10, range 10 to 10.
- Share of runs entering wave: 2: 100%, 3: 100%, 4: 100%, 5: 100%, 6: 100%, 7: 100%, 8: 100%, 10: 100%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 255 s, middle half 235 to 283 s. Share of all play time spent in waves 1 and 2: 0%.
- What dealt the last blow: -.
- Where the last blow came from: -.
- Refits per run: median 3. Different modules offered in a run: median 7. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 40 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 40 | 0 | 15 | 6 | 2.0 | 55.8 | 100% | 100% (100% to 100%) | 11.2 / 19.0 | 0.0 |
| 8 | 40 | 0 | 16 | 6 | 2.0 | 60.4 | 100% | 100% (100% to 100%) | 8.6 / 18.9 | 0.0 |
| 9 | 40 | 0 | 19 | 7 | 3.0 | 65.7 | 100% | 100% (100% to 100%) | 9.1 / 20.0 | 0.0 |
| 10 | 40 | 0 | 21 | 7 | 3.0 | 73.9 | 100% | 100% (100% to 100%) | 11.1 / 19.9 | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 7 | 1054 | 16% / 43% / 41% | 20% / 57% / 22% | 25% / 59% / 16% | 15% / 51% / 34% | 6% | 3.0 |
| 8 | 1175 | 16% / 43% / 41% | 30% / 55% / 15% | 44% / 48% / 8% | 23% / 51% / 26% | 4% | 2.8 |
| 9 | 1213 | 16% / 42% / 42% | 32% / 53% / 15% | 40% / 50% / 10% | 24% / 57% / 19% | 5% | 2.5 |
| 10 | 1393 | 13% / 41% / 46% | 28% / 57% / 15% | 36% / 54% / 10% | 16% / 55% / 29% | 6% | 2.7 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 7 | 7% | 0% | 0% | 0% | Foundry 72%, Quench Hall 28% | Foundry 97%, Quench Hall 3% | Foundry 97%, Quench Hall 3% |
| 8 | 6% | 4% | 6% | 5% | Foundry 70%, Quench Hall 30% | Foundry 87%, Quench Hall 13% | Foundry 86%, Quench Hall 14% |
| 9 | 3% | 4% | 6% | 4% | Foundry 68%, Quench Hall 32% | Foundry 87%, Quench Hall 13% | Foundry 87%, Quench Hall 13% |
| 10 | 13% | 6% | 6% | 6% | Foundry 59%, Quench Hall 28%, Slag Deep 13% | Foundry 76%, Quench Hall 18%, Slag Deep 7% | Foundry 75%, Quench Hall 19%, Slag Deep 6% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 7 | 173 | strike 83%, shot 10%, floor 8% | brute 28%, bulwark 24%, skulker 15%, scout 11%, spitter 10% | 34% | 1% | brute 26%, bulwark 21%, scout 19%, relay 12% | 83% / 15% / 2% / 0% |
| 8 | 261 | strike 83%, shot 12%, floor 5% | brute 29%, bulwark 23%, scout 18%, spitter 12%, skulker 10% | 33% | 1% | brute 33%, scout 26%, bulwark 13%, spitter 12% | 81% / 16% / 3% / 0% |
| 9 | 581 | strike 72%, shot 17%, floor 12% | brute 33%, bulwark 19%, spitter 17%, pod:seeder 12%, scout 10% | 33% | 1% | brute 45%, spitter 17%, bulwark 14%, scout 11% | 77% / 18% / 4% / 1% |
| 10 | 732 | strike 68%, shot 18%, floor 14% | brute 29%, spitter 18%, bulwark 16%, scout 13%, pod:seeder 13% | 30% | 2% | brute 32%, scout 20%, spitter 19%, bulwark 12% | 77% / 18% / 5% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 7 | 7% | 31% | 0% | 0.0 |
| 8 | 7% | 25% | 0% | 0.0 |
| 9 | 6% | 23% | 0% | 0.0 |
| 10 | 6% | 21% | 0% | 0.0 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 7 | 0.0 | rifle 100% | rifle 93%, melee 7% |
| 8 | 0.0 | rifle 100% | rifle 90%, melee 10% |
| 9 | 0.0 | rifle 100% | rifle 86%, melee 14% |
| 10 | 0.0 | rifle 100% | rifle 86%, melee 14% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 7 | brute 24%, scout 22%, spitter 18%, skulker 15%, bulwark 8%, relay 8%, seeder 4% |
| 8 | brute 24%, scout 22%, spitter 15%, skulker 14%, bulwark 10%, relay 9%, seeder 7% |
| 9 | brute 24%, scout 21%, spitter 17%, skulker 14%, bulwark 8%, seeder 8%, relay 8% |
| 10 | brute 26%, scout 21%, spitter 16%, skulker 13%, bulwark 9%, relay 8%, seeder 8% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| glassChamber | 44 | 0 | 0 |
| burstChamber | 44 | 0 | 0 |
| disruptor | 40 | 0 | 0 |
| slipstreamBaffles | 39 | 0 | 0 |
| reservoirMesh | 36 | 0 | 0 |
| kitingProtocol | 36 | 0 | 0 |
| ablativePlates | 34 | 0 | 0 |
| nanosplice | 34 | 0 | 0 |
| shotgun | 28 | 0 | 0 |
| reverbChamber | 25 | 0 | 0 |
