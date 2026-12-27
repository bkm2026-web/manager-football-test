// BAL-03. Pure measurements. A missing denominator never means a zero rate.
import {compareHistory} from './bal-history.mjs';

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
const ratio = (value, base) => base > 0 ? value / base : null;

function median(values) {
  if (!values.length) return null;
  const sorted = values.slice().sort((a, b) => a - b);
  return (sorted[Math.floor((values.length - 1) / 2)] + sorted[Math.floor(values.length / 2)]) / 2;
}

export function finances(accounts) {
  const net = a => a.balance - a.wageArrears - a.operationsArrears;
  const months = accounts.map(a => ratio(Math.max(0, net(a)), a.expenses)).filter(v => v !== null);
  return {
    clubs: accounts.length,
    meanBalance: ratio(sum(accounts, 'balance'), accounts.length),
    meanPayroll: ratio(sum(accounts, 'payroll'), accounts.length),
    meanExpenses: ratio(sum(accounts, 'expenses'), accounts.length),
    medianMonths: median(months),
    below3: months.filter(v => v < 3).length,
    from3to12: months.filter(v => v >= 3 && v <= 12).length,
    above12: months.filter(v => v > 12).length,
    unknownMonths: accounts.length - months.length,
    negativeCash: accounts.filter(a => a.balance < 0).length,
    negativeAfterArrears: accounts.filter(a => net(a) < 0).length,
    withArrears: accounts.filter(a => a.wageArrears > 0 || a.operationsArrears > 0).length,
    wageArrears: sum(accounts, 'wageArrears'),
    operationsArrears: sum(accounts, 'operationsArrears')
  };
}

// A team's strength is frozen at the start of the season, before results are known.
export function favourites(matches, strengths) {
  let wins = 0, upsets = 0, draws = 0, level = 0;
  for (const {home, away, h, a} of matches) {
    const gap = strengths.get(home) - strengths.get(away);
    if (!Number.isFinite(gap)) throw Error('Lipsește valoarea unui lot');
    if (!gap) level++;
    else if (h === a) draws++;
    else if ((h - a) * gap > 0) wins++;
    else upsets++;
  }
  const games = wins + upsets + draws;
  return {games, level, wins, draws, upsets, winRate: ratio(wins, games), upsetRate: ratio(upsets, games)};
}

export function seasonDivision({tier, table}, activeTier, previous, following) {
  if (table.length < 2 || new Set(table.map(t => t.id)).size !== table.length ||
      table.some(t => !t.id || t.p !== t.w + t.l + t.d ||
        ['p','w','l','d','gf','ga','pts'].some(k => !Number.isSafeInteger(t[k]) || t[k] < 0)))
    throw Error('Date invalide pentru liga ' + tier);
  const games = sum(table, 'p') / 2, draws = sum(table, 'd') / 2, goals = sum(table, 'gf');
  if (!Number.isInteger(games) || !games || !Number.isInteger(draws) ||
      goals !== sum(table, 'ga') || sum(table, 'w') !== games - draws || sum(table, 'l') !== games - draws ||
      table.some(t => !following.has(t.id) || (previous && !previous.has(t.id)))) {
    throw Error('Clasament incomplet pentru liga ' + tier);
  }
  const newcomers = table.filter(t => previous?.get(t.id) > tier);
  const dropped = table.filter(t => previous?.get(t.id) < tier);
  return {
    tier, active: tier === activeTier, games, goals, draws,
    champion: table[0].id, championName: table[0].name, lead: table[0].pts - table[1].pts,
    promoted: table.filter(t => following.get(t.id) < tier).length,
    relegated: table.filter(t => following.get(t.id) > tier).length,
    dropped: dropped.length, bouncedBack: dropped.filter(t => following.get(t.id) < tier).length,
    newcomers: newcomers.length,
    survived: newcomers.filter(t => following.get(t.id) <= tier).length
  };
}

function rates(rows) {
  const games = sum(rows, 'games'), goals = sum(rows, 'goals'), draws = sum(rows, 'draws');
  return {seasons: rows.length, games, goals, draws, goalsPerGame: ratio(goals, games), drawRate: ratio(draws, games)};
}

// Call with all years in chronological order. Changing the user's division must
// never change which champion is counted or join two non-consecutive seasons.
export function divisionReport(seasons, tier, country) {
  const rows = seasons.map(s => s.divisions.find(d => d.tier === tier));
  if (rows.some(d => !d)) throw Error('Lipsește liga ' + tier);
  let maxStreak = 0, run = 0, last;
  for (const d of rows) {
    run = last === d.champion ? run + 1 : 1;
    maxStreak = Math.max(maxStreak, run);
    last = d.champion;
  }
  const dropped = sum(rows, 'dropped'), bouncedBack = sum(rows, 'bouncedBack');
  const newcomers = sum(rows, 'newcomers'), survived = sum(rows, 'survived');
  return {
    tier, ...rates(rows), historical: compareHistory(country, tier, rows),
    distinctChampions: new Set(rows.map(d => d.champion)).size, maxStreak,
    active: rates(rows.filter(d => d.active)), background: rates(rows.filter(d => !d.active)),
    promoted: sum(rows, 'promoted'), relegated: sum(rows, 'relegated'),
    dropped, bouncedBack, immediateReturnRate: ratio(bouncedBack, dropped),
    newcomers, survived, survivalRate: ratio(survived, newcomers)
  };
}

export function report({country, seed, mode, rows, error}, seasons) {
  const issues = error ? [error] : [];
  if (rows.length !== seasons || rows.some((r, i) => r.season !== i + 1)) issues.push('Parcurs incomplet');
  const checkpoints = [];
  for (const count of new Set([10, 25, 50, 100, seasons])) {
    if (count > rows.length) continue;
    const sample = rows.slice(0, count);
    const start = sample[0].economy, end = sample.at(-1).economy;
    const divisions = sample[0].divisions.map(d => divisionReport(sample, d.tier, country));
    const matches = sample.map(r => r.favourites);
    const games = sum(matches, 'games');
    checkpoints.push({
      seasons: count, divisions,
      aiCashGrowth: ratio(end.meanBalance, start.meanBalance),
      aiExpenseGrowth: ratio(end.meanExpenses, start.meanExpenses),
      aiPayrollGrowth: ratio(end.meanPayroll, start.meanPayroll),
      medianMonths: end.medianMonths,
      seasonsWithArrears: sample.filter(r => r.economy.withArrears > 0).length,
      favourites: {games, winRate: ratio(sum(matches, 'wins'), games), upsetRate: ratio(sum(matches, 'upsets'), games)},
      userPointsPerGame: ratio(sum(sample, 'userPoints'), sum(sample, 'userGames')),
      academyPromotions: sum(sample, 'academyPromotions'),
      transferVolume: sum(sample, 'transferVolume')
    });
  }
  return {country, seed, mode, completed: rows.length, issues, checkpoints};
}
