"""Conditional route loss after the junctions fail."""
import csv
from pathlib import Path
from random import Random

from drone_hive.colony_web import ColonyWeb


def trial(seed, count, common):
    rng = Random(seed + 50000)
    web = ColonyWeb(seed=seed, colonies=count, radio_range=105, layout_jitter=4,
                    assistance_radio=False)
    web.launch()
    web.step(3)
    ids = 'ABCDE'[:count]

    def live():
        return sum(web.connected(c + ':N1', c + ':N3') for c in ids)

    assert live() == count
    first = rng.random()
    damaged = 0
    for i, egg in enumerate(web.eggs.values()):
        if (first if common or i == 0 else rng.random()) < .2:
            web.energy_failure_losses += egg.energy
            web._energy_event('fault_loss', egg.key, 'damaged', egg.energy, 0, egg.energy)
            egg.energy = 0
            egg.mode = 'depleted'
            damaged += 1
    web.inject_failure([c + ':N2' for c in ids], 'hardware')
    web.step(5)
    assert abs(web.energy_balance_residual()) < 1e-6
    return [seed, count, len(web.bees), int(common), damaged, count - live()]


if __name__ == '__main__':
    with Path(__file__).with_name('stress.csv').open('w', newline='') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow(['seed', 'colonies', 'bees', 'common', 'damaged', 'lost'])
        for s in range(30001, 30257):
            for n in range(1, 6):
                for shared in (False, True):
                    writer.writerow(trial(s, n, shared))
