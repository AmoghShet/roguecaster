# Measurement: seat-reverbChamber

300 seeded runs from seed 1. Options: max-wave 30, mortal-from 1, own none, upgrades 0, second none, stall 0, heal 0, armaments 0, sockets 0, turn 7, ground any, wagers 0, temper 0, seat reverbChamber. Scripted player: tools/balance/pilot.js.

- Last wave: mean 5.10 (standard error 0.08), median 5, middle half 4 to 6, range 1 to 8.
- Share of runs entering wave: 2: 98%, 3: 95%, 4: 88%, 5: 73%, 6: 42%, 7: 13%, 8: 2%, 10: 0%, 12: 0%, 15: 0%, 20: 0%.
- Run length: median 152 s, middle half 115 to 195 s. Share of all play time spent in waves 1 and 2: 31%.
- What dealt the last blow: brute 42%, scout 24%, skulker 10%, bulwark 10%, spitter 9%, pod:seeder 4%.
- Where the last blow came from: in view 53%, out of view, marked 41%, underfoot 4%, out of view, unmarked 2%.
- Refits per run: median 4. Different modules offered in a run: median 8. Runs ending with three sockets full: 0%. Different socket sets at the end: 1 in 300 runs.

## How each wave ends

Health at the last kill and the gap between the last two kills are over cleared waves. Stalled is the mean seconds spent holding off the last hostile (the stall habit only).

| Wave | Runs in | Ended here | Hostiles | Kinds | Elites | Seconds | Health in | Health at last kill (middle half) | Gap before last kill, median / 90th | Stalled s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 5 | 7 | 2 | 0.0 | 20.9 | 100% | 100% (92% to 100%) | 2.9 / 5.0 | 0.0 |
| 2 | 295 | 11 | 8 | 3 | 0.0 | 26.3 | 100% | 100% (86% to 100%) | 2.6 / 7.0 | 0.0 |
| 3 | 284 | 20 | 10 | 4 | 0.0 | 31.5 | 100% | 100% (78% to 100%) | 3.2 / 7.8 | 0.0 |
| 4 | 264 | 45 | 11 | 5 | 0.0 | 42.3 | 100% | 90% (79% to 100%) | 9.8 / 16.6 | 0.0 |
| 5 | 219 | 94 | 12 | 6 | 1.0 | 47.4 | 96% | 81% (66% to 100%) | 10.2 / 15.6 | 0.0 |
| 6 | 125 | 87 | 14 | 6 | 1.0 | 45.6 | 89% | 83% (51% to 100%) | 9.5 / 15.7 | 0.0 |
| 7 | 38 | 33 | 16 | 6 | 2.0 | 59.7 | 90% | 74% (54% to 87%) | 13.2 / 17.7 | 0.0 |
| 8 | 5 | 5 | 17 | 7 | 2.0 | - | 81% | - (- to -) | - / - | 0.0 |

## Where the frame stands

Each triple is passage / side of a room / open floor. Floor is the map; time is where the frame stood; kills from is where it stood at each kill; kills at is where the hostile fell.

| Wave | Floor cells | Floor | Time | Kills from | Kills at | Share of floor walked | Kill range |
|---|---|---|---|---|---|---|---|
| 1 | 450 | 16% / 50% / 34% | 15% / 57% / 28% | 17% / 58% / 25% | 12% / 54% / 34% | 5% | 3.3 |
| 2 | 560 | 18% / 49% / 33% | 15% / 59% / 27% | 19% / 58% / 24% | 11% / 54% / 35% | 5% | 3.4 |
| 3 | 733 | 23% / 50% / 27% | 17% / 59% / 25% | 24% / 57% / 19% | 13% / 54% / 34% | 4% | 3.1 |
| 4 | 727 | 23% / 50% / 27% | 20% / 58% / 22% | 25% / 58% / 17% | 16% / 50% / 34% | 6% | 3.0 |
| 5 | 884 | 18% / 47% / 35% | 27% / 57% / 16% | 36% / 54% / 10% | 21% / 58% / 22% | 3% | 2.9 |
| 6 | 931 | 17% / 45% / 38% | 32% / 54% / 14% | 41% / 50% / 9% | 23% / 53% / 25% | 2% | 3.0 |
| 7 | 989 | 16% / 43% / 42% | 23% / 59% / 18% | 30% / 58% / 12% | 17% / 48% / 35% | 2% | 2.9 |
| 8 | 1111 | 16% / 42% / 43% | 51% / 46% / 4% | 56% / 44% / 0% | 33% / 50% / 17% | 1% | 2.0 |

## New ground and districts

New ground is floor that opened at the start of the wave.

| Wave | New ground: of floor | of time | of kills from | of kills at | Floor by district | Time by district | Kills from, by district |
|---|---|---|---|---|---|---|---|
| 1 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 2 | 20% | 2% | 4% | 2% | Foundry 100% | Foundry 100% | Foundry 100% |
| 3 | 24% | 6% | 9% | 7% | Foundry 100% | Foundry 100% | Foundry 100% |
| 4 | 0% | 0% | 0% | 0% | Foundry 100% | Foundry 100% | Foundry 100% |
| 5 | 18% | 4% | 5% | 5% | Foundry 81%, Quench Hall 19% | Foundry 95%, Quench Hall 5% | Foundry 95%, Quench Hall 5% |
| 6 | 5% | 2% | 3% | 2% | Foundry 77%, Quench Hall 23% | Foundry 95%, Quench Hall 5% | Foundry 94%, Quench Hall 6% |
| 7 | 7% | 5% | 9% | 7% | Foundry 71%, Quench Hall 29% | Foundry 85%, Quench Hall 15% | Foundry 82%, Quench Hall 18% |
| 8 | 7% | 0% | 0% | 0% | Foundry 70%, Quench Hall 30% | Foundry 100% | Foundry 100% |

## What hurts and from where

Out of view is the share of damage from hostiles (strikes and shots) that came from outside the view; unmarked is the share that also had no edge mark lit on that side.

| Wave | Damage taken | By kind | By source | Out of view | Out of view and unmarked | Out of view, by source | Edge marks lit: 0 / 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|
| 1 | 0 | strike 100% | brute 68%, scout 32% | 71% | 3% | brute 67%, scout 33% | 93% / 6% / 1% / 0% |
| 2 | 12 | strike 90%, shot 10% | brute 64%, scout 26%, spitter 10% | 60% | 5% | brute 62%, scout 32%, spitter 6% | 91% / 8% / 1% / 0% |
| 3 | 20 | strike 91%, shot 9% | brute 53%, scout 24%, skulker 14%, spitter 9% | 54% | 3% | brute 59%, scout 30%, spitter 6%, skulker 5% | 90% / 9% / 1% / 0% |
| 4 | 51 | strike 93%, shot 7% | brute 46%, scout 22%, skulker 14%, relay 10%, spitter 7% | 52% | 3% | brute 50%, scout 25%, relay 16%, skulker 5% | 90% / 9% / 1% / 0% |
| 5 | 98 | strike 91%, shot 9% | brute 28%, bulwark 22%, scout 21%, skulker 16%, spitter 9% | 35% | 3% | scout 33%, brute 26%, bulwark 15%, skulker 11% | 87% / 11% / 1% / 0% |
| 6 | 101 | strike 75%, shot 15%, floor 11% | brute 34%, scout 18%, skulker 16%, spitter 15%, pod:seeder 11% | 31% | 1% | brute 32%, scout 31%, spitter 14%, skulker 13% | 84% / 14% / 2% / 0% |
| 7 | 103 | strike 89%, shot 8%, floor 3% | brute 32%, skulker 25%, scout 18%, bulwark 13%, spitter 8% | 41% | 4% | brute 43%, scout 19%, skulker 19%, bulwark 9% | 80% / 16% / 3% / 0% |
| 8 | 104 | strike 92%, shot 8%, floor 1% | skulker 31%, scout 31%, brute 17%, bulwark 12%, spitter 8% | 55% | 5% | scout 38%, brute 20%, skulker 16%, spitter 14% | 83% / 14% / 2% / 1% |

## Pace

Empty: no hostile on the floor (a wave being cast in, the pause after the last kill). Calm: hostiles alive, none in sight. Retreat: calm while hurt.

| Wave | Empty | Calm | Retreat | Retreat seconds (median) |
|---|---|---|---|---|
| 1 | 19% | 41% | 4% | 0.0 |
| 2 | 16% | 36% | 8% | 0.0 |
| 3 | 13% | 34% | 9% | 1.9 |
| 4 | 10% | 40% | 11% | 3.1 |
| 5 | 10% | 28% | 11% | 2.6 |
| 6 | 11% | 21% | 10% | 2.3 |
| 7 | 12% | 20% | 11% | 2.3 |
| 8 | 19% | 23% | 11% | 1.7 |

## Weapons

| Wave | Switches a wave | Shots by weapon | Kills by weapon |
|---|---|---|---|
| 1 | 0.0 | rifle 100% | rifle 97%, melee 3%, aux 0% |
| 2 | 0.0 | rifle 100% | rifle 97%, melee 3%, aux 0% |
| 3 | 0.0 | rifle 100% | rifle 95%, melee 5%, aux 1% |
| 4 | 0.0 | rifle 100% | rifle 94%, melee 5%, aux 1% |
| 5 | 0.0 | rifle 100% | rifle 90%, melee 8%, aux 1% |
| 6 | 0.0 | rifle 100% | rifle 88%, melee 10%, aux 2% |
| 7 | 0.0 | rifle 100% | rifle 84%, melee 13%, aux 3% |
| 8 | 0.0 | rifle 100% | rifle 83%, melee 17% |

## Who a wave is made of

| Wave | Roster |
|---|---|
| 1 | brute 53%, scout 47% |
| 2 | brute 52%, scout 36%, spitter 13% |
| 3 | brute 46%, scout 35%, skulker 10%, spitter 9% |
| 4 | brute 41%, scout 33%, skulker 10%, relay 9%, spitter 7% |
| 5 | brute 32%, scout 26%, skulker 14%, spitter 13%, bulwark 8%, relay 7% |
| 6 | brute 30%, scout 24%, spitter 19%, skulker 13%, seeder 7%, relay 4%, bulwark 3% |
| 7 | brute 25%, scout 21%, spitter 18%, skulker 17%, relay 9%, bulwark 8%, seeder 3% |
| 8 | brute 22%, scout 21%, skulker 14%, spitter 14%, relay 9%, seeder 9%, bulwark 9% |

## Modules

| Module | Offered | Seated | Displaced |
|---|---|---|---|
| burstChamber | 393 | 0 | 0 |
| slipstreamBaffles | 392 | 0 | 0 |
| ablativePlates | 391 | 0 | 0 |
| reverbChamber | 389 | 0 | 0 |
| kitingProtocol | 389 | 0 | 0 |
| nanosplice | 388 | 0 | 0 |
| glassChamber | 386 | 0 | 0 |
| disruptor | 376 | 0 | 0 |
| reservoirMesh | 360 | 0 | 0 |
| shotgun | 226 | 0 | 0 |
