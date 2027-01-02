# Drone Hive contingency register

**January 2027 · Simulation evidence**  
[Play locally](../README.md#play-depth-lab) · [12 challenge comparisons](../depth-lab/comparisons.csv) · [480 storage cases](../depth-lab/aging.csv) · [Statistical study](../studies/egg_v1/)

Before proposing a safeguard, find the closest test below. **A tested idea can still fail.** If you found a counterexample, a different failure sequence or a cheaper way to get the same outcome, we want to hear it.

| If your idea concerns… | Start here |
|---|---|
| Battery aging, silent failures or replacement | [E01–E05](#egg-readiness) |
| Nest outages, alternate paths or emergency shelter | [R01–R09](#routes-and-refuge) |
| Construction, power or expedition depth | [L01–L03](#logistics) |
| Placement, fleet size or pilot authority | [S01–S04](#sensitivity-studies) |
| A new test or a surprising result | [Open questions and feedback](#open-questions-and-feedback) |

**Evidence key.** E and L/R rows are deterministic Depth Lab replays. S rows summarize parameter studies. Each row describes a specific outcome under its assumptions. A functioning radio path, available charging space and a successful rescue are three different outcomes. No field hardware, human participants or archaeological surveys are represented.

## Egg readiness

**Can the radio work while the charger fails?** Yes. Open **Long missions** below **Cut a link** and choose a replay. Each loads First bridge with N2 destroyed after 12 years at 40 °C and 90% relative humidity. Two precharged eggs start with 24 units each. Neither draws power from a nest.

| ID and replay | False-ready eggs | Drones without egg shelter | Working bypasses | Completed swaps | Camp units for swaps |
|---|---:|---:|---:|---:|---:|
| E01 · Stale readings | 2 | 4 | 1 | 0 | 0 |
| E02 · Checks only | 0 | 4 | 1 | 0 | 0 |
| E03 · Two spares | 0 | 0 | 0 | 2 | 35 |
| E04 · Six spares | 0 | 0 | 1 | 4 | 70 |
| E05 · Six spares with 5-year checks | 0 | 0 | 1 | 2 | 35 |

- **E01** — Both eggs still report 24 units at the fault. Each actually holds 3.793. One radio interval costs one unit per egg. One drone needs four.
- **E02** — Two-year checks expose the shortage. A warning alone cannot replenish an egg.
- **E03** — Two-year checks exhaust the two spare eggs. Each deployed egg holds 8.972 units before the fault. Two rescue allocations consume eight, leaving only 0.972 for the one-unit radio interval. **Shelter succeeds while the bypass fails.**
- **E04 and E05** — Both recover shelter and radio. Five-year checks cost less here. The difference depends on when the fault falls relative to maintenance.

### How far does this result generalize?

[Raw runs](../depth-lab/aging.csv) · [Generator](../depth-lab/aging.cjs) · [Planner](../depth-lab/dist/engine.js)

Each policy faced the same 96 combinations. Years were 0, 5, 10, 12, 20 or 30. Temperatures were 20 or 40 °C, humidity 50% or 90%, annual self-discharge 0% or 6%, and annual capacity fade 0% or 4%. These are illustrative stress settings with equal weight. Counts describe this grid only.

| Policy | Cases with a false-ready egg | Cases with shelter for all four and a working bypass |
|---|---:|---:|
| E01 | 17/96 | 60/96 |
| E02 | 0/96 | 60/96 |
| E03 | 0/96 | 79/96 |
| E04 | 0/96 | 94/96 |
| E05 | 0/96 | 93/96 |

**What the model assumes**

1. All eggs age together after construction. The yearly multiplier is 1 plus degrees above 20 divided by 20 plus humidity points above 60 divided by 80. The same multiplier scales both percentage rates. Annual capacity and charge each decline proportionally, floored at zero. Charge is capped at remaining capacity. Values round to 0.001 units. These assumptions have no battery chemistry calibration.
2. Deployment supplies the initial reading. A scheduled inspection spends up to 0.25 local units and refreshes the reading. A false-ready egg reports at least four units but holds less than four just before the fault. The planner uses actual charge to allocate shelter, so it measures exposure without simulating a drone acting on a stale report.
3. With a swap policy enabled, a reading below eight plus the configured bypass interval count triggers a request if a fresh egg would improve charge. Each camp serves requests in plan order using finite, fresh, externally charged spares. The route needs Retrievers at intermediate nests and enough camp energy for a round trip. Service costs twice the one-way route distance to the egg times the flight cost per ten units, divided by ten and rounded up. Swaps occur before the fault. Travel time, spare aging and interrupted maintenance are open questions.
4. Camp spending covers construction and service transport. Separate egg accounting balances initial and replacement charge against storage loss, checks, retired charge, emergency use, destroyed charge and remaining charge. The default zero-year mode reproduces the original challenge results.

To reproduce, run these commands from the repository root with Node 18 or later.

```sh
cd depth-lab
node test.cjs
node aging.cjs > aging.csv
```

## Routes and refuge

[Replay instructions](CHALLENGES.md) · [Paired output rows](../depth-lab/comparisons.csv)

| ID | Challenge and intervention | Observed result |
|---|---|---|
| R01 | The fork · destroy N2 | Four online nests fall to two. One bypass works. |
| R02 | First bridge · destroy N2 and remove the East egg | Depth falls from 54 to 8. Two drones lack shelter. Two inputs changed together. |
| R03 | Shared airspace · move West to channel B | One working bypass becomes two. Delivered points rise from 12 to 17. |
| R04 | Shared collapse · reduce hazard radius from 17 to 3 | One bypass survives. Four shelter deficits disappear. Different channels alone cannot prevent physical damage. |
| R05 | Independent entrances · disable neighbor assistance | Online nests fall from four to three. Neighboring colonies forward data only. |
| R06 | Reserve endurance · shorten outage and enable lateral radio | Three online nests become four. This pair does not isolate the contribution of either change. |
| R07 | Crowded refuge · reduce N2 staffing to four | Three shelter deficits disappear. |
| R08 | No reserves · restore all expansion eggs | Four drones gain shelter and one bypass works. Delivery adds 29 camp units. Emergency use spends 18 egg units. |
| R09 | Two stations lost · fail only N2 instead of N2 and its child | Connected depth recovers from 8 to 82. |

## Logistics

| ID | Challenge and intervention | Observed result |
|---|---|---|
| L01 | Two crews · switch to one construction crew | Build time rises from 64 to 100 turns at the same connected depth of 105. |
| L02 | Long passage · add a third Shaft egg | Depth stays 82. Camp spending rises by 14 for freight. The extra 24 reserve units arrive precharged. |
| L03 | Beyond the temple · lower solar budget to 900 | One nest remains unbuilt. Connected depth falls from 132 to 105. |

## Sensitivity studies

[Design, plots and uncertainty](../studies/egg_v1/README.md) · [Numerical intervals](../studies/egg_v1/summary.csv)

| ID | What varied | What the tests support |
|---|---|---|
| S01 | Egg position, emergency radio, N2 or N2 plus N4 outage | Midpoints preserved N1–N3 connectivity in 253/256 N2 outages with radio. Only three positions were compared. |
| S02 | One to five colonies, separate or shared egg damage after simultaneous junction failure | At 95 bees, at least two routes failed in 2/256 independent cases and 50/256 shared cases. Damage probability was an input. |
| S03 | Solar budget, transport cost and wireless yield | Full depth 132 occurred in 102/256 cases at 1,000 solar units and 256/256 at 1,200. The map ends there. |
| S04 | Recall, unconditional approval or a noisy estimate of return cost | The estimate rule crossed the floor in 7.3% of 4,096 synthetic requests. Actual pilot behavior remains untested. |

## Open questions and feedback

These extensions would add evidence beyond the rows above.

- **E01** — What if a pilot trusts a stale reading and dispatches a drone that lacks enough charge to divert?
- **E03** — Can a different priority rule preserve the radio without abandoning a drone? Try a fault during a swap or a delayed Retriever.
- **E04** — How do sheltered spares age? What changes with measured battery curves, intermittent moisture or a failed sensor that keeps reporting full charge?
- **R03 / R04** — How far apart must two branches be to survive a shared obstruction and radio interference together?
- **S04** — What changes with pilot response delays or several simultaneous requests?

Use **Feedback** in Depth Lab to export your plan or [open a GitHub issue](https://github.com/Tybent18/distributed-drone-hive/issues/new). Include the closest ID, the changed assumption, the fault sequence, what you expected and what happened. Use **NEW** if no row fits. Include terrain moves and pilot actions separately because the planner export omits them.

> E03 variation — Keep two spares but delay the first swap until year eight. Does the radio survive after all four docking allocations? Compare with the original 35-unit service budget.

For maintainers, retain existing IDs when adding evidence. Give a new variation its own ID, link its inputs and outputs, and record failed tests alongside successful ones.
