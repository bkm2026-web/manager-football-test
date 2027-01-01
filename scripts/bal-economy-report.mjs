// BAL-05. All comparisons use opening resources, before this year's results.
import {USER} from './bal-lib.mjs';
import {finances} from './bal-metrics.mjs';
import {cashChange} from './bal-ledger.mjs';

const sum = (rows, key) => rows.reduce((n, c) => n + c[key], 0);
const ratio = (x, y) => y > 0 ? x / y : null;
const median = values => {
  const v = values.filter(x => Number.isFinite(x)).sort((a, b) => a - b);
  return v.length ? (v[Math.floor((v.length - 1) / 2)] + v[Math.floor(v.length / 2)]) / 2 : null;
};
const ai = clubs => clubs.filter(c => c.id !== USER);

export function flows(clubs) {
  const fields = ['income','gate','sponsors','wages','operations','prize','academy','campus','transfers','sales','purchases'];
  const totals = Object.fromEntries(fields.map(k => [k, sum(clubs, k)]));
  const operatingSurplus = totals.income + totals.gate + totals.sponsors - totals.wages - totals.operations;
  return {...totals, observations: clubs.length, operatingSurplus, change: cashChange(totals)};
}

export function leagueWindow(rows, tier) {
  const titles = new Map(), comparisons = [], manager = [];
  let streak = 0, longest = 0, previous;
  for (const {season, clubs} of rows) {
    const league = clubs.filter(c => c.tier === tier);
    const winner = league.find(c => c.rank === 1), runner = league.find(c => c.rank === 2);
    if (!winner || !runner) throw Error('Clasament incomplet pentru liga ' + tier);
    streak = previous?.id === winner.id && previous.season + 1 === season ? streak + 1 : 1;
    previous = {id: winner.id, season};
    longest = Math.max(longest, streak);
    const title = titles.get(winner.id) || {id: winner.id, name: winner.name, count: 0};
    title.count++;
    titles.set(winner.id, title);
    if (winner.id === USER) {
      manager.push({xiGap: winner.xi - runner.xi, vsSecond: ratio(winner.opening, runner.opening),
        vsRivals: ratio(winner.opening, median(ai(league).map(c => c.opening))),
        poorer: winner.opening < runner.opening});
      continue;
    }
    const rivals = ai(league).filter(c => c.id !== winner.id);
    const relative = key => ratio(winner[key], median(rivals.map(c => c[key])));
    comparisons.push({
      xiGap: runner.id === USER ? null : winner.xi - runner.xi,
      vsSecond: runner.id === USER ? null : ratio(winner.opening, runner.opening),
      vsRivals: relative('opening'), budgetVsRivals: relative('budget'), wagesVsRivals: relative('openingPayroll'),
      aboveSecond: runner.id === USER ? null : winner.opening > runner.opening,
      richest: rivals.every(c => c.opening <= winner.opening)
    });
  }
  const distribution = [...titles.values()].sort((a, b) => b.count - a.count);
  const pairs = comparisons.filter(c => c.aboveSecond !== null);
  const typical = key => median(comparisons.map(c => c[key]));
  return {
    seasons: rows.length, distinct: titles.size, longest, distribution,
    managerWins: manager.length, managerBelowSecond: manager.filter(c => c.poorer).length,
    managerMedianXiGap: median(manager.map(c => c.xiGap)),
    managerMedianVsSecond: median(manager.map(c => c.vsSecond)),
    managerMedianVsRivals: median(manager.map(c => c.vsRivals)),
    aiWins: comparisons.length, richestWins: comparisons.filter(c => c.richest).length,
    pairs: pairs.length, aboveSecond: pairs.filter(c => c.aboveSecond).length,
    medianXiGap: typical('xiGap'), medianVsSecond: typical('vsSecond'), medianVsRivals: typical('vsRivals'),
    medianBudgetVsRivals: typical('budgetVsRivals'), medianPayrollVsRivals: typical('wagesVsRivals'),
    flows: flows(rows.flatMap(r => ai(r.clubs).filter(c => c.tier === tier)))
  };
}

export function checkpoints(rows) {
  if (rows.some((r, i) => r.season !== i + 1)) throw Error('Sezoane lipsă sau duplicate');
  if (!rows.length) return [];
  let previous;
  for (const row of rows) {
    if (previous && row.clubs.some(c => previous.get(c.id) !== c.opening))
      throw Error('Solduri discontinue în S' + row.season);
    previous = new Map(row.clubs.map(c => [c.id, c.closing]));
  }
  const base = finances(ai(rows[0].clubs));
  return [...new Set([10, 25, 50, 100, rows.length])].filter(n => n <= rows.length).map(n => {
    const years = rows.slice(0, n), last = ai(years.at(-1).clubs), current = finances(last);
    const divisions = [1,2,3,4,5].map(tier => ({
      tier, current: finances(last.filter(c => c.tier === tier)),
      all: leagueWindow(years, tier), recent: leagueWindow(years.slice(-10), tier),
      active: leagueWindow(years.filter(r => r.tier === tier), tier),
      background: leagueWindow(years.filter(r => r.tier !== tier), tier)
    }));
    return {seasons: n, current, divisions, cashGrowth: ratio(current.meanBalance, base.meanBalance),
      expenseGrowth: ratio(current.meanExpenses, base.meanExpenses), flows: flows(years.flatMap(r => ai(r.clubs))),
      recentFlows: flows(years.slice(-10).flatMap(r => ai(r.clubs)))};
  });
}
