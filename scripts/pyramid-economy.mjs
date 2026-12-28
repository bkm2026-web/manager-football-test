// Reapply the existing GSCM rules to the new catalog, leaving legacy tables intact.
import {readFileSync, writeFileSync} from 'node:fs';
import catalog from '../js/r23-catalog.js';
import finance from '../js/r24-finance.js';
import squad from '../js/r24-squad.js';
import gscm from './gscm-v1.cjs';
import ecosystem from './gscm-ecosystem.cjs';

const Catalog = {countries: catalog.forCareer({pyramidVersion: 1})};
const model = gscm.buildModel(Catalog, finance, squad);
const policy = ecosystem.buildPolicy({Catalog, model});
function generate(module, name, entries) {
  const file = new URL('../js/' + module + '.js', import.meta.url);
  const old = readFileSync(file, 'utf8');
  const begin = '// BEGIN GENERATED ' + name, end = '// END GENERATED ' + name;
  const lines = Catalog.countries.map(c => ' ' + JSON.stringify(Object.fromEntries(entries(c))).slice(1,-1));
  const table = begin + '\nconst ' + name + '=Object.freeze({\n' + lines.join(',\n') + '\n});\n' + end;
  if (!old.includes(begin) || !old.includes(end)) throw Error('Missing ' + name);
  const next = old.slice(0,old.indexOf(begin)) + table + old.slice(old.indexOf(end)+end.length);
  if (process.argv.includes('--check')) {
    if (next !== old) throw Error('Run node scripts/pyramid-economy.mjs');
  } else writeFileSync(file, next);
}
generate('r24-market', 'PYRAMID_CAPITAL', c => [
  [c.code, model.founder(c.code).capital],
  ...c.divisions.flatMap(d => d.clubs.map(t => [t.id, model.existing(c.code, t.id).capital]))
]);
generate('r24-club', 'PYRAMID_CENTRAL', c =>
  c.divisions.map(d => [c.code+':'+d.tier, policy.profile(c.code, d.tier).central]));
