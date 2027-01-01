# FR02B — Explicit Google Drive career transfer
Base 1d70ac353eed9047604e6c980f6eb4e2d18836ca. Branch Test only.
FR02A browser authentication step passed (run 49129354621); full regression still running when inspected. Real Google account consent remains unverified.

- Explicit immutable backups in appDataFolder, separate from legacy copies. No delete, overwrite or automatic synchronization.
- Read only confirmed career bytes through current vault; never upload localStorage pointers. Compact losslessly where useful. 4 MiB multipart limit; larger careers retain local JSON export. Validate portable format and decoded size.
- Read-back and SHA-256 verification before reporting uploaded. Bounded download, authenticated listing, digest and career validation before restore. Restore only into an empty slot using existing durable transaction and conflict check.
- UI uses same Google dialog, local slot choice and remote backup list. Current account credentials stay in memory.
- Executed deterministic mock transport checks and syntax/inventory checks via connector. Added Node tests using actual career codec and independent slot model; native CI pending. No real Drive account or Android device tested.
- Live acceptance: on intended HTTPS Test origin connect account, upload a disposable career, open another browser/device with same account, list and restore into empty slot, compare revision/history and verify occupied slots remain unchanged. Do not mark live PASS until completed.
- Next: verify CI, live account/transfer test, then design conflict-aware synchronization. Production HOLD.
