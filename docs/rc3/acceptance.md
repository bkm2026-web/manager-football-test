# RC3 acceptance report

Base: supplied MF-3.0-Global-RC2.zip (no Git history). Runtime: Node 22.16.0.

PASS: 207 static checks; four service-worker VM tests using synthetic CacheStorage and fetch, actual release assets and SHA-256 verification. The worker now stages verified files one at a time; expected reduction in simultaneous buffering is not a measured memory or speed gain.

NOT RUN: browser integration, actual phone install, historical save migrations, live Drive, full engine suite. The engine, save implementation and Drive config are unchanged.

Before release, run npm ci and npm test on a full repository checkout (Node 24); additionally run npm run test:offline. On an Android test device, export a synthetic career, install RC2, play/save, deploy RC3 to a test origin, activate update, verify progress and offline restart. Test a failed download and reconnect/retry. Verify Drive separately. Do not clear browser data to recover an update.
