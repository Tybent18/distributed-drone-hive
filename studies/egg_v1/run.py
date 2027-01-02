"""Run from repository root with python -m studies.egg_v1.run."""
import csv
from pathlib import Path
from random import Random

from drone_hive.colony_web import ColonyWeb

OUT = Path(__file__).parent


def trial(seed, position, failure, radio):
    reach = Random(seed + 200000).uniform(65, 110)
    web = ColonyWeb(seed=seed, colonies=1, radio_range=reach, layout_jitter=9,
                    egg_radio=radio, assistance_radio=False)
    web.launch()
    for egg in web.eggs.values():
        left, right = web.nests[egg.left], web.nests[egg.right]
        egg.x = left.x + position * (right.x - left.x)
        egg.y = left.y + position * (right.y - left.y)
    web.step(5)
    assert all(e.energy == e.capacity for e in web.eggs.values())
    failed = ['A:N2'] if failure == 'junction' else ['A:N2', 'A:N4']
    web.inject_failure(failed, 'hardware')
    web.step(20)
    assert all(evt.destination not in web.eggs for evt in web.energy_ledger)
    assert abs(web.energy_balance_residual()) < 1e-6
    spent = sum(e.capacity - e.energy for e in web.eggs.values())
    charge = sum(x.credited for x in web.energy_ledger if x.source in web.eggs
                 and x.kind == 'docked_charge')
    return [seed, round(reach, 5), position, failure, int(radio),
            int(web.connected('A:N1', 'A:N3')), round(spent, 5), round(charge, 5)]


if __name__ == '__main__':
    with (OUT / 'placement.csv').open('w', newline='') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow(['seed', 'range', 'fraction', 'fault', 'radio', 'connected',
                         'egg_draw', 'charge_delivered'])
        for s in range(10001, 10257):
            for frac in (.25, .5, .75):
                for fault in ('junction', 'cascade'):
                    for enabled in (False, True):
                        writer.writerow(trial(s, frac, fault, enabled))
