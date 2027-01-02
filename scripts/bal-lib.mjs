// BAL-03 / BAL-02: shared helpers for the balance and decision-depth harnesses.
// Both harnesses drive the real career engine headless, exactly like a player would,
// so every number they report comes from the game itself.
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, resolve} from 'node:path';
import {fork} from 'node:child_process';
import {cpus} from 'node:os';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const C = (await import(pathToFileURL(resolve(ROOT, 'js/r23-career.js')).href)).default;
export const M = (await import(pathToFileURL(resolve(ROOT, 'js/r23-match.js')).href)).default;
export const USER = 'r23:club';

export const newCareer = (seed, country = 'ROU', recruitment = process.env.BAL_PYR01 !== '1', retention = process.env.BAL_06 !== '1', promotion = process.env.BAL_08B !== '1', strength = promotion && retention && recruitment && process.env.BAL_08C !== '1', academyPath = strength && process.env.BAL_11 !== '1' && process.env.BAL_17 !== '1') => C.createCurrent({country, manager: 'QA', name: 'BAL QA', seed, color: '#15803d',
  globalCapitalVersion: 1, globalEconomyVersion: 1, inauguralWorldVersion: 1, nationalBlockVersion: 5,
  // Same rule set as a career founded from the interface; BAL_LEGACY=1 measures the pre-BAL engine.
  ...(process.env.BAL_LEGACY === '1' ? {} : {pyramidVersion: 1, ...(strength ? {leagueStrengthVersion: 1} : {}), ...(academyPath ? {academyPathVersion: 1} : {}), ...(recruitment ? {recruitmentVersion: 1, ...(retention ? {retentionVersion: 1, ...(process.env.BAL_11 === '1' ? {} : {starterTalksVersion: 1}), ...(promotion ? {promotionPlanVersion: 1} : {})} : {})} : {}), clubAppealVersion: 1, tacticDepthVersion: 1, balanceCD: 1, tacticalContextVersion: 1,
    ...(academyPath && process.env.BAL_17B !== '1' ? {tacticalShapeVersion: 1, ...(process.env.BAL_19 === '1' ? {} : {backgroundD1Version: 1, ...(process.env.EVO_01 === '1' ? {} : {rivalIntakeVersion: process.env.EVO_01B === '1' ? 1 : 2})})} : {})})});

// Average quality of a team's best eleven: the same yardstick the balance simulation used.
export const power = t => {
  const q = (t?.players || []).map(p => M.quality(p)).sort((a, b) => b - a).slice(0, 11);
  return q.length ? q.reduce((a, b) => a + b, 0) / q.length : (t?.rating ?? 0);
};
export const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
export const tryCmd = (s, a) => { try { return C.commandCurrent(s, a); } catch { return s; } };
export const nextAction = s => C.simulationStep(s).action || C.progression(s).action;

export function args(argv, defaults) {
  const o = {...defaults};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) continue;
    const key = k.slice(2), v = argv[i + 1];
    if (v === undefined || v.startsWith('--')) o[key] = true; else { o[key] = v; i++; }
  }
  return o;
}
export const list = v => String(v).split(',').filter(Boolean).map(x => /^\d+$/.test(x) ? Number(x) : x);

// Runs jobs in child processes (one per CPU) and returns their results in job order.
export async function parallel(script, jobs, workers = Math.max(1, cpus().length)) {
  const results = new Array(jobs.length);
  let next = 0;
  const runOne = () => new Promise((ok, fail) => {
    const i = next++;
    if (i >= jobs.length) return ok(false);
    const child = fork(script, ['--worker', JSON.stringify(jobs[i])], {stdio: ['ignore', 'inherit', 'inherit', 'ipc']});
    child.on('message', m => { results[i] = m; });
    child.on('exit', code => code === 0 ? ok(true) : fail(new Error(`job ${JSON.stringify(jobs[i])} exited ${code}`)));
  });
  const lane = async () => { while (await runOne()); };
  await Promise.all(Array.from({length: Math.min(workers, jobs.length)}, lane));
  return results;
}

export const verdict = (ok, label, value, target) => ({ok, label, value, target});
export function printVerdicts(title, rows) {
  console.log(`\n${title}`);
  for (const r of rows) console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.label}: ${r.value}  (țintă: ${r.target})`);
  return rows.every(r => r.ok);
}
