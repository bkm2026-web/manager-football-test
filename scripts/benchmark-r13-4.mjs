import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { arch, cpus, platform, release, totalmem } from 'node:os';
import { performance } from 'node:perf_hooks';
import vm from 'node:vm';
import { createEngineContext } from './engine-harness.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const samples = Number(option('--samples', 5));
const seed = Number(option('--seed', 2917));
const baseline = option('--ref', null);
if (!Number.isInteger(samples) || samples < 1 || !Number.isInteger(seed)) throw Error('Invalid samples or seed');
const source = baseline
  ? execFileSync('git', ['show', baseline + ':js/engine.js'], { maxBuffer: 8 * 1024 * 1024 }).toString()
  : readFileSync(process.env.ENGINE_PATH || new URL('../js/engine.js', import.meta.url), 'utf8');
const runs = new Map();
const snapshots = [];
let maxObservedHeap = 0;
const run = (context, code) => vm.runInContext(code, context, { timeout: 180_000 });

async function measure(name, task) {
  const started = performance.now();
  const result = await task();
  const values = runs.get(name) || [];
  values.push(performance.now() - started);
  runs.set(name, values);
  maxObservedHeap = Math.max(maxObservedHeap, process.memoryUsage().heapUsed);
  return result;
}

let lastHeap;
for (let sample = 0; sample < samples; sample++) {
  global.gc?.();
  const context = createEngineContext(source);
  Object.assign(context, { Blob, Response, CompressionStream, DecompressionStream, atob, btoa,
    seed, document: { addEventListener() {}, querySelector: () => null, getElementById: () => null } });
  await measure('newCareer', () => run(context, `startSyntheticCareer({
    name: RO_DRAFT_2917[0][0][0], country: 'România', difficulty: 'accesibil', seed
  }); validateSave(state)`));
  const stats = await measure('snapshotAndGzip', () => run(context, 'snapshot177(state)'));
  const legacy = run(context, 'JSON.stringify(state)');
  // Populate three distinct slots. Slot 3 uses unpacked JSON, supported by older releases.
  run(context, 'const original = state;');
  context.legacy = legacy;
  context.compact = stats.compact;
  run(context, 'localStorage.setItem(slotKey(1),compact);localStorage.setItem(slotKey(2),compact);localStorage.setItem(slotKey(3),legacy);');
  await measure('readValidateThreeSlotsAndLoad', () => run(context, `(async () => {
    const optimized=typeof prepareLoadedCareer176==='function';
    const careers=await Promise.all([1, 2, 3].map(n => loadDurableSlot176(n,null,optimized&&n===1)));
    if(optimized)state=prepareLoadedCareer176(careers[0]);
    else{state=load(1);validateSave(state);}
  })()`));
  await measure('summarizeThreeSlotsRepeatedly', () => run(context, 'for(let i=0;i<5;i++) for(const n of [1,2,3]) if(!slotInfo(n)) throw Error("Missing slot");'));
  await measure('loadLegacySlot', () => run(context, 'state=load(3);validateSave(state);'));
  await measure('transferSearchAndRender', () => run(context, 'viewMarket()'));
  await measure('advanceOneStep', () => run(context, 'runStep();validateSave(state);'));
  if (!args.includes('--skip-season')) await measure('simulateSeason', () => run(context, 'runAudit29(1);validateSave(state);'));
  await measure('exportCode', () => run(context, 'exportCode177()'));
  snapshots.push({ rawBytes: stats.rawSize, compactBytes: stats.compactSize,
    storedBytes: typeof stats.packed === 'string' ? Buffer.byteLength(stats.packed) : stats.packed.size });
  global.gc?.();
  lastHeap = process.memoryUsage().heapUsed;
}

const percentile = (values, fraction) => values.toSorted((a, b) => a - b)[Math.ceil(values.length * fraction) - 1];
console.log(JSON.stringify({
  source: baseline || 'working tree', seed, samples,
  profile: { node: process.version, os: platform(), release: release(), arch: arch(), cpu: cpus()[0]?.model, logicalCpus: cpus().length, ramBytes: totalmem() },
  timingMs: Object.fromEntries([...runs].map(([name, values]) => [name, {
    p50: +percentile(values, .5).toFixed(1), p95: +percentile(values, .95).toFixed(1),
  }])),
  memory: { maxObservedHeapBytes: maxObservedHeap, lastHeapBytes: lastHeap, processPeakRssKiB: process.resourceUsage().maxRSS, forcedGc: !!global.gc },
  snapshot: snapshots[0],
}, null, 2));
