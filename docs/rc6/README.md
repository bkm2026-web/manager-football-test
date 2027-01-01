# RC6 validation

Base: RC5 Preparation, runtime RC4. Presentation-only changes in mf-i18n.js; engine and Drive configuration unchanged. See static.log, localization.tap, offline.tap and static-i18n.json. Live key moment now uses the reversible text-node translation tracker. Unit tests cover known strings, unknown reasons and preserved names; selector presence is tested statically, not in a browser. Replay language switching and all dynamic messages still need manual verification. Geographic backlog and planner retained in docs/rc5. Production NO-GO pending outstanding acceptance gates.
