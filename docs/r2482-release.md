# R24.8.2 — Compact UI & Seven Worlds Evolution

Candidat nepublicat, implementare funcțională în jocul existent, pe baza exactă R24.8. SHA-256 bază: `41327baf5735e642f6a9e240f1717a2d8e3670a452b561af9085654453d83df1` (CRC verificat). Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.8.2`. Această etapă vizuală a fost prioritizată înaintea etapei economice R24.8.1; nu implică rezolvarea acesteia.

## Interfață

- Toate cele șapte teme originale, în ordinea și cu ID-urile originale: Classic Manager (`classic`), Modern Football (`modern`), Mobile First (`mobile`), Elite Command (`elite`), Minimalist Pro (`minimal`), Retro Football (`retro`), Stadium Experience (`stadium`). Adăugată a opta: Compact Manager (`compact`), fundal grafit și accent verde. Modern Football rămâne implicită.
- Selectorul temei rămâne în primul meniu (nu în carieră), cu aceeași cheie locală `mf.interface.theme.v1`. Limbă și monedă rămân preferințe independente. Nu se introduc plăți.
- Structură comună responsive, opt secțiuni: Acasă, Meci, Lot, Piață, Finanțe, Competiții, Club, Mesaje. Desktop de la 900 px: meniu lateral și grilă de conținut. Mobil: bară inferioară cu Acasă/Meci/Lot/Piață/Finanțe/Mai multe, cu acces la restul secțiunilor.
- Dashboard Acasă: club și context real al carierei, următorul meci sau meci în curs, clasament, rezultate, lot, finanțe, mesaje și obiectiv. Continuarea deschide ecranul meciului; nu avansează automat simularea. Reluarea meciului în curs păstrează minutul. RO/EN.
- Implementarea este inspirată de mockup, nu copiere pixel cu pixel. Folosește datele disponibile în motor și embleme cu inițiale, fără fotografii, bugete, vreme sau funcții fictive adăugate doar pentru a imita imaginea.

## Integritate

Motorul sportiv, economic, calendarul, contractele, eligibilitatea, catalogul, codec-ul, cheile sloturilor, Drive/OAuth și motorul clasic sunt identice la nivel de fișier. Format maxim `mf-r24.7d4`, fără migrare. Preferința vizuală nu rescrie cariera. Vezi `docs/r2482-qa/runtime-parity.json`.

## Verificări executate

| Probă | Rezultat |
|---|---:|
| Static | 419/419 PASS |
| Regresie țintită motor, salvări, offline și localizare | 298/298 PASS |
| Teste teme | 5/5 PASS |
| Chromium izolat | 21/21 verificări distincte |
| Layout responsive | 80/80 (8 teme × 2 limbi × 5 lățimi: 320/390/768/1024/1440 px) |
| Navigare | 32 cicluri complete × 8 secțiuni |
| Erori de pagină | 0 |
| Upgrade VM | 8/8 PASS, 59 resurse în fiecare ediție |

Proba inițială completă Chromium a trecut. După ultima ajustare a etichetelor, limita runnerului a întrerupt rerularea la 50 de configurații reușite; cele 30 rămase au trecut separat. Raportul combinat păstrează ambele rapoarte originale. S-au verificat alegerea temei, datele reale, navigarea, sloturile neschimbate și reluarea 15→30. Browserul a folosit DOM și CSS reale cu resurse injectate și stocare simulată; nu este probă pe telefon fizic sau PWA reală. Upgrade-ul a folosit VM. Suita integrală a arhivei nu a fost rerulată; regresia proporțională este raportată distinct, fără însumări artificiale.

## Aprobare și pas următor

Matricea istorică Basic 1.2 rămâne 19 D / 25 P / 2 N. Conform deciziei proprietarului, singurele condiții obligatorii sunt echilibrarea economică și contractele AI, respectiv decizia privind politica sancțiunilor. Ambele rămân deschise; această versiune schimbă numai prezentarea. `docs/r248-approval-revised.md` prevalează asupra checklisturilor istorice. Nu se reintroduc migrările istorice și celelalte gate-uri eliminate. Nu publica sau modifica repository-ul live fără acord explicit.

## Reproducere

```sh
npm run pwa:generate
npm run check:static
node --test tests/mf-interface.test.mjs
node --test tests/r23*.test.mjs tests/r24*.test.mjs tests/global-offline.test.mjs tests/r19-codec.test.mjs tests/r22-localization.test.mjs
python scripts/check-r2482-browser-isolated.py
node scripts/check-r2482-upgrade.mjs /cale/catre/R24.8 docs/r2482-qa/upgrade.json
```

Capturile reale și rapoartele sunt în `docs/r2482-qa/`.
