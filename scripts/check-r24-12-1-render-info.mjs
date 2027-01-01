import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

// Targeted semantic checks of the exact current UI projections, without a DOM.
// These checks cannot certify layout, hit targets, focus or native dialog behavior.
const project = path.resolve(process.argv[2] || '.');
const reportFile = path.resolve(process.argv[3] || './render-info-status.json');
const require = createRequire(path.join(project, 'package.json'));
const C = require('./js/r23-career.js');
const M = require('./js/r23-match.js');
const B = require('./js/r24-calendar.js');
const F = require('./js/r24-finance.js');
const L = require('./js/r24-local-session.js');
const sourceFile = path.join(project, 'js/r23-manager-ui.js');
const source = fs.readFileSync(sourceFile, 'utf8');
function functionSource(name) {
  const start = source.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name + ' exists');
  const tail = source.slice(start), end = tail.slice(1).search(/\n(?:function|const|let) /);
  return end < 0 ? tail : tail.slice(0, end + 1);
}
function constantSource(name) {
  const line = source.split('\n').find(x => x.startsWith('const ' + name + '='));
  assert.ok(line, name + ' exists');
  return line;
}
let writes = 0;
const memory = {
  getItem: () => null,
  setItem: () => { writes++; assert.fail('Read-only rendering wrote local storage'); },
  removeItem: () => { writes++; assert.fail('Read-only rendering removed local storage'); }
};
const store = L.forSlot(memory, 1);
function ui(language) {
  const sandbox = vm.createContext({ C, M, store, root: { MFWCalendar: B, MFWFinance: F, MFI18n: { getLanguage: () => language } }, nativeHistory: [], tab: 'home' });
  const constants = ['lang', 'tr', 'esc', 'role', 'button', 'notice', 'euro', 'cupActive', 'cupName', 'navIcons', 'playerRoles'];
  const functions = ['sportingDate', 'contextLink', 'briefingContext', 'briefingLink', 'navIcon', 'crest', 'slotContext', 'dashLink', 'dashHead', 'dashForm', 'homeMatchContext', 'dashboard', 'careerHeader', 'financePanel'];
  vm.runInContext(constants.map(constantSource).join('\n') + '\n' + functions.map(functionSource).join('\n') + '\n globalThis.ui = { homeMatchContext, dashboard, careerHeader, financePanel, euro, sportingDate };', sandbox);
  return sandbox.ui;
}
const make = () => C.create({ country: 'ROU', seed: 2026, manager: 'QA', name: 'FC Audit QA', color: '#15803d', clubBasic: true, managementVersion: 1, rosterVersion: 1, termsVersion: 1, registrationVersion: 1, balanceVersion: 1, basicEdition: 1 });
const report = { status: 'RUNNING', kind: 'source-extracted rendering semantics; no DOM/browser', node: process.version, source: sourceFile, sourceSha256: createHash('sha256').update(source).digest('hex'), checks: [], limits: ['No browser execution, geometry, focus, touch targets, theme contrast or native-dialog certification.', 'Three real league fixtures only; no season or economy calibration rerun.', 'Arrears rendering scenario is an explicitly synthetic finance view, not a validated career fixture.'] };
function check(name, run) {
  try { const evidence = run(); report.checks.push({ name, status: 'PASS', evidence }); }
  catch (error) { report.checks.push({ name, status: 'FAIL', error: error.stack || String(error) }); }
}
const clean = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/gu, ' ').trim();
function checkHeader(view, state, expectedLabel) {
  const html = view.careerHeader(state);
  const primary = html.match(/<button\b[^>]*class="[^"]*r24120-continue[^\"]*"[^>]*>[\s\S]*?<\/button>/)?.[0];
  assert.ok(primary, 'Contextual header action exists');
  assert.match(primary, /data-r23-act="tab"/);
  assert.match(primary, /data-r23-tab="match"/);
  assert.ok(clean(primary).includes(expectedLabel), 'Header action describes current phase');
}
function checkBoard(view, state, expectedOpponent, expectedScore, expectedSide) {
  const html = view.dashboard(state);
  const teams = html.match(/<div class="r2482-match-teams">([\s\S]*?)<\/div><div class="r24130-match-form">/)?.[1];
  assert.ok(teams, 'Home match board exists');
  assert.ok(teams.includes(C.user(state).name), 'Home board includes own club');
  assert.ok(teams.includes(expectedOpponent.name), 'Home board includes the applicable opponent');
  assert.ok(teams.indexOf(C.user(state).name) < teams.indexOf(expectedOpponent.name), 'Own club remains first');
  const score = teams.match(/<b data-r24121-match-score="([^"]*)">([^<]*)<\/b>/);
  assert.ok(score, 'Home board has score marker');
  assert.equal(score[1], expectedSide);
  assert.equal(score[2], expectedScore);
}
function guarded(state, run) {
  const before = C.pack(state), result = run();
  assert.equal(C.pack(state), before, 'Rendering preserves every saved byte');
  return result;
}

const initial = make();
const ro = ui('ro'), en = ui('en');
check('Ready Home and header show the current fixture and navigation-only action (RO/EN)', () => guarded(initial, () => {
  const f = C.fixture(initial), expectedSide = f.home === C.USER ? 'home' : 'away';
  const opp = initial.teams.find(t => t.id === (expectedSide === 'home' ? f.away : f.home));
  for (const [view, label] of [[ro, 'Pregătește meciul'], [en, 'Prepare match']]) {
    const ctx = view.homeMatchContext(initial);
    assert.equal(ctx.phase, 'ready'); assert.equal(ctx.opponent.id, opp.id); assert.equal(ctx.ownSide, expectedSide); assert.equal(ctx.score, null);
    checkBoard(view, initial, opp, 'VS', ''); checkHeader(view, initial, label);
  }
  return { phase: initial.phase, opponent: opp.name, noScoreBeforeKickoff: true };
}));

const live = C.command(initial, { type: 'kickoff' });
check('Live Home and header use the active match score and resume action (RO/EN)', () => guarded(live, () => {
  const side = C.userSide(live), opp = live.match[side === 'home' ? 'away' : 'home'], score = M.score(live.match);
  for (const [view, label] of [[ro, 'Reia meciul'], [en, 'Resume match']]) {
    const ctx = view.homeMatchContext(live);
    assert.equal(ctx.live, true); assert.equal(ctx.match, live.match); assert.equal(ctx.opponent.id, opp.id); assert.equal(ctx.fixture, null);
    checkBoard(view, live, opp, `${score[side === 'home' ? 0 : 1]}–${score[side === 'home' ? 1 : 0]}`, side); checkHeader(view, live, label);
  }
  return { phase: live.phase, minute: M.minute(live.match), ownSide: side, score };
}));

let state = initial;
const played = [];
for (let i = 0; i < 3; i++) {
  state = C.command(state, { type: 'start' });
  state = C.command(state, { type: 'finish', plan: state.match[C.userSide(state)].plan });
  played.push(state);
  if (i < 2) state = C.command(state, { type: 'next' });
}
for (const side of ['home', 'away']) {
  const playedState = played.find(s => C.userSide(s) === side);
  check(`Played ${side} fixture retains the played opponent and own-club-first score, not the next fixture (RO/EN)`, () => guarded(playedState, () => {
    assert.ok(playedState, 'Real fixture exists for side');
    const match = playedState.match, score = M.score(match), opponent = match[side === 'home' ? 'away' : 'home'];
    const next = C.fixture(playedState), nextOpponent = next && (next.home === C.USER ? next.away : next.home);
    assert.ok(nextOpponent && nextOpponent !== opponent.id, 'Fixture points at a different next opponent: exercises the regression');
    for (const [view, label, title] of [[ro, 'Vezi rezultatul', 'Ultimul meci'], [en, 'View result', 'Last match']]) {
      const ctx = view.homeMatchContext(playedState);
      assert.equal(ctx.phase, 'report'); assert.equal(ctx.fixture, null); assert.equal(ctx.opponent.id, opponent.id); assert.equal(ctx.title, title);
      assert.deepEqual(ctx.score, score);
      checkBoard(view, playedState, opponent, `${score[side === 'home' ? 0 : 1]}–${score[side === 'home' ? 1 : 0]}`, side); checkHeader(view, playedState, label);
    }
    return { round: playedState.round, ownSide: side, playedOpponent: opponent.name, nextOpponent, canonicalScore: score, displayedScore: `${score[side === 'home' ? 0 : 1]}–${score[side === 'home' ? 1 : 0]}` };
  }));
}

const nextReady = C.command(played.at(-1), { type: 'next' });
check('Advancing after the report removes the old score and restores next-fixture preparation', () => guarded(nextReady, () => {
  const ctx = en.homeMatchContext(nextReady);
  assert.equal(ctx.phase, 'ready'); assert.equal(ctx.score, null); assert.equal(ctx.match, null);
  checkBoard(en, nextReady, ctx.opponent, 'VS', ''); checkHeader(en, nextReady, 'Prepare match');
  return { phase: nextReady.phase, opponent: ctx.opponent.name, clearedPriorScore: true };
}));

function checkFinance(view, finance, shortfall, labels) {
  const before = JSON.stringify(finance), html = view.financePanel(finance);
  const due = html.match(/<section class="r24121-due"[\s\S]*?<\/section>/)?.[0];
  assert.ok(due, 'Due summary is directly in finance output');
  assert.ok(due.includes(view.sportingDate(finance.nextDueDay)), 'Due uses current absolute sporting date');
  assert.ok(due.includes('+' + view.euro(finance.periodIncome)), 'Periodic income is visible');
  assert.ok(due.includes('−' + view.euro(finance.reserve)), 'Due amount includes arrears');
  const cash = html.match(/data-r24-cash>([^<]*)<\/div>/)?.[1];
  assert.equal(cash, view.euro(finance.balance), 'Full cash remains available');
  const breakdown = html.match(/<dl class="r24121-money-breakdown">([\s\S]*?)<\/dl>/)?.[1];
  const amounts = [...breakdown.matchAll(/<dd>(?:<b>)?([^<]*)(?:<\/b>)?<\/dd>/g)].map(m => m[1]);
  assert.deepEqual(amounts, [F.OPERATIONS, finance.periodExpense - F.OPERATIONS, finance.operationsArrears || 0, finance.wageArrears || 0, finance.reserve].map(view.euro), 'Expense components reconcile to actual finance view reserve');
  const risk = due.match(/data-r24113-financial-risk>([^<]*)<\/p>/)?.[1];
  assert.ok(risk.includes(shortfall ? view.euro(shortfall) : labels.covered), 'Funding status matches cash + periodic income');
  assert.ok(clean(html).includes(labels.optional), 'Reserve is explicitly optional');
  assert.equal(JSON.stringify(finance), before, 'Finance rendering preserves view data');
}
const labels = [{ view: ro, covered: 'Acoperită', optional: 'Rezerva recomandată este opțională' }, { view: en, covered: 'Covered', optional: 'The recommended reserve is optional' }];
check('Funded finance summary reconciles cash, periodic income, obligations and optional reserve (RO/EN)', () => guarded(initial, () => {
  const f = C.finance(initial);
  for (const l of labels) checkFinance(l.view, f, 0, l);
  return { cash: f.balance, income: f.periodIncome, operations: F.OPERATIONS, wages: f.periodExpense - F.OPERATIONS, totalDue: f.reserve, dueDay: f.nextDueDay };
}));
const lowCash = make(); lowCash.finance.openingCash = lowCash.finance.balance = 0; C.validate(lowCash);
check('Validated low-cash fixture shows a real shortfall without subtracting an optional reserve (RO/EN)', () => guarded(lowCash, () => {
  const f = C.finance(lowCash), shortfall = f.reserve - f.balance - f.periodIncome;
  assert.ok(shortfall > 0);
  for (const l of labels) checkFinance(l.view, f, shortfall, l);
  return { fixture: 'Valid C.create career with opening cash set to zero before any transaction; C.validate passed', cash: f.balance, income: f.periodIncome, totalDue: f.reserve, shortfall };
}));
check('Synthetic arrears view renders both debts once and reconciles the due total (RO/EN)', () => {
  const base = C.finance(initial), f = { ...base, balance: 600, available: 600, operationsArrears: 400, wageArrears: 1239 };
  f.reserve = f.periodExpense + f.operationsArrears + f.wageArrears;
  const shortfall = f.reserve - f.balance - f.periodIncome;
  for (const l of labels) checkFinance(l.view, f, shortfall, l);
  return { fixture: 'Renderer-only synthetic finance view; no claim of validated saved career', operationsArrears: f.operationsArrears, wageArrears: f.wageArrears, totalDue: f.reserve, shortfall };
});

report.localStorageWrites = writes;
report.realLeagueFixturesPlayed = played.length;
report.status = report.checks.every(c => c.status === 'PASS') && writes === 0 ? 'PASS' : 'FAIL';
report.passed = report.checks.filter(c => c.status === 'PASS').length;
report.failed = report.checks.filter(c => c.status === 'FAIL').length;
fs.writeFileSync(reportFile, JSON.stringify(report, null, 2) + '\n');
process.stdout.write(JSON.stringify(report, null, 2) + '\n');
process.exitCode = report.status === 'PASS' ? 0 : 1;
