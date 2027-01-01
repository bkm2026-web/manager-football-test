// PYR-01. The old projection remains byte-for-byte available to unmarked saves.
// The pinned localities are from GeoNames (CC BY 4.0), see catalog/README.md.
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const marker = '/* PYR-01 · GeoNames CC BY 4.0 · see catalog/README.md */';
function installPyramid(catalog, localities) {
  const size = 20, tiers = 5;
  const prefixes = ['FC', 'AFC', 'SC', 'AC', 'Sporting', 'United', 'Athletic', 'City', 'Real', 'Sport', 'Racing', 'AS', 'Olympic', 'Inter', 'Dynamo'];
  function build(country) {
    const places = localities[country.code], names = new Set();
    const label = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let cursor = 0;
    function clubName(original) {
      // Prefer existing local club names over numbered or country-code placeholders.
      let value = original && !original.includes(country.code) ? original : '';
      while (!value || names.has(label(value))) {
        const prefix = prefixes[Math.floor(cursor / places.length)];
        if (!prefix) throw Error('Insufficient localities for ' + country.code);
        value = prefix + ' ' + places[cursor++ % places.length];
      }
      names.add(label(value));
      return value;
    }
    const first = country.divisions[0].clubs;
    const second = country.divisions[1]?.clubs;
    const upper = second?.[0].rating ?? first.at(-1).rating + 3;
    // Keep national differences at the top. Spread the lower tiers across
    // the available rating range, leaving room for progression in small leagues.
    const bottom = Math.max(25, upper - 35);
    const step = (upper - bottom) / (tiers - 1);
    const divisions = Array.from({length: tiers}, (_, index) => {
      const tier = index + 1, source = country.divisions[index]?.clubs;
      const clubs = Array.from({length: size}, (_, position) => {
        const fraction = position / (size - 1);
        const rating = index === 0 ? first[Math.round(fraction * (first.length - 1))].rating
          : Math.round(upper - step * (index - 1 + fraction));
        return {id: country.code + ':' + tier + ':' + (position + 1), name: clubName(source?.[position]?.name), rating};
      });
      return {tier, provisional: false, clubs};
    });
    return {...country, divisions};
  }
  // BAL-08d. Keep the two endpoints and the spread inside each division.
  // The D5 to D4 gap uses at most a third of the whole national range.
  function rebalance(country) {
    const means = country.divisions.map(d => d.clubs.reduce((sum,c) => sum+c.rating,0) / d.clubs.length);
    const top = means[0], base = means[4];
    const fourth = base + Math.min(7, (top-base)/3);
    const step = (top-fourth)/3;
    const divisions = country.divisions.map((d,i) => {
      if (d.tier === 1 || d.tier === tiers) return d;
      const shift = Math.round(fourth + (4-d.tier)*step - means[i]);
      return {...d, clubs:d.clubs.map(c => ({...c,rating:c.rating+shift}))};
    });
    return {...country, divisions};
  }
  const profiles = new Map();
  // Share the 78 foreign pyramids. Only the founding country's last AI
  // roster has a vacant place. The normal creation path fills it with USER.
  catalog.forCareer = function(state) {
    if (state?.pyramidVersion !== 1) return catalog.countries;
    const revised = state.leagueStrengthVersion === 1;
    if (!profiles.has(revised)) {
      const all = catalog.countries.map(build);
      profiles.set(revised, {full:revised ? all.map(rebalance) : all, homes:new Map()});
    }
    const {full,homes} = profiles.get(revised);
    const code = state.country;
    if (!code) return full;
    if (!homes.has(code)) {
      const home = full.find(c => c.code === code);
      if (!home) return full;
      const divisions = home.divisions.map(d => d.tier === tiers ? {...d, clubs: d.clubs.slice(0, -1)} : d);
      homes.set(code, full.map(c => c === home ? {...c, divisions} : c));
    }
    return homes.get(code);
  };
}

export function withPyramid(source) {
  const rows = readFileSync(new URL('../catalog/geonames-v1.tsv', import.meta.url), 'utf8').trim().split(/\r?\n/);
  const localities = {};
  for (const row of rows.slice(1)) {
    const [code,,,,,,place] = row.split('\t');
    const list = localities[code] ??= [];
    if (!list.includes(place)) list.push(place);
  }
  return source.split(marker)[0] + marker + '\n(' + installPyramid.toString() +
    ')(typeof module!=="undefined"&&module.exports?module.exports:globalThis.MFR23Catalog,' + JSON.stringify(localities) + ');\n';
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = new URL('../js/r23-catalog.js', import.meta.url);
  const source = readFileSync(file, 'utf8'), result = withPyramid(source);
  if (process.argv.includes('--check')) {
    if (result !== source) throw Error('Run node scripts/catalog-pyramid.mjs');
  } else writeFileSync(file, result);
}
