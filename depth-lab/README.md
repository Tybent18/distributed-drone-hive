# Depth Lab • Player and experiment guide

![Depth Lab and the current colony designs](../assets/depth-lab/cover.png)

[Watch the six demos](../docs/DEMOS.md) · [Compare all 12 setups](../docs/CHALLENGES.md) · [Inspect the fleet and parts](../docs/DEMOS.md#hardware-gallery)

Open `dist/index.html` locally or serve the directory using the [root instructions](../README.md#play-depth-lab). All game assets are local. The feedback link prepares an issue for review on GitHub. Site references open external pages.

## Take a first flight

Choose a location. Drag to orbit, zoom with the wheel or + and −, tap the ground to travel, or focus the terrain and use WASD or the arrow keys. Follow keeps the drone centered. Fit restores the overview. Full screen uses the visible viewport in either orientation, including a fallback when browser fullscreen is unavailable. Browser controls may remain in fallback mode.

**Move parts** lets you drag a nest or egg. Green links are direct, dashed purple links use eggs and red links are offline. **Place hazard** moves the disturbance. **Reset site** clears the local hazard and restores the layout. Changing location resets local placement. Changing the challenge also resets the planner settings.

### Replay the three terrain demos

Use **The fork** with default constraints and the original hazard center. These captioned loops use the game renderer with scripted inputs. They illustrate rules, without measuring archaeological sites or actual RF behavior.

1. [Göbekli Tepe](../assets/depth-lab/quake.gif) — Switch Calm to Earthquake. The shared junction fails. Camp and the entrance retain contact, leaving 2/5 stations. Move the center to an outer branch and compare.
2. [Pompeii](../assets/depth-lab/ash.gif) — Choose Ash cloud. All five stations remain online, three via eggs. Return to Calm to restore direct paths. Repeat after moving an egg far from the link.
3. [Baia](../assets/depth-lab/swim.gif) — Switch to Winged Scout and try to move underwater. Select Sealed swimmer and move toward the atrium. Two links use eggs in this layout.

**Layout references** include the [B–D enclosure study](https://www.cambridge.org/core/journals/cambridge-archaeological-journal/article/geometry-and-architectural-planning-at-gobekli-tepe-turkey/2CBAF416E33AFE6496B73710A2F42FF9), [Forum plan](https://www.pompeiiinpictures.org/Plans/plan_7_08.htm) and [submerged villa description](https://www.parcoarcheologicosommersodibaia.it/en/the-dives/the-villa-with-prothyrum-entrance/). Scale, placements, obstacles, hazard footprints and route costs are synthetic.

## Plan an expedition

Start at N0, deploy the entrance and select deeper sites. Pick a parent, nest purpose, crew, eggs and channel. Apply each change. A second camp has its own power supply and Queen. Assistance carries data without transferring command.

| Experiment | Try changing | Watch |
|---|---|---|
| The fork, First bridge, Shared airspace | Channel, egg count or time slots | Working bypasses and delivered points |
| Two crews, Independent entrances | Crew count or neighbor assistance | Freight waits and alternate paths |
| Shared collapse, Two stations lost | Failure target or collapse radius | Surviving relays |
| Reserve endurance, No reserves | Storage, outage duration or eggs | Local power and reachable depth |
| Long passage, Beyond the temple | Payload, radio reach or staffing | Parts, energy and recharge stops |
| Crowded refuge | Crew size or adjacent eggs | Drones without emergency shelter |

**Watch deployment** follows individual cargo carriers, handoffs, kit assembly, docking and activation. Each carrier checks the projected round trip against its landing reserve. Defaults use a 20% protected reserve, automatic service at 25% or below on landing, three minutes cooling and 1.5 percentage points per minute charging to 90%. One freight pad per origin can cause waits. Adjust these assumptions under Constraints.

**Pilot decision** jumps to the first eligible Scout. An extension applies to one leg. Compare the two projected landing charges. Approval is disabled below the reserve. A 30-second timeout or skipping the decision recalls the Scout. The optional probe has a dedicated dock and changes the viewer clock and log only.

## Read the numbers

- The terrain counts camps and tests straight-line links at the displayed positions. It applies simplified range penalties and local blockages. The free-moving drone is a navigation aid.
- The planner excludes camps from online nest counts. It uses a separate depth graph with faults applied after construction. Moving parts on the terrain changes local reach only. The planner's **Shared collapse** and terrain's **Earthquake** are separate experiments.
- Build turns are coarse resource reservations. Freight minutes include scheduled carrier returns, cooling and charging. Check flight_blocked before interpreting a short schedule. Freight energy is budgeted separately from the timing model. Planner exports omit terrain moves and pilot history.

Run from this directory with Node.js 18 or newer.

```sh
node test.cjs
node scenarios.cjs > reproduced.csv
diff -u scenarios.csv reproduced.csv
```

[scenarios.csv](scenarios.csv) contains one deterministic default run per challenge from the JavaScript planner. Depth, energy and points use illustrative units. Bypasses count working egg bridges. Recharges count freight stops. Flight blocked counts planned nests excluded from the detailed schedule. These examples are separate from the archived Python datasets.

## Scaling question

Can a larger fleet of small specialists deliver more observations within a fixed budget? Compare equal total energy, payload capacity, replacement cost and charging capacity. Record losses per mission, shared failures, pad queues and delivered data. Measure component mass, endurance and communications before inferring feasibility or affordability at bee scale.
