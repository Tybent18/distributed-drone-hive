"""Rebuild study summaries and figures from raw runs."""
import csv
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

out = Path(__file__).parent
summary = [['panel', 'group', 'metric', 'n', 'estimate', 'low95', 'high95']]
blue, red, gold = '#155687', '#b03747', '#087565'


def load(name):
    return np.genfromtxt(out / (name + '.csv'), delimiter=',', names=True, dtype=None,
                         encoding='utf8')


def stats(panel, group, metric, values, mean=False):
    n, p = len(values), np.mean(values)
    if mean:
        rng = np.random.default_rng(873)
        means = rng.choice(values, (5000, n)).mean(axis=1)
        lo, hi = np.quantile(means, [.025, .975])
    else:
        a = 1.96**2 / n
        mid = (p + a / 2) / (1 + a)
        half = 1.96 * np.sqrt((p * (1 - p) + a / 4) / n) / (1 + a)
        lo, hi = max(0, mid - half), min(1, mid + half)
    summary.append([panel, group, metric, n, *np.round([p, lo, hi], 6)])
    return p, max(0, p - lo), max(0, hi - p)


def plot(ax, x, rows, label, color, scale=100, offset=0):
    y, low, high = np.array(rows).T * scale
    ax.errorbar(np.array(x) + offset, y, [low, high], label=label, color=color,
                marker='o', capsize=4, lw=2)


def pair():
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.5), layout='constrained')
    for ax in axes:
        ax.spines[['right', 'top', 'left']].set_visible(False)
        ax.grid(axis='y', alpha=.25)
        ax.set_ylim(-4, 105)
    return fig, *axes


def finish(fig, name):
    for ax in fig.axes:
        ax.legend(frameon=False, loc='upper center', bbox_to_anchor=(.5, -.20),
                  fontsize=10, ncol=2)
    fig.savefig(out / (name + '.png'), dpi=135)
    plt.close(fig)


fig, left, right = pair()
d = load('placement')
x = [.25, .5, .75]
for fault, ax in zip(['junction', 'cascade'], [left, right], strict=True):
    ax.set_title('N2 offline' if ax == left else 'N2 and N4 offline')
    ax.set(xlabel='Position from parent (%)', ylabel='N1 reaches N3 (%)',
           xticks=[25, 50, 75], xlim=(18, 82))
    for radio in [0, 1]:
        rows = []
        samples = []
        for pos in x:
            a = d[(d['fault'] == fault) & (d['fraction'] == pos) & (d['radio'] == radio)]
            samples.append(a['connected'])
            rows.append(stats(fault, pos, 'radio' if radio else 'refuge', a['connected']))
            stats(fault, pos, 'draw' + str(radio), a['egg_draw'], True)
        if radio:
            stats(fault, '50-25', 'difference', samples[1] - samples[0], True)
        plot(ax, [25, 50, 75], rows, 'Emergency radio' if radio else 'Refuge only',
             blue if radio else red)
finish(fig, 'placement')
fig, left, right = pair()
d = load('stress')
for ax, level in [(left, 1), (right, 2)]:
    ax.set(title=f'At least {level} lost route' + ('s' if level > 1 else ''),
           xlabel='Deployed bees', ylabel='Trials affected (%)', xticks=[19, 38, 57, 76, 95])
    for common in [0, 1]:
        rows = []
        for n in range(1, 6):
            a = d[(d['colonies'] == n) & (d['common'] == common)]
            assert all(a['bees'] == n * 19)
            rows.append(stats('stress', n, f'common{common}_min{level}', a['lost'] >= level))
        plot(ax, [19, 38, 57, 76, 95], rows, 'Shared shock' if common else 'Independent',
             red if common else blue, offset=1 if common else -1)
finish(fig, 'stress')
fig, left, right = pair()
d = load('depth')
x = np.unique(d['solar'])
for key, label, color in [('depth', 'Connected depth', blue), ('camp', 'Camp spend / 10', gold)]:
    rows = []
    for s in x:
        a = d[d['solar'] == s]
        rows.append(stats('depth', s, key, a[key], True))
        if key == 'depth':
            stats('depth', s, 'full', a[key] == 132)
            stats('depth', s, 'depth_per_100', 100 * a[key] / a['camp'], True)
    plot(left, x, rows, label, color, 1 if key == 'depth' else .1)
left.set(title='Beyond the temple', xlabel='Solar budget (+170 backup)', ylim=(0, 145))
d = load('pilot')
right.set(title='One optional scout extension', ylabel='All requests (%)',
          xticks=[0, 1, 2], xticklabels=['Recall', 'Signal rule', 'Approve all'], xlim=(-.4, 2.4))
for good in [True, False]:
    rows = []
    label = 'Safe extension' if good else 'Below floor'
    for name, mask in [('recall', d['approved'] < 0), ('signal', d['approved'] == 1),
                       ('all', d['approved'] >= 0)]:
        rows.append(stats('pilot', name, label, mask & ((d['surcharge'] <= 4) == good)))
    plot(right, [0, 1, 2], rows, label, gold if good else red, offset=-.05 if good else .05)
finish(fig, 'operations')
with (out / 'summary.csv').open('w', newline='') as f:
    csv.writer(f, lineterminator='\n').writerows(summary)
