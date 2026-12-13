# FR02C — Guarded manual cloud reconciliation
Base 20ff19721c74254136799ee3924f1c8910f1419c. Branch Test only. FR02A run 49129354621 and FR02B run 49129807830 completed successfully. Real Google account and physical Android transfer remain unverified.

- Compare complete portable career bytes, including compact versus standard representation. Show local and Drive club, season, day, revision. Equal revision with different bytes is a conflict, not equality.
- Founding seed, country, manager and club name are an eligibility hint, not proof of ancestry; different identities require a free slot. Higher revision is a hint, not authority. No automatic merge or overwrite.
- One-use compare plan bound to exact bytes, slot, bridge, remote file digest and authenticated generation. On explicit choice, re-read both sides and upload/read-back verify the outgoing local career before replacing it. Recheck local bytes immediately before transactional CAS. IndexedDB previous confirmed copy also retained. Legacy mode cannot replace occupied slots.
- Remote writes remain immutable creates. No deletes or automatic polling. A failed operation may leave an extra safe remote backup, never intentionally delete or replace remote data.
- Connector checks passed: backup failure, concurrent local edit, confirmed backup before replacement, one-use plans, equality, invalidation on reconnect. JS parse and PWA digest inventory verified. Added actual codec and transactional vault tests; full native CI pending.
- Decisions: manual synchronization only; 4 MiB multipart limit unchanged; no persistent lineage ID or automatic latest-version selection. Live OAuth/transfer on intended HTTPS origin and Android PWA are mandatory before release.
- Next: real browser end-to-end transfer/reconciliation tests, portable limit audit and FR03 PWA/Android release readiness. Production HOLD.
