# G07 — isolated FA1 staging acceptance
Date: 2026-12-12. Candidate: `c22e0d93cb6df6c762ab8002096311b057814d18`. Original Test/HF6: `3786990485dad095a5a1e379dee6ce1657613abf`.
FA1 acceptance run: https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672 — pending at this checkpoint, no FA1 verdict.
Branch qa-final-staging-fa1 is QA-only, from exact FA1. Neither Test nor main nor QA candidate branch moves. No deployment.
 
## Scope
- Build HF6 and FA1 into new external directories with existing staging builder. Compare exact allowlist (82 files, 78 worker inventory entries), original source bytes, SHA-256, versioned startup links, manifest and worker logic. No docs/tests/fixtures/CNAME/.git in runtime stage.
- Serve both through a disposable HTTP loopback server under a project-like path prefix. Verify all allowlisted files, versioned worker assets, root entry and rejected QA paths; restore original server bytes to rehearse switching content. This is a local QA server, not actual hosting, HTTPS or browser-cache rollback.
- Separate direct native HF6 -> FA1 update on Chromium with disposable profile, original assertions, exact releases. The earlier G04 job checks .35 -> FA1. Both required before any proposed rollout.
- Evidence: runner artifacts (staging directories plus report and native JSON/log), separate from runtime folder. No production origin or GitHub Pages settings changes.
 
## OPEN and owner action
Real HTTPS origin, actual deployed bytes, Android installed PWA A01-A12, enlarged text, tactile acceptance, full .33/.34/.35 chain and rollback under owner-approved procedure remain unverified. Archive .34 exact still missing. Do not copy QA report files to hosting, do not erase site data, do not deploy without explicit approval.
A server-content switch is not proof of client rollback. Prefer a new verified release reverting a proven patch, regenerate inventory, test update/rollback on a disposable profile and portable backup before any authorized deployment.
Test DEPLOYED, Advanced OPEN, Production HOLD.
