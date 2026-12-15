# WLIVE-13A/B — default synchronized world for new Test careers

Base 089b4659347981f268236c6f9bb8e50af905ea25. FLOW-02C CI run 49609366148: both full current-career/PWA and practical browser jobs succeeded.

## 13A opening-world audit
- Actual repository modules, isolated JS: 79 countries, 174 divisions, 4,836 scheduled league rounds, 39,350 scheduled fixtures, 79 national cups on day one. No fabricated results; read-only view leaves the packed save unchanged.
- Nine ordinary new careers (ROU, ENG, ALG, BRA, USA, JPN, AUS, GIB, AND), first sporting action, finance/calendar agreement, exact save round-trip. Old policy saves remain byte-identical.
- Two focused tests committed in 089b465. Their exact full CI run 49611811028 had not completed at the time of this change.

## 13B change
- Actual founder form now passes nationalBlockVersion:5 alongside inauguralWorldVersion:1, globalCapitalVersion:1 and globalEconomyVersion:1. Applies only to new clubs founded through the current Test UI. No automatic migration or alteration of any existing local/imported/cloud save; no engine or schema change.
- New careers use the existing mf-r25.10.48-followon1 format. User-facing Continue and season boundary behavior from FLOW-02B unchanged.
- Existing browser flow test now creates a real third-slot club via the founder form in both mobile landscape and desktop contexts, verifies all five calendar policy markers, day one and exact preservation of the first two slots.
- Updated PWA release suffix worldlive13b; same 85-asset inventory. Verified previous SHA-256 signature and all four changed asset hashes before recalculation, JS parse for changed UI and worker, identical index/start, JSON manifest. Browser regression added but not executed locally; official CI regeneration and actual device acceptance pending.

## Limits / next
Full CI on this commit, GitHub Pages deployment and physical installed Android/desktop acceptance are unverified. Older saves intentionally keep their chronology. Primary continental rounds still use late-season windows; AI domestic fatigue isolation and managed-elimination fast settlement remain known limitations. Initial annual Super Cup and Intercontinental windows reserved, not falsely played; Club World every fourth season. No production modification. Next: review CI and device experience, then design safe season-boundary upgrade for existing careers without rewriting historical draws or results.
