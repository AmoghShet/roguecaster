# Measurement: boss/off

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 1, sockets 1, turn 7, ground any, wagers 0, temper 0, seat none, without none, elites 1, formation drawn, start-wave 1, cache 0, intercept 0, module-gain 1, frame-health 0, slope off. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.21 (standard error 0.10), median 5, middle half 4 to 6, range 1 to 9.
- Share of runs entering wave: 2: 99%, 3: 94%, 4: 83%, 5: 68%, 6: 47%, 7: 21%, 8: 9%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 160 s, middle half 98 to 201 s. Share of all play time spent in waves 1 and 2: 29%.
- What dealt the last blow: brute 38%, scout 28%, spitter 10%, skulker 9%, bulwark 8%, pod:seeder 6%, ram 1%.
- Where the last blow came from: in view 58%, out of view, marked 34%, underfoot 6%, out of view, unmarked 2%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 78%. Different socket sets at the end: 40 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 3 | 7 | 2 | 0.0 | 20.7 | 100% | 100% (87% to 100%) | 2.8 / 6.3 | 0.0 |
| 2 | 297 | 16 | 8 | 3 | 0.0 | 25.0 | 100% | 100% (83% to 100%) | 2.5 / 6.8 | 0.0 |
| 3 | 281 | 33 | 10 | 4 | 0.0 | 30.0 | 100% | 100% (85% to 100%) | 2.8 / 7.4 | 0.0 |
| 4 | 248 | 44 | 11 | 5 | 0.0 | 41.8 | 100% | 100% (85% to 100%) | 10.5 / 16.6 | 0.0 |
| 5 | 204 | 63 | 12 | 6 | 1.0 | 45.8 | 100% | 92% (71% to 100%) | 7.9 / 14.9 | 0.0 |
| 6 | 141 | 77 | 13 | 6 | 1.0 | 46.6 | 98% | 91% (75% to 100%) | 8.0 / 17.9 | 0.0 |
| 7 | 64 | 36 | 15 | 6 | 2.0 | 51.0 | 97% | 89% (78% to 100%) | 8.7 / 15.6 | 0.0 |
| 8 | 28 | 27 | 16 | 6 | 2.0 | 50.9 | 100% | 24% (24% to 24%) | 1.7 / 1.7 | 0.0 |
| 9 | 1 | 1 | 28 | 7 | 3.0 | - | 31% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 57% / 28% | 16% / 57% / 26% | 11% / 55% / 34% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 15% / 59% / 26% | 17% / 58% / 25% | 11% / 55% / 34% | 5% | 3.5 |
| 3 | 736 | 23% / 50% / 27% | 16% / 58% / 26% | 21% / 56% / 23% | 13% / 53% / 34% | 4% | 3.2 |
| 4 | 737 | 23% / 50% / 27% | 19% / 58% / 23% | 25% / 57% / 19% | 16% / 52% / 32% | 6% | 3.2 |
| 5 | 896 | 18% / 47% / 35% | 27% / 58% / 15% | 34% / 56% / 10% | 19% / 58% / 24% | 3% | 2.9 |
| 6 | 968 | 17% / 45% / 38% | 29% / 57% / 14% | 38% / 51% / 10% | 21% / 55% / 24% | 2% | 3.0 |
| 7 | 1014 | 16% / 43% / 42% | 28% / 56% / 16% | 34% / 54% / 12% | 18% / 57% / 25% | 2% | 2.9 |
| 8 | 1150 | 15% / 43% / 42% | 31% / 58% / 11% | 40% / 55% / 5% | 27% / 59% / 14% | 1% | 2.2 |
| 9 | 1232 | 16% / 43% / 41% | 61% / 39% / 0% | 67% / 33% / 0% | 62% / 38% / 0% | 1% | 3.1 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 25% | 5% | 7% | 6% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 1% | 2% | 2% | Foundry 81%, Quench Hall 19% | Foundry 98%, Quench Hall 2% | Foundry 98%, Quench Hall 2% |
| 6 | 5% | 1% | 1% | 0% | Foundry 77%, Quench Hall 23% | Foundry 97%, Quench Hall 3% | Foundry 96%, Quench Hall 4% |
| 7 | 7% | 2% | 2% | 2% | Foundry 72%, Quench Hall 28% | Foundry 94%, Quench Hall 6% | Foundry 94%, Quench Hall 6% |
| 8 | 7% | 1% | 1% | 2% | Foundry 70%, Quench Hall 30% | Foundry 95%, Quench Hall 5% | Foundry 94%, Quench Hall 6% |
| 9 | 3% | 0% | 0% | 0% | Foundry 69%, Quench Hall 31% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 71%, scout 29% | 73% | 2% | brute 72%, scout 28% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 88%, shot 12% | brute 56%, scout 31%, spitter 12% | 69% | 5% | brute 60%, scout 32%, spitter 8% | 91% / 8% / 1% / 0% |
| 3 | 24 | strike 91%, shot 9% | brute 45%, scout 31%, skulker 15%, spitter 9% | 55% | 3% | brute 53%, scout 39%, skulker 5%, spitter 3% | 91% / 8% / 1% / 0% |
| 4 | 41 | strike 94%, shot 6% | brute 44%, scout 24%, skulker 15%, relay 11%, spitter 6% | 56% | 4% | brute 48%, scout 26%, relay 16%, skulker 6% | 91% / 8% / 1% / 0% |
| 5 | 84 | strike 89%, shot 11% | brute 32%, bulwark 23%, skulker 16%, scout 15%, spitter 11% | 34% | 2% | brute 33%, bulwark 21%, scout 20%, skulker 11% | 88% / 10% / 1% / 0% |
| 6 | 99 | strike 70%, shot 15%, floor 14% | brute 27%, skulker 17%, scout 16%, spitter 15%, pod:seeder 14% | 30% | 3% | brute 32%, scout 25%, skulker 17%, spitter 12% | 86% / 12% / 2% / 0% |
| 7 | 101 | strike 82%, shot 13%, floor 4% | scout 31%, bulwark 14%, skulker 14%, spitter 13%, brute 12% | 34% | 3% | scout 40%, brute 16%, bulwark 13%, spitter 12% | 83% / 15% / 2% / 0% |
| 8 | 112 | strike 80%, shot 11%, floor 9% | skulker 33%, brute 25%, scout 13%, spitter 11%, pod:seeder 9% | 32% | 2% | skulker 38%, brute 32%, scout 15%, bulwark 7% | 80% / 17% / 3% / 0% |
| 9 | 94 | strike 100% | skulker 68%, brute 32% | 0% | 0% | - | 97% / 3% / 0% / 0% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 20% | 43% | 4% | 0.0 |
| 2 | 16% | 40% | 8% | 0.2 |
| 3 | 14% | 39% | 10% | 1.8 |
| 4 | 10% | 43% | 9% | 1.8 |
| 5 | 10% | 29% | 9% | 2.1 |
| 6 | 10% | 24% | 9% | 1.6 |
| 7 | 10% | 20% | 5% | 0.7 |
| 8 | 14% | 19% | 5% | 0.2 |
| 9 | 11% | 18% | 17% | 4.7 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 99%, melee 1% |
| 2 | 0.7 | rifle 98%, shotgun 2% | rifle 93%, shotgun 4%, melee 2%, aux 0% |
| 3 | 1.7 | rifle 95%, shotgun 5% | rifle 85%, shotgun 10%, melee 5%, aux 0% |
| 4 | 3.4 | rifle 91%, shotgun 9% | rifle 78%, shotgun 18%, melee 4%, aux 0% |
| 5 | 5.4 | rifle 86%, shotgun 14% | rifle 65%, shotgun 28%, melee 6%, aux 1% |
| 6 | 5.9 | rifle 86%, shotgun 14% | rifle 65%, shotgun 28%, melee 7%, aux 1% |
| 7 | 6.0 | rifle 84%, shotgun 16% | rifle 59%, shotgun 31%, melee 9%, aux 1% |
| 8 | 4.4 | rifle 77%, shotgun 23% | shotgun 46%, rifle 42%, melee 11% |
| 9 | 12.0 | rifle 61%, shotgun 39% | rifle 43%, shotgun 43%, melee 14% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 35%, spitter 13% |
| 3 | brute 46%, scout 34%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 11%, relay 9%, spitter 6% |
| 5 | brute 31%, scout 26%, skulker 14%, spitter 14%, bulwark 8%, relay 7% |
| 6 | brute 30%, scout 25%, spitter 18%, skulker 13%, seeder 7%, bulwark 4%, relay 3% |
| 7 | scout 37%, ram 18%, brute 11%, spitter 11%, skulker 10%, bulwark 6%, relay 5%, seeder 3% |
| 8 | skulker 24%, brute 20%, spitter 17%, scout 16%, bulwark 9%, relay 8%, seeder 6% |
| 9 | mite 43%, skulker 18%, brute 14%, scout 7%, relay 7%, spitter 7%, bulwark 4% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| kitingProtocol | 445 | 95 | 15 |
| reverbChamber | 416 | 121 | 15 |
| ablativePlates | 411 | 101 | 19 |
| nanosplice | 407 | 107 | 10 |
| reservoirMesh | 400 | 112 | 16 |
| disruptor | 399 | 83 | 13 |
| glassChamber | 394 | 118 | 12 |
| burstChamber | 388 | 105 | 23 |
| slipstreamBaffles | 377 | 95 | 12 |
| shotgun | 155 | 0 | 0 |
