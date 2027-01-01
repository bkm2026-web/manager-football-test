import vm from 'node:vm';
import { performance } from 'node:perf_hooks';

export function createEngineContext(source) {
  const values = new Map();
  const context = vm.createContext({
    console,
    performance,
    window: { addEventListener() {} },
    document: { addEventListener() {} },
    localStorage: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: key => values.delete(key),
    },
    setTimeout,
    clearTimeout,
    TextEncoder,
    TextDecoder,
  });
  vm.runInContext(source, context, { filename: 'js/engine.js', timeout: 10_000 });
  vm.runInContext(`
    let syntheticRngState;
    function restoreSyntheticRng(value) {
      syntheticRngState = value >>> 0;
      Math.random = () => {
        syntheticRngState = (Math.imul(syntheticRngState, 1664525) + 1013904223) >>> 0;
        return syntheticRngState / 4294967296;
      };
    }
    function startSyntheticCareer({ name, country, difficulty, seed, takeover = true }) {
      render = () => {};
      noSave = true;
      // The game normally initializes player IDs from Date.now().
      uidCounter = 1_700_000_000_000;
      restoreSyntheticRng(seed);
      newGame(name, takeover, country, difficulty);
    }
  `, context);
  return context;
}
