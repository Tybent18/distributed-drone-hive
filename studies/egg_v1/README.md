# Independent egg reserves • January 2027

[Planner comparisons](../../depth-lab/comparisons.csv) · [Estimates and intervals](summary.csv) · [Paper](../../papers/Drone_Hive_Formal_Research_Paper.pdf)

## What changed

Eggs communicate with nests by radio. They arrive precharged and never receive power from the nest tether. A stationary egg can spend its own reserve on emergency wireless charging and relay service. Both models idealize standby draw as zero. Precharging still requires an external source. The experiments exclude that source from camp spending.

Depth Lab assigns 24 independent units per egg by default, four per sheltered drone and one per egg per reserved bypass interval. Radio reservations can consume charge even if onward forwarding fails. Destroyed stock is recorded separately. The terrain view illustrates paths while the planner accounts for reserves. Python ColonyWeb uses a different scale of 45 units per egg, 0.10 per active tick and 80% credit for local charging. Neither scale represents measured watt-hours.

In Long passage, adding a third Shaft egg leaves connected depth at 82. Camp spending rises from 460 to 474. The entire difference comes from egg freight rising from 34 to 48 while other costs stay at 426. Precharged stock increases from 72 to 96, and standby use stays zero. The old 547 and 612 totals included an erroneous nest charge and an extra battery trip. The corrected planner hauls each egg over prior legs and only its share of the final leg.

In No reserves, restoring three eggs raises camp spending from 564 to 593 for delivery. After N2 fails, four drones gain shelter and one bypass works. The eggs spend 16 units on emergency charging and two on radio, leaving 54 of their original 72. No energy returns to or comes from the tether.

## Findings

**Placement.** With N2 offline, radio-enabled eggs maintained a route in 219, 253 and 171 of 256 trials at the quarter, midpoint and three-quarter positions. Midpoint connectivity was 98.8% (95% interval 96.6–99.6%). The paired improvement over quarter placement was 13.3 percentage points (9.4–17.6). Refuge alone left one route. Adding an N4 failure removed that route but left all three radio-enabled counts unchanged. Connectivity measures any available path, including shortcuts. It does not establish safe return or packet delivery.

![Figure 1. Route availability after junction loss. Each point uses 256 layouts.](placement.png)

**Scale and correlated damage.** With independent damage, the first tested fleet above a descriptive 10% risk of any lost route had 57 bees (35/256, 13.7%, interval 10.0–18.4%). The 38-bee interval overlaps this estimate. Colony count changes the geometry and inventory too, so this is no capacity limit. At 95 bees, at least two routes failed in 2/256 independent trials (0.8%, 0.2–2.8%) and 50/256 shared trials (19.5%, 15.1–24.8%). A practical next test is to keep spare eggs in different hazard zones.

![Figure 2. Conditional route losses across fleets. Points are offset slightly for visibility.](stress.png)

**Energy and depth.** Full depth 132 was reached in 102/256 trials at a solar budget of 1,000 and 256/256 at 1,200. Raising the budget to 1,400 yielded no additional depth because the route ends there. Mean depth per 100 camp units fell from 12.63 at budget 400 to 11.11 at 1,200. This metric excludes separately precharged stock and is specific to this route.

**Co-Decision.** The signal rule extended exploration while preserving reserve in 33.0% of requests and fell below the floor in 7.3% (6.5–8.1%). Blanket approval achieved 40.8% and 59.2% respectively. Recall never extended and never crossed the floor under the assumed cost bound. These are simulated policy outcomes. Actual pilot judgment, response delays and physical flight dynamics were not measured.

![Figure 3. Mean planner outcomes and request outcomes with 95% intervals. Camp spend is divided by ten.](operations.png)

## Design and limitations

The January 2027 sensitivity analysis uses four separate experiments. Each comparison reuses the same random inputs across alternatives. Intervals are pointwise 95% Wilson intervals for proportions and percentile intervals from 5,000 resamples of trial IDs for means and paired differences. They describe sampling uncertainty under the chosen assumptions. Repeated configurations do not increase the independent sample size.

In ColonyWeb we ran 256 layouts with radio range uniform from 65 to 110 and coordinate jitter up to 9. We placed all three eggs at 25%, 50% or 75% of each parent-to-child segment. With refuge alone or refuge plus radio, we disabled N2 alone or both N2 and N4 after five ticks and queried N1 to N3 connectivity 20 ticks later. All 3,072 runs checked zero inbound energy to eggs and energy balance within one millionth of a model unit.

A separate 2,560-run stress test varied one to five colonies with assistance disabled, range 105 and jitter up to 4. All routes were initially connected. After three ticks every N2 failed. Each egg had an assumed 20% damage probability, either independently or through one event shared by the entire fleet. Five ticks later we counted colonies without an N1 to N3 route. We imposed these joint faults. Their natural frequency and any propagation from one failure to the next remain unknown.

In Depth Lab we replayed Beyond the temple across six solar budgets with 170 backup units, 256 paired freight factors from 2 to 3 and transfer efficiencies from 70% to 90%. Separately, 4,096 synthetic N1 scout requests used a 39% threshold, nine points for return, six for exploration and a 20% floor. An added cost was uniform from zero to ten points. A simulated pilot saw that cost with uniform error of plus or minus three points and approved when estimated landing met the floor. Recall and unconditional approval used identical cost draws.

## Reproduce from the repository root

Use Python 3.10 or newer with NumPy and Matplotlib, and Node 18 or newer.

```sh
python -m studies.egg_v1.run
python -m studies.egg_v1.stress
node studies/egg_v1/sweep.cjs
python studies/egg_v1/report.py
(cd depth-lab && node test.cjs && node scenarios.cjs > scenarios.csv && node compare.cjs > comparisons.csv)
```

- [Placement](placement.csv) uses seeds 10001–10256. Cascade identifies the forced double fault. Radio 0 retains refuge. Draw includes local losses and charging. Charge delivered is the amount credited to drones.
- [Fleet](stress.csv) uses seeds 30001–30256. Common 1 uses one shared shock. Lost counts disconnected routes, not dead bees.
- [Depth](depth.csv) and [requests](pilot.csv) use consecutive draws from seed 17121. Depth inputs are rounded for display. Regenerate with the script for full precision. Safe extension requires approval and actual surcharge at most four. The below-floor denominator includes all requests.
- Summary rates are fractions. Each row reports a separate interval without multiplicity adjustment. The 10% screening threshold is exploratory. The different studies cannot be pooled. The next test should hold total energy including precharge, hardware cost and docking capacity equal across competing designs.
