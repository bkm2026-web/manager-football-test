"""Generate the v1 display overlay and provenance from pinned GeoNames extracts."""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
import re
import unicodedata
import zipfile

ROOT = Path(__file__).resolve().parents[1]
COUNTRY = dict(zip(
    'BUL CHI CRO CRC DEN FRO GER GRE HON KOS LAT NED POR RSA SOL SUI URU ALG KSA FIJ'.split(),
    'BG CL HR CR DK FO DE GR HN XK LV NL PT ZA SB CH UY DZ SA FJ'.split(),
))
BRITAIN = dict(ENG='ENG', SCO='SCT', WAL='WLS', NIR='NIR')
FULL = set('RO FO XK MT GI AD SM EG NG KR FJ SB DZ SA'.split())
MICRO = set('GI AD SM MT'.split())
ROMANIA = '''
Viscri|Biertan|Saschiz|Rimetea|Ciocănești|Cacica|Șirnea|Peștera|Măgura|Brebu Nou|
Gărâna|Luncani|Sâmbăta de Sus|Moieciu de Sus|Fundata|Hărman|Prejmer|Sânpetru|
Poiana Mărului|Holbav|Micloșoara|Mălâncrav|Criț|Meșendorf|Cloașterf|
Roșia Montană|Albac|Gârda de Sus|Scărișoara|Arieșeni|Poieni|Ciucea|
Bonțida|Sic|Mănăstireni|Mărișel|Măguri-Răcătău|Săvădisla|Vadu Crișului|
Bulz|Roșia|Rășinari|Gura Râului|Sibiel|Săcel|Sadu|Cârțișoara|Porumbacu de Sus|
Avrig|Corbi|Nucșoara|Lerești|Rucăr|Dâmbovicioara|Dragoslavele|Nămăești|
Mățău|Albeștii de Muscel|Săpânța|Breb|Botiza|Șurdești|Desești|Bârsana|
Ieud|Glod|Sârbi|Budești|Dobric|Colibița|Lunca Ilvei|Poiana Stampei|Moldovița|
Vatra Moldoviței|Marginea|Todirești|Horodnic de Sus|Pojorâta|Sadova|Panaci|
Sarichioi|Jurilovca|Letea|Caraorman|Sfântu Gheorghe|Crișan|Chilia Veche|
Mila 23|Murighiol|Dunavățu de Jos|Enisala|Niculițel|Greci|Peceneaga
'''.replace('\n', '').split('|')


def fold(value):
    decomposed = unicodedata.normalize('NFKD', value.casefold())
    return ''.join(ch for ch in decomposed if ch.isalnum())


def club_label(place, reserved):
    for prefix in ('FC', 'AFC', 'SC'):
        label = f'{prefix} {place}'
        canonical = fold(label)
        if canonical not in reserved:
            reserved.add(canonical)
            return label
    raise ValueError(f'No unique club label for {place}')


def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def records(path, member):
    with zipfile.ZipFile(path) as archive, archive.open(member) as data:
        for row in csv.reader(io.TextIOWrapper(data, encoding='utf-8'), delimiter='\t'):
            if len(row) == 19 and row[6] == 'P' and row[7] in {'PPL', 'PPLA', 'PPLX', 'PPLC', 'PPLA2', 'PPLA3', 'PPLA4'}:
                name = unicodedata.normalize('NFC', row[1].translate(str.maketrans('ŞşŢţ', 'ȘșȚț')))
                if 2 <= len(name) <= 32 and not re.search(r'[<>"`\x00-\x1f\u202a-\u202e\u2066-\u2069]', name):
                    yield row, name


def rank(row, preferred):
    data, name = row
    size = int(data[14])
    # Small populated places with recorded population have the strongest rural evidence.
    if data[7] == 'PPL' and 0 < size <= 5000:
        return (0, preferred.get(fold(name), 1000), abs(size - 1300), int(data[0]))
    if data[7] == 'PPL' and not size:
        return (1, 0, 0, int(data[0]))
    return (2, data[7] == 'PPLC', size or 0, int(data[0]))


CATALOG = ROOT / 'catalog/geonames-v1.tsv'
COLUMNS = ['association', 'country', 'division', 'position', 'engine_name', 'display_name', 'locality',
           'geonames_id', 'feature_code', 'population', 'admin1', 'latitude', 'longitude',
           'source_archive', 'consulted', 'status']


def write_catalog(provenance):
    reserved = {fold(row[4]) for row in provenance}
    for row in provenance:
        row[5] = club_label(row[6], reserved)
    aliases = {row[4]: row[5] for row in provenance}
    with CATALOG.open('w', encoding='utf-8', newline='') as f:
        writer = csv.writer(f, delimiter='\t', lineterminator='\n')
        writer.writerow(COLUMNS)
        writer.writerows(provenance)
    editor = ROOT / 'js/world-editor.js'
    js = editor.read_text(encoding='utf-8')
    start = '// BEGIN GENERATED GEONAMES ALIASES'
    end = '// END GENERATED GEONAMES ALIASES'
    entries = '\n'.join('  ' + json.dumps([k, v], ensure_ascii=False) + ',' for k, v in aliases.items())
    block = start + '\nconst geographic = new Map([\n' + entries + '\n]);\n' + end
    js = re.sub(re.escape(start) + r'.*?' + re.escape(end), lambda _: block, js, flags=re.S)
    if start not in js:
        raise ValueError('Missing generated aliases block in world editor')
    editor.write_text(js, encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('geonames', nargs='?', type=Path, help='Directory containing the dated extracts and countryInfo.txt')
    parser.add_argument('inventory', nargs='?', type=Path, help='Catalog JSON from check-engine.mjs --catalog-only --catalog-json FILE')
    parser.add_argument('--date', help='Source consultation date (YYYY-MM-DD)')
    parser.add_argument('--relabel', action='store_true', help='Keep the checked-in localities and rewrite only club labels')
    args = parser.parse_args()
    if args.relabel:
        with CATALOG.open(encoding='utf-8', newline='') as f:
            reader = csv.reader(f, delimiter='\t')
            if next(reader) != COLUMNS:
                raise ValueError('Unexpected locality catalog columns')
            provenance = list(reader)
        write_catalog(provenance)
        return
    if not (args.geonames and args.inventory and args.date):
        parser.error('geonames, inventory and --date are required when sourcing localities')
    source = args.geonames
    inventory = json.loads(args.inventory.read_text(encoding='utf-8'))['countries']
    with (source / 'countryInfo.txt').open(encoding='utf-8') as f:
        iso = {r[1]: r[0] for r in csv.reader(f, delimiter='\t') if r and not r[0].startswith('#')}
    iso.update(COUNTRY)
    global_rows = {}
    for row, name in records(source / 'cities500.zip', 'cities500.txt'):
        global_rows.setdefault(row[8], []).append((row, name))
    ids = set()
    provenance = []
    for association in inventory:
        code = association['code']
        cc = 'GB' if code in BRITAIN else iso[code]
        archive = cc + '.zip' if cc in FULL else 'cities500.zip'
        candidates = list(records(source / archive, cc + '.txt')) if cc in FULL else global_rows[cc]
        candidates = [pair for pair in candidates if code not in BRITAIN or pair[0][10] == BRITAIN[code]]
        preferred = {fold(name): i for i, name in enumerate(ROMANIA)} if cc == 'RO' else {}
        ranked = iter(sorted(candidates, key=lambda pair: rank(pair, preferred)))
        used_localities = set()
        for division in association['divisions']:
            for club in division['clubs']:
                for row, place in ranked:
                    if row[0] in ids or fold(place) in used_localities:
                        continue
                    status = ('small_populated_place' if row[7] == 'PPL' and 0 < int(row[14]) <= 5000 else
                              'microstate_locality' if cc in MICRO else 'rural_status_pending')
                    break
                else:
                    raise ValueError(f'No eligible locality: {code}, {club["position"]}')
                ids.add(row[0])
                used_localities.add(fold(place))
                provenance.append([code, cc, division['division'], club['position'], club['name'], '', place,
                                   row[0], row[7], row[14], row[10], row[4], row[5], archive, args.date, status])
    write_catalog(provenance)
    sources = {p.name: digest(p) for p in sorted(source.iterdir()) if p.name in
               {'countryInfo.txt', 'cities500.zip', *(cc + '.zip' for cc in FULL)}}
    (ROOT / 'catalog/geonames-v1-sources.json').write_text(json.dumps({
        'consulted': args.date, 'baseUrl': 'https://download.geonames.org/export/dump/',
        'license': 'CC BY 4.0', 'sha256': sources,
    }, indent=2) + '\n', encoding='utf-8')
    print(f'{len(provenance)} club labels, {len(ids)} unique GeoNames IDs')
    for status in sorted({p[-1] for p in provenance}):
        rows = [p for p in provenance if p[-1] == status]
        print(status, len(rows), sorted({p[0] for p in rows}))


if __name__ == '__main__':
    main()
