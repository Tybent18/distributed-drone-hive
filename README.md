# Drone Hive • Depth Lab

**Before suggesting a safeguard** · [Check the contingency register](docs/CONTINGENCIES.md). Find the closest test ID, its outcome and the remaining questions. Try **Long missions** below **Cut a link** for 480 storage cases across five maintenance policies.

![Depth Lab — Retriever carrying hive modules, Queen hive, emergency egg and survey nest](assets/depth-lab/cover.png)

**What happens when two exploration teams lose the same junction?** Build a colony, move its hardware and decide how much energy a Scout can spend before returning. Depth Lab is a playable browser simulation for testing design ideas about bee-inspired exploration.

[Demo gallery](docs/DEMOS.md) · [Player guide](depth-lab/README.md) · [Compare all 12 challenges](docs/CHALLENGES.md) · [Research index](docs/INDEX.md)

**January 2027** · [Independent egg experiments and graphs](studies/egg_v1/) · [Updated paper](papers/Drone_Hive_Formal_Research_Paper.pdf)

Eggs exchange data with nests and draw emergency power from their own batteries. Try Long passage and compare freight with reserve use.

## Play Depth Lab

[Download the repository](https://github.com/Tybent18/distributed-drone-hive/archive/refs/heads/main.zip), extract it and open **`depth-lab/dist/index.html`** in a browser. No build or account required. GitHub displays HTML as source. To serve the game locally, run the following command from the project root, then open [localhost](http://127.0.0.1:8000/).

```bash
python -m http.server 8000 --directory depth-lab/dist --bind 127.0.0.1
```

### First experiment • The fork

1. Choose **The fork** and press **Break N2**. East vault and West gallery now need the same upstream egg.
2. Select **West gallery**, switch **Radio channel** to **B** and apply. Both branches can report again.
3. Choose **Shared collapse**. Check how many emergency pads survive. A second channel cannot replace damaged hardware.

![Four planner states showing N2 failure, a second channel and shared physical damage](assets/depth-lab/fork.gif)

### Explore three environments

Use **Full screen** in either orientation. Tap to travel, drag to orbit, or select **Move parts** to reposition eggs and nests. The terrain models use interpretive layouts and synthetic hazards. Open **Site notes** for sources and limits.

| Göbekli Tepe · Quake | Pompeii · Ash cloud | Baia · Submerged villa |
|---|---|---|
| ![Quake cuts off the fork](assets/depth-lab/quake.gif) | ![Eggs relay messages as radio reach drops](assets/depth-lab/ash.gif) | ![A swimmer crosses the submerged villa](assets/depth-lab/swim.gif) |
| Two of five stations stay online. | Three links switch to eggs until the air clears. | Switch from wings to a sealed swimmer to move. |

### Follow a delivery

Choose **Deploy**. Follow a Retriever from the Queen hive to the first expansion nest. The incoming crew travels dormant, docks and activates after assembly. This loop samples the N2 schedule at selected events.

![Retriever transports a kit, installs an egg and delivers the dormant N2 crew](assets/depth-lab/deployment.gif)

### Make the pilot decision

At the first Scout request, immediate recall projects 30% charge at landing. One extra leg projects 24%. The default protected reserve is 20%. The pilot has 30 seconds to respond before automatic recall.

![N1 Scout comparison of returning now and extending the survey](assets/depth-lab/pilot.gif)

### Inspect the colony

The **Parts hangar** contains nine drone designs and twelve station, refuge and assembly designs. Each silhouette comes from the browser game's artwork. Dimensions, endurance and costs remain open engineering questions.

![Queen, three Handler designs, four Workers and sealed swimmer](assets/depth-lab/bees.png)

![Energy root, Queen hive, four expansion nests, emergency egg and five construction parts](assets/depth-lab/hives.png)

## How to read the results

| View | What it measures |
|---|---|
| Terrain | Local links including camp. Moving equipment changes these links. |
| Depth planner | Reachable nests excluding camp, survey points, shelter, energy and scheduling. Terrain edits leave these calculations unchanged. |
| Deployment viewer | Freight events and optional Scout choices. Approval changes the Scout trip and decision log. |
| Python research | Separate historical and diagnostic simulations with their own methods and datasets. |

[Default runs](depth-lab/scenarios.csv) · [Paired examples](depth-lab/comparisons.csv) · [Software tests](depth-lab/test.cjs) · [Earlier Three.js console](docs/CONSOLE_ARCHIVE.md)

## Explore the project

| | Start here | What you will find |
|---|---|---|
| 📖 | **[Research papers](papers/README.md)** | [Paper 1 draft](papers/DRONE_HIVE_RESEARCH_MANUSCRIPT.md), preliminary results and future publications |
| 📈 | **[Results & figures](docs/FIGURES.md)** | The archived policy comparison, time-series trajectories and numeric evidence |
| 🧬 | **[System architecture](docs/ARCHITECTURE.md)** | Independent Queens, Relay/Retriever Handlers, specialist Workers, and midpoint eggs |
| 🐝 | **[Depth Lab demos](docs/DEMOS.md)** | Terrain, relay failure, delivery and pilot choices |
| 🧪 | **[Experiments & methods](docs/INDEX.md)** | Stage One methods, Stage Two protocol, invariant tests and reproducibility |
| 🔒 | **[Safety and roadmap](docs/SAFETY.md)** | Research/physical limitations, regulatory boundaries, and next milestones |

## Research at a glance

| Evidence level | Verified status | What the evidence can support |
|---|---|---|
| **Stage One — frozen 2026-09-15** | 5 seeds × available policy/scenario conditions, 24 drones, 240 steps | Differences among carrier-only, fixed-relay and adaptive-frontier infrastructure **in the dimensionless model** |
| **Stage Two — Python engineering** | [39 tests passing on 3.10 and 3.12](https://github.com/Tybent18/distributed-drone-hive/actions/runs/38653201008) | Tested simulator invariants: docking, abstract energy bookkeeping, simplified radio geometry and synthetic provenance |
| **Stage Two — diagnostic fault matrix** | 10 seeds × 7 scenarios × 3 phases = **210 metric rows** | Debugging and engineering validation, **not** survival estimates |
| **Stage Two — C0–C6 exploratory ablation** | 10 seeds × 7 arms × 3 scenarios = **210 metric rows** | Configuration mechanism checks; **not resource-matched** and not a valid policy-effect ranking |
| [Independent reserves](studies/egg_v1/) | 5,632 Python runs, 1,536 planner runs and 4,096 simulated requests | Placement, shared damage, connected depth and decision rules |
| **Physical flight/field sensing** | **Not performed** | No hardware feasibility, aerial safety or site access claims |

[Read the initial Stage Two results](docs/STAGE_TWO_INITIAL_TEST_RESULTS.md) · [Study protocol](docs/STAGE_TWO_EXPERIMENT_PROTOCOL.md) · [Full evidence catalog](data/README.md)

## Archived Stage One comparison

These figures originate from the **September 15, 2026 frozen Python simulation**. They are not from the 3D frontend or the new midpoint eggs.

[View the original Stage One charts](docs/FIGURES.md)

**Key finding within the historical model:** fixed relay produced **51.58% mapped area / 74.17% final drone survival**, whereas the adaptive-frontier policy produced **100% nominal survival but 0% in the specified first-relay failure**. There is no carrier-only relay-failure trial. These figures motivate resilience research; they do **not** validate the new egg-based architecture. [Inspect individual runs, standard deviations and the manifest](data/stage_one_baseline/runs/2026-09-15_relay-policy-v1/).

## System design: colony autonomy, physical hives and backup eggs

| Structure / agent | Proposed function |
|---|---|
| **N0 energy root** | Each colony starts with a distinct finite-energy origin; **no Queen at N0** |
| **N1 Queen hive** | **One Queen, exactly three multifunction Handlers** per independent colony |
| **N2+ expansion hive** | Baseline of one **Relay Handler**, one **Retriever Handler**, and specialist Workers. Depth Lab allows variants. |
| **Scout / Mapping / Imaging / Environment Workers** | Non-contact tasks with proposed camera, depth, LiDAR, photogrammetry and environmental payloads |
| **Contingency egg** | Stationary temporary refuge and radio relay. Expansion routes can stage up to three spaced eggs. The entrance link has none. |
| **Cross-colony routes** | Communication and authorized rescue assistance; **never inter-colony command takeover** |

Permanent construction, radio connectivity and electrical power are **different graphs**. A failure can trigger a temporary **N1 ↔ E1 ↔ E2 ↔ N3** radio bypass around N2 **only if** both egg relays are powered and all links are viable. This is a **testable hypothesis**, not a guaranteed function.

[Full architecture](docs/ARCHITECTURE.md) · [Founder design constraints](docs/COLONY_VISION.md) · [Failure and recovery](docs/FAILURE_RECOVERY.md)

## Run the Python simulation and tests

\`\`\`bash
python -m venv .venv
source .venv/bin/activate         # Windows: .venv\Scripts\activate
pip install -e ".[dev]"
ruff check .
pytest -q
python -m drone_hive.colony_web_ui
\`\`\`

Generate repeatable **diagnostic** CSV data:

\`\`\`bash
python -m drone_hive.stage_two_smoke --output results/stage-two-diagnostic
python -m drone_hive.stage_two_ablation --output results/stage-two-ablation
\`\`\`

Reproduce the historical Stage One baseline (new output; frozen archive remains untouched):

\`\`\`bash
python -m drone_hive.cli --quick --output results/stage-one-reproduction
\`\`\`

**Important:** Stage Two's seven configurations are **not yet hardware/fleet-budget matched** and currently rely on hypothetical power, geometric radio occlusion, timer-level Retriever repairs and synthetic sensor metadata. Numerical performance comparisons should wait for stronger physics and controlled trials.

## Research publications and citation

**Paper 1 (draft, unreviewed):** [Federated Bee-Inspired Drone Hives for Fault-Tolerant, Non-Invasive Reconnaissance — manuscript](papers/DRONE_HIVE_RESEARCH_MANUSCRIPT.md) · [PDF](papers/Drone_Hive_Formal_Research_Paper.pdf) · [editable DOCX](papers/Drone_Hive_Formal_Research_Paper.docx)

**Papers 2–4 are proposed research topics**, not completed studies. Their evidence gates and scope appear in the [papers library](papers/README.md).

For citation of the **software**, use [CITATION.cff](CITATION.cff). There is no asserted DOI, peer review, or published venue for the draft paper.

## Additional resources

[Documentation index](docs/INDEX.md) · [Stage One methods](docs/METHODS.md) · [Stage One evidence guide](docs/EVIDENCE.md) · [Figures](docs/FIGURES.md) · [Demos](docs/DEMOS.md) · [Research roadmap](docs/ROADMAP.md) · [Safety](docs/SAFETY.md) · [Data catalog](data/README.md) · [License](LICENSE)

**License:** MIT. *Drone Hive is a research software prototype; no protected-site access, drone flight, RF power-transfer range, or field certification is asserted.*
