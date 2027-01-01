const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readReport, triageFeedback, notifyApproval } = require('../scripts/feedback-intake.cjs');

const repo = { owner: 'example', repo: 'game' };
const report = {
  title: '[Manager Fotbal] Salvare',
  number: 30,
  user: { id: 8 },
  body: '<!-- mf-feedback-v1:20261204121212001-ab12:save:2.9.17-preview1-mf015 -->\n\n    @someone',
};

function githubFixture(recent = []) {
  const calls = [], comments = [];
  const github = {
    rest: {
      issues: {
        listForRepo: async () => ({ data: recent }),
        listComments: async () => ({ data: comments }),
        addLabels: async arg => calls.push(['labels', arg]),
        createComment: async arg => {
          calls.push(['comment', arg]);
          comments.push({ user: { login: 'github-actions[bot]' }, body: arg.body });
        },
        update: async arg => calls.push(['close', arg]),
      },
    },
    paginate: async (method, options) => (await method(options)).data,
  };
  return { github, calls };
}

test('recognizes the marker only on the first line of an app report', () => {
  assert.deepEqual(readReport(report), { id: '20261204121212001-ab12', category: 'save', build: '2.9.17-preview1-mf015' });
  assert.equal(readReport({ ...report, body: 'A report\n' + report.body }), null);
  assert.equal(readReport({ ...report, title: 'Regular issue' }), null);
});

test('labels and acknowledges a report once without copying user text into the reply', async () => {
  const { github, calls } = githubFixture([{ ...report, number: 25, user: { id: 9 } }]);
  await triageFeedback(github, repo, report);
  await triageFeedback(github, repo, report);
  assert.deepEqual(calls.map(([action]) => action), ['labels', 'comment', 'labels']);
  assert.deepEqual(calls[0][1].labels, ['bug']);
  assert.match(calls[1][1].body, /reîncercarea salvării/);
  assert.doesNotMatch(calls[1][1].body, /@someone/);
});

test('closes only exact duplicate resubmissions from the same reporter', async () => {
  const { github, calls } = githubFixture([{ ...report, number: 25 }]);
  await triageFeedback(github, repo, report);
  assert.deepEqual(calls.map(([action]) => action), ['labels', 'comment', 'close']);
  assert.deepEqual(calls[0][1].labels, ['bug', 'duplicate']);
  assert.match(calls[1][1].body, /#25/);
  assert.equal(calls[2][1].issue_number, 30);
});

test('asks the owner once, only for an open approval PR targeting main', async () => {
  const { github, calls } = githubFixture();
  const target = { owner: 'bkm2026-web', repo: 'manager-football' };
  const pull = { number: 12, state: 'open', draft: false, base: { ref: 'main' } };
  const event = { action: 'labeled', label: { name: 'aprobare-corectie' }, pull_request: pull };
  await notifyApproval(github, target, { action: 'opened', issue: report });
  await notifyApproval(github, target, { ...event, label: { name: 'bug' } });
  await notifyApproval(github, target, { ...event, pull_request: { ...pull, draft: true } });
  await notifyApproval(github, target, { ...event, pull_request: { ...pull, base: { ref: 'codex/test-environment' } } });
  assert.deepEqual(calls, []);
  await notifyApproval(github, target, event);
  await notifyApproval(github, target, event);
  assert.deepEqual(calls.map(([action]) => action), ['comment']);
  assert.equal(calls[0][1].issue_number, 12);
  assert.match(calls[0][1].body, /@bkm2026-web.*corecție/);
});

test('notifies for an implementation labeled before leaving draft', async () => {
  const { github, calls } = githubFixture();
  await notifyApproval(github, { owner: 'bkm2026-web', repo: 'manager-football' }, {
    action: 'ready_for_review',
    pull_request: { number: 13, state: 'open', draft: false, base: { ref: 'main' },
      labels: [{ name: 'aprobare-implementare' }] },
  });
  assert.equal(calls.length, 1);
  assert.match(calls[0][1].body, /@bkm2026-web.*implementare/);
});
