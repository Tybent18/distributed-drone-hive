# Drone Hive — Research Paper Library

For the current interactive prototype, see the [Depth Lab gallery](../docs/DEMOS.md) and [planner examples](../docs/CHALLENGES.md). The [January study](../studies/egg_v1/) separates planner results, Python trials and synthetic pilot decisions.

[Project home](../README.md) · [Research documentation](../docs/INDEX.md) · [Experimental evidence](../data/README.md)

This folder hosts **draft manuscripts**, not published peer-reviewed articles. Authorship and affiliation must be confirmed before submission. Numerical results refer to *software simulations* unless the manuscript specifically says otherwise.

| Work | Status | Evidence basis | Access |
|---|---|---|---|
| **Paper 1 — Federated Bee-Inspired Drone Hives for Fault-Tolerant, Non-Invasive Reconnaissance: Architecture, Simulation Baselines, and Preliminary Software Verification** | Draft preprint v0.2, not submitted | Frozen September 2026 Stage One + October 2026 engineering checks + January 2027 reserve experiments | [Manuscript source](DRONE_HIVE_RESEARCH_MANUSCRIPT.md) · [PDF](Drone_Hive_Formal_Research_Paper.pdf) · [Word](Drone_Hive_Formal_Research_Paper.docx) |
| **Paper 2 — Contingency Egg Placement and Fault-Tolerant Swarm Infrastructure** | Planned | Requires matched C0–C6 experiments, real recovery metrics, and intervals | [Study protocol](../docs/STAGE_TWO_EXPERIMENT_PROTOCOL.md) |
| **Paper 3 — Federated Colony Authority and Resilient Coordination** | Proposed | Needs controlled partition, leader fencing, and security experiments | [Architecture](../docs/ARCHITECTURE.md) |
| **Paper 4 — Cooperative Mapping and Non-Invasive Archaeological Reconnaissance** | Proposed | Needs ground truth, calibrated synthetic sensor models, and verified delivery | [Study protocol](../docs/STAGE_TWO_EXPERIMENT_PROTOCOL.md) |

**Citation:** the root [CITATION.cff](../CITATION.cff) cites the SOFTWARE, not a peer-reviewed publication. When a manuscript receives a stable DOI, add separate manuscript citation metadata. Avoid invented DOI/venue claims.

The old Stage One baseline is archived, not superseded by Stage Two estimates. CI artifacts may expire; only committed, verified bundles count as permanent published research records.

Run the following from the repository root with ReportLab and Pandoc installed to include the January figures.

```sh
python papers/render_paper.py
pandoc --resource-path=papers papers/DRONE_HIVE_RESEARCH_MANUSCRIPT.md -o papers/Drone_Hive_Formal_Research_Paper.docx
```
