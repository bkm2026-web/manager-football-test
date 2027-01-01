const RECEIPT = '<!-- mf-feedback-receipt-v1 -->';
const MARKER = /^<!-- mf-feedback-v1:(\d{17}-[a-f0-9]{1,8}):(bug|balance|tactics|save|ui|suggestion):([a-z0-9][a-z0-9.-]{0,62}) -->$/;
const messages = {
  bug: 'Raportul intră în lista de erori. Versiunea și pașii descriși ajută la reproducere.',
  balance: 'Raportul intră în lista de ajustări de echilibru.',
  tactics: 'Raportul intră în lista de erori de meci și tactică.',
  save: 'Raportul intră în lista de erori de salvare. Dacă jocul oferă reîncercarea salvării în formular, rezultatul verificat apare acolo.',
  ui: 'Raportul intră în lista de erori de interfață.',
  suggestion: 'Sugestia intră în lista de îmbunătățiri.',
};

function readReport(issue) {
  if (typeof issue?.body !== 'string' || typeof issue.title !== 'string' ||
      !issue.title.startsWith('[Manager Fotbal] ')) return null;
  const match = issue.body.split(/\r?\n/, 1)[0].match(MARKER);
  if (!match) return null;
  return { id: match[1], category: match[2], build: match[3] };
}

async function triageFeedback(github, repo, issue) {
  const report = readReport(issue);
  if (!report || !Number.isSafeInteger(issue.number)) return;
  const target = { ...repo, issue_number: issue.number };
  const labels = ['balance', 'suggestion'].includes(report.category) ? ['enhancement'] : ['bug'];
  // Query existing open reports only. A matching author and body are required for an automatic duplicate.
  const { data: recent } = await github.rest.issues.listForRepo({ ...repo, state: 'open', per_page: 100, sort: 'created' });
  const original = issue.user?.id && recent.find(item => !item.pull_request && item.number < issue.number &&
    item.user?.id === issue.user.id && item.title === issue.title && item.body === issue.body);
  if (original) labels.push('duplicate');
  await github.rest.issues.addLabels({ ...target, labels });
  const comments = await github.paginate(github.rest.issues.listComments, { ...target, per_page: 100 });
  if (!comments.some(comment => comment.user?.login === 'github-actions[bot]' && comment.body?.startsWith(RECEIPT))) {
    const message = original
      ? `Același raport este deja deschis în #${original.number}. Actualizările continuă acolo.`
      : messages[report.category];
    await github.rest.issues.createComment({ ...target, body: `${RECEIPT}\nRaport primit. ${message}` });
  }
  if (original) await github.rest.issues.update({ ...target, state: 'closed', state_reason: 'not_planned' });
}

const approvalTypes = {
  'aprobare-corectie': 'Aprobare cerută pentru o corecție',
  'aprobare-implementare': 'Aprobare cerută pentru o implementare',
};

async function notifyApproval(github, repo, payload) {
  const pull = payload.pull_request;
  if (repo.owner !== 'bkm2026-web' || repo.repo !== 'manager-football' ||
      pull?.base?.ref !== 'main' || pull.state !== 'open' || pull.draft ||
      !Number.isSafeInteger(pull.number)) return;
  const labels = payload.action === 'labeled' ? [payload.label?.name] :
    payload.action === 'ready_for_review' ? (pull.labels || []).map(label => label.name) : [];
  const requested = Object.keys(approvalTypes).filter(label => labels.includes(label));
  if (!requested.length) return;
  const target = { ...repo, issue_number: pull.number };
  const comments = await github.paginate(github.rest.issues.listComments, { ...target, per_page: 100 });
  const sent = comments.some(comment => comment.user?.login === 'github-actions[bot]' &&
    comment.body?.startsWith('<!-- mf-approval-request-v1 -->'));
  if (sent) return;
  const subject = requested.length === 2 ? 'Aprobare cerută pentru corecție și implementare' : approvalTypes[requested[0]];
  await github.rest.issues.createComment({
    ...target,
    body: `<!-- mf-approval-request-v1 -->\n@bkm2026-web **${subject}.** Verifică diferențele și rezultatele testelor în acest PR înainte să aprobi.`,
  });
}

module.exports = { readReport, triageFeedback, notifyApproval };
