"""Rebuild BAL-04 match counts from local Football-Data.co.uk CSV and RSSSF snapshots."""
import csv
import html
import json
import re
import sys
from pathlib import Path

EURO = {
    'ENG': 'E0 E1 E2 E3 EC', 'SCO': 'SC0 SC1', 'GER': 'D1 D2',
    'ESP': 'SP1 SP2', 'ITA': 'I1 I2', 'FRA': 'F1 F2', 'BEL': 'B1',
    'NED': 'N1', 'POR': 'P1', 'TUR': 'T1', 'GRE': 'G1',
}
EXTRA = 'ARG AUT BRA CHN DNK FIN IRL JPN MEX NOR POL ROU RUS SWE SWZ USA'
YEARS = range(2016, 2026)


def collect(folder, code, extra):
    counts = {year: [0, 0, 0] for year in YEARS}
    seen = set()
    for year in ([None] if extra else YEARS):
        filename = f'{code}.csv' if extra else f'{year-2001}{year-2000}-{code}.csv'
        with (folder / filename).open(encoding='latin1', newline='') as stream:
            for row in csv.DictReader(stream):
                if not row['Date']:
                    continue
                end = int(row['Season'].split('/')[-1]) if extra else year
                if end not in counts:
                    continue
                keys = ('Home', 'Away', 'HG', 'AG', 'Res') if extra else (
                    'HomeTeam', 'AwayTeam', 'FTHG', 'FTAG', 'FTR')
                home, away, h, a, result = (row[k].strip() for k in keys)
                key = (end, row['Date'], home, away)
                if not h and not a and not result:
                    continue
                h, a = int(h), int(a)
                if not home or not away or min(h, a) < 0 or key in seen or result != (
                        'D' if h == a else 'H' if h > a else 'A'):
                    raise ValueError((filename, key, h, a, result))
                seen.add(key)
                counts[end][0] += 1
                counts[end][1] += h + a
                counts[end][2] += int(h == a)
    return [v if v[0] else None for v in counts.values()]


def romanian_second(folder, year):
    """RSSSF tables include awarded scores. Count each phase once, excluding knockout ties."""
    source = (folder / f'roem{year}.html').read_bytes().decode('latin1')
    lines = [' '.join(line.split()) for line in html.unescape(re.sub('<[^>]+>', '', source)).splitlines()]
    # The first heading is in the index. The second begins the division tables.
    start = lines.index('Liga a 2-a', lines.index('Liga a 2-a') + 1)
    end = lines.index('Liga a 3-a', start) if 'Liga a 3-a' in lines[start:] else len(lines)
    pattern = r'^(?:\d+|-)\.\s*.*?\s+(\d+) (\d+) (\d+) (\d+) (\d+)\s*-\s*(\d+)\s+'
    blocks, rows = [], []
    for line in lines[start:end] + ['']:
        match = re.match(pattern, line)
        if match:
            rows.append(tuple(map(int, match.groups())))
        elif not line.startswith('-'):
            # Some tables appear both before and after the round-by-round results.
            if rows and rows not in blocks:
                blocks.append(rows)
            rows = []
    expected = {2016: 6, 2017: 1, 2018: 1, 2019: 1, 2020: 2}.get(year, 4)
    if len(blocks) != expected:
        raise ValueError(f'Check Liga 2 phases for {year}')
    games = goals = draws = 0
    for block in blocks:
        p, w, d, losses, gf, ga = map(sum, zip(*block))
        if p != w + d + losses or gf != ga or d % 2 or w != losses or not p:
            raise ValueError(f'Unbalanced Liga 2 table for {year}')
        games += p // 2
        goals += gf
        draws += d // 2
    return [games, goals, draws]


def main(folder):
    data = {}
    for country, codes in EURO.items():
        for tier, code in enumerate(codes.split(), 1):
            data[f'{country}-{tier}'] = [code, *collect(folder, code, False)]
    for code in EXTRA.split():
        country = {'SWZ': 'SUI', 'DNK': 'DEN'}.get(code, code)
        data[f'{country}-1'] = [code, *collect(folder, code, True)]
    data['ROU-2'] = ['RSSSF', *(romanian_second(folder, year) for year in YEARS)]
    print('{')
    print(',\n'.join(f'  "{key}": ' + json.dumps(row, separators=(',', ':'))
                     for key, row in sorted(data.items())))
    print('}')


if __name__ == '__main__':
    main(Path(sys.argv[1]))
