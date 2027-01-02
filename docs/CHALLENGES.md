# Depth Lab • Twelve experiments to replay

**Before suggesting a safeguard** · [Check the contingency register](CONTINGENCIES.md). Find the closest test ID, its outcome and the remaining questions. Try **Long missions** below **Cut a link** for 480 storage cases across five maintenance policies.

[Launch instructions](../README.md#play-depth-lab) · [Animated gallery](DEMOS.md) · [24 planner rows](../depth-lab/comparisons.csv)

Start each row by loading the named challenge. Apply only the listed changes. Values run from the preset to the edited configuration. For compound edits, these are examples of the combined effect. They cannot isolate a single cause.

| Challenge | Change | What to watch |
|---|---|---|
| The fork | Break N2 | Four online nests fall to two. One branch still reports. |
| First bridge | Break N2 and remove the East vault egg | Connected depth falls from 54 to 8. Two drones lack shelter. |
| Shared airspace | Give West gallery channel B | Working bypasses rise from one to two. Delivered points rise from 12 to 17. |
| Two crews | Use one construction crew | The same six nests take 100 turns instead of 64. Freight minutes rise from 1,128 to 1,732. |
| Shared collapse | Reduce collapse radius from 17 to 3 | One bypass survives. The unsheltered count drops from four to zero. |
| Independent entrances | Disable neighbor assistance | Online nests fall from four to three. Neighbor assistance only forwards data. |
| Reserve endurance | Set the outage to one interval and enable lateral radio | The fourth nest reports again. Compare each change separately to distinguish power from connectivity. |
| Long passage | Stage three eggs on the Shaft link | Connected depth stays 82. Camp spending rises from 460 to 474 for freight alone. Standby draw stays zero. |
| Crowded refuge | Restore N2 to one Relay, one Retriever, one Scout and one Mapper | Three drones without shelter become zero. |
| No reserves | Restore one egg to every expansion link | One bypass returns and four shelter deficits disappear. Freight adds 29 camp units (564 to 593). Emergency response uses 18 independent egg units. |
| Two stations lost | Switch the fault to Nest destroyed at N2 | The cascade becomes one failure. Depth rises from 8 to 82. |
| Beyond the temple | Lower solar budget to 900 | One planned nest cannot be built. Connected depth falls from 132 to 105. |

## Reproduce the table

Run from `depth-lab/` with Node 18 or later.

```sh
node test.cjs
node scenarios.cjs > defaults.csv
diff -u scenarios.csv defaults.csv
node compare.cjs > rerun.csv
diff -u comparisons.csv rerun.csv
```

[compare.cjs](../depth-lab/compare.cjs) reloads each JavaScript preset, records its default state, applies the edit, then evaluates it again. One row is one deterministic planner state. The rows contain no random trials or real observations.

**Reading counts.** Online nests exclude camps. Unsheltered counts drones without a modeled emergency pad after a nest loss. Unbuilt counts rejected planner sites and differs from the detailed flight scheduler's blocked count in [scenarios.csv](../depth-lab/scenarios.csv). Check completion before comparing time. Depth, energy and points are model units. Freight minutes use the game's assumptions. These tables exclude the free-flight scene, optional pilot choices and Python studies.
