# Evaluare · build 2.9.2-beta

Data: 4 decembrie 2026. Bază: arhiva `manager-football-main` (fără istoric git). Evaluare externă, cu teste rulate pe Linux, Chromium headless și Node.js 22. Nu înlocuiește testele din `docs/development.md` și nu verifică telefoane reale, Google Drive real sau instalarea PWA.

Media: **7,6 / 10** (evaluarea anterioară: 7,3).

## Rezultate măsurate

| Verificare | Rezultat | Stare |
| --- | --- | --- |
| `scripts/check-project.mjs` | 117/117 | PASS |
| `tests/engine.test.mjs`, `tests/catalog.test.mjs` | 16/16 | PASS |
| `check-engine.mjs --countries all --seasons 1 --seed 2917` | 79/79 asociații, 0 avertizări, 747 s | PASS |
| 59 de pagini la 390 px și 1.366 px | 0 erori, 0 pagini goale, 0 depășiri orizontale; maximum 2.416 px | PASS |
| 700 de click-uri aleatorii | 6 erori, aceeași cauză (vezi mai jos) | FAIL |
| Salvare și reîncărcare | 1,46 MB în IndexedDB; aceeași etapă și același buget după reîncărcare | PASS |
| Serializarea stării pe firul principal | 481 ms pe desktop (anterior 393 ms) | de urmărit |
| Testele de compatibilitate a salvărilor | necesită istoric git | NOT RUN |
| Telefon real, Google Drive real, PWA instalată | — | NOT RUN |

## Eroarea găsită

`js/ui.js`, rândul 121: acțiunea `play` cheamă `onPlay()` și când nu există o carieră deschisă. `js/engine.js`, rândul 2017, citește atunci `S.live` din `state` nul: `Cannot read properties of null (reading 'live')`. Pachetul propune o ieșire din funcție când `state` lipsește. Citirea directă a `S.live` există și în 2.9.3 beta (`7abf643`). Reproducerea pe build-ul curent, patch-ul și testul de regresie intră în PLAY-04. [Roadmap Google Play](play-store.md)

## Note pe zone

| Zonă | Anterior | Acum | Motiv |
| --- | --- | --- | --- |
| Inginerie și proces | 9 | 9 | CI, issue-uri, raportare din joc în GitHub |
| Stabilitate | 8,5 | 8,5 | 79/79 asociații și 59 de pagini fără erori; eroarea `onPlay` este minoră |
| PWA și actualizări | 8 | 8 | Nereverificate în această evaluare |
| Salvări | 7 | 7 | Corecte; serializarea a crescut la 481 ms |
| Interfață | 7,5 | 7,5 | Fără depășiri; pagina de analiză a meciului are 2.416 px |
| Lume și catalog | 6,5 | 8 | 2.362/2.362 cluburi cu nume GeoNames afișate; competiții internaționale |
| Economie | 6,5 | 7,5 | Toate cele 79 de asociații încheie primul sezon fără avertizări; carierele lungi nu sunt verificate |
| Pregătire pentru lansare | 5,5 | 5,5 | Fără pagină de confidențialitate și fără pachet Android |

## Corectură față de evaluarea anterioară

Evaluarea anterioară afirma că 1.604 nume de cluburi sunt provizorii. Catalogul afișat acoperă 2.362/2.362 de cluburi cu nume GeoNames; cele 1.604 sunt identificatori păstrați pentru carierele existente. Rămân 152 de localități de verificat la statutul rural.

## Observații pentru lansare

- Build-ul `2.9.2-beta` vine după `2.9.17`, iar `GAME_VERSION` este `2.9.17`. Numerotarea trebuie să fie crescătoare (PLAY-05).
- Analiticele Cloudflare sunt încărcate din `index.html`; trebuie descrise în politica de confidențialitate și în Data safety (PLAY-01, PLAY-02).
- Google Drive folosește doar `drive.appdata`, scope non-sensitive; ecranul de consimțământ trebuie trecut în producție (PLAY-03).
