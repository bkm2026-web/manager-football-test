// BAL-05. Reconcile domestic AI cash from one opening snapshot to the next.
import catalog from '../js/r23-catalog.js';
import calendar from '../js/r24-calendar.js';
import finance from '../js/r24-finance.js';
import market from '../js/r24-market.js';
import {USER} from './bal-lib.mjs';

export const accounts = state => Object.fromEntries(Object.keys(state.marketBasic.aiFunds)
  .map(id => [id, market.accountView(state, id)]));

export function transfers(state, season, ids) {
  const net = new Map(ids.map(id => [id, {purchases: 0, sales: 0, transfers: 0}]));
  const add = (id, amount) => {
    const row = net.get(id);
    if (!row) return;
    if (amount < 0) row.purchases -= amount;
    else row.sales += amount;
    row.transfers += amount;
  };
  for (const d of state.rosterBasic.aiDeals) if (d.season === season) {
    add(d.buyer, -d.amount);
    add(d.seller, d.amount);
  }
  // Deal amounts are signed from the human manager's perspective.
  for (const d of state.marketBasic.deals) if (d.season === season) add(d.clubId, -d.amount);
  return net;
}

// A season change can pay the first periodic bill of the following year.
// Other entries (including a day-one home gate) belong to their sporting year.
export function managerLedger(financeState, season, from, until, openingEntries) {
  const bill = new Set(['support','sponsorIncome','operations','wages']);
  const manager = {opening: financeState.openingCash, purchases: 0, sales: 0, wages: 0, prize: 0};
  let change = 0;
  // Delegated projects can be signed inside the rollover command. When
  // available, use the actual opening cursor, even for first-day transactions.
  const snapshot = openingEntries !== undefined;
  if (snapshot && (!Number.isSafeInteger(openingEntries) || openingEntries < 0 ||
      openingEntries > financeState.entries.length)) throw Error('Registru inițial invalid');
  for (const [i,e] of financeState.entries.entries()) {
    const periodic = bill.has(e.kind);
    const before = snapshot ? i < openingEntries : periodic ? e.day < from : e.day <= (season - 1) * calendar.SEASON_DAYS;
    if (before) manager.opening += e.amount;
    else if (snapshot || (periodic ? e.day < until : e.day <= season * calendar.SEASON_DAYS)) {
      change += e.amount;
      if (e.kind === 'transferPurchase') manager.purchases -= e.amount;
      if (e.kind === 'transferSale') manager.sales += e.amount;
      if (e.kind === 'wages') manager.wages -= e.amount;
      if (e.kind === 'leaguePrize') manager.prize += e.amount;
    }
  }
  return {...manager, closing: manager.opening + change};
}

export const cashChange = c => c.income + c.sponsors + c.gate + c.prize + c.transfers
  - c.wages - c.operations - c.academy - c.campus;

export function ledger(state, {archive, start, end, tier, powers, openingEntries}, next) {
  const {season, divisions} = archive;
  const ids = catalog.forCareer(state).find(c => c.code === state.country).divisions.flatMap(d => d.clubs.map(t => t.id));
  const order = new Map(ids.map((id, i) => [id, i]));
  const table = divisions.flatMap(d => d.table);
  if (state.pyramidVersion !== 1 || ids.length !== 99 || order.size !== ids.length ||
      divisions.length !== 5 || !divisions.some(d => d.tier === tier) ||
      new Set(divisions.map(d => d.tier)).size !== 5 || new Set(table.map(t => t.id)).size !== 100 ||
      divisions.some(d => ![1,2,3,4,5].includes(d.tier) || d.table.length !== 20 || d.table.some(t => t.p !== 38 ||
        (t.id === USER ? d.tier !== tier : !order.has(t.id))))) throw Error('Clasament incomplet sau liga activă greșită');
  const net = transfers(state, season, ids);
  const from = start[ids[0]].nextDueDay, until = next[ids[0]].nextDueDay;
  const months = state.marketBasic.aiAccounts.months.filter(m => m.day >= from && m.day < until);
  if (months.length < 12 || months.length > 13 || from + months.length * finance.PERIOD !== until ||
      months.some((m, i) => m.day !== from + i * finance.PERIOD || m.rows.length !== ids.length))
    throw Error('Jurnal lunar incomplet');
  const clubs = divisions.flatMap(d => d.table.map(({id, name, pts}, index) => {
    const xi = powers[id];
    if (!Number.isFinite(xi)) throw Error('Lipsește valoarea primului 11 pentru ' + id);
    const row = {tier: d.tier, rank: index + 1, id, name, pts, xi};
    if (id === USER) {
      const manager = managerLedger(state.finance, season, from, until, openingEntries);
      if (season === state.journey.season - 1 && manager.closing !== state.finance.balance)
        throw Error('Soldul clubului fondat nu corespunde registrului');
      return {...row, ...manager};
    }
    const a = start[id], z = end[id], b = next[id];
    const c = {...row, opening: a.balance, budget: a.marketBudget, openingPayroll: a.payroll,
      balance: z.balance, academyLevel: z.academyLevel, payroll: z.payroll, expenses: z.expenses, wageArrears: z.wageArrears,
      operationsArrears: z.operationsArrears, closing: b.balance,
      income: 0, sponsors: 0, gate: 0, wages: 0, operations: 0, academy: 0, campus: 0,
      prize: finance.prize({...row, clubs: d.table.length}, state), ...net.get(id)};
    for (const m of months) {
      // The first bill of the new year can be paid by the rollover command.
      const year = Math.ceil(m.day / calendar.SEASON_DAYS);
      const terms = year === season ? a : b;
      const league = year === season ? d.tier : state.competitionBasic.seasons
        .find(s => s.season === year)?.divisions.find(l => l.table.some(t => t.id === id))?.tier
        ?? state.journey.divisions.find(l => l.ids.includes(id))?.tier;
      const [, paid, operating, academy] = m.rows[order.get(id)];
      c.wages += paid;
      c.operations += operating;
      c.academy += academy;
      c.income += terms.income;
      c.sponsors += terms.sponsor;
      c.gate += finance.commercialTerms(state, league, d.table.length, m.day).gate;
    }
    for (const event of state.marketBasic.campusEvents || [])
      if (event.club === id && Math.ceil(event.day / calendar.SEASON_DAYS) === season) c.campus += event.cost;
    if (Object.entries(c).some(([k, v]) => !['id','name','xi'].includes(k) && !Number.isSafeInteger(v)) ||
        cashChange(c) !== c.closing - c.opening)
      throw Error(`S${season} · ${id} · sold nereconciliat, diferență ${c.closing - c.opening - cashChange(c)}`);
    return c;
  }));
  return {season, tier, bills: months.length, clubs};
}
