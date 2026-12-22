# STATUS — Manager Fotbal / MF – Football World (branch Test)

## FREE-04.22 · 22.12.2026

Tribune 2D proporționale cu ocuparea, estimare înainte de meci și prezență la final. Cererea crește la derby (+20%), rivalitate (+10% în lipsa derby-ului), finală (+30%) și în ultimele trei etape dacă titlul, promovarea sau menținerea sunt în joc (+15%). Plafon cumulat 40%. Pentru toate carierele, inclusiv cele existente, meciurile viitoare contabilizate acasă pot aduce venituri suplimentare din bilete, servicii și bonus de prezență. Evenimentele vechi rămân neschimbate. La gazdele AI cifrele sunt estimări fără venit suplimentar. Test dedicat în tests/free-04-22.cjs.

## FREE-04.21 · 22.12.2026

Meciuri directe în pregătire și în Mandat. Rival local opțional pentru clubul fondat, grupuri locale selectate în România și Anglia pentru AI. Rivalitate sportivă la minimum trei meciuri, cel puțin două treimi strânse și diferență de cel mult o victorie în ultimele șase întâlniri disponibile. Fără efect asupra simulării. Se păstrează scorurile ligii active de la următoarea trecere de sezon, inclusiv în cariere existente. Istoricul vechi folosește doar scorurile disponibile. Test dedicat în tests/free-04-21.cjs.

## FREE-04.20 · 22.12.2026

Doar carierele noi create din interfață primesc worldEvolution.clubAppealVersion 1. Prestigiul (60%) și suporterii (40%, plafon 50.000) adaugă maximum 0,5 la scorul ofertelor AI eligibile și maximum 3% la sponsorizările periodice naționale și ale cluburilor străine cu registru financiar. Fișa ofertei și Club și finanțe arată bonusul. Carierele existente păstrează regulile anterioare. Test dedicat în tests/free-04-20.cjs.

## FREE-04.19 · 22.12.2026

Ofertele și pagina Club și finanțe afișează stadionul, locurile, suporterii și prestigiul. Capacitatea depinde de identitatea inițială. Clasările din ultimele trei sezoane încheiate influențează prestigiul și suporterii. Date informative, fără modificarea salvărilor, economiei sau simulării. Test local dedicat în tests/free-04-19.cjs. Suita integrală rămâne pentru CI conform acordului proprietarului.


Document de stare. Actualizat la STAB-01, 2026-12-21, după rularea efectivă a testelor.

## Stare de livrare
- Branch Test: FREE-04.22 + STAB-02 (release `r25.10.36-free04.22`). `npm test` verde: static 4/4, părți motor, `test:basic`, `test:free`; verificările de browser din aeii-development aliniate (STAB-02).
- Producție (Prod): HOLD. Nu se publică și nu se face merge fără aprobarea proprietarului.
- Regula de 3 (Basic / Medium / Advanced): normativ obligatoriu; etapele A–C implementate în Test, auditul D rămâne deschis.

## Gate-uri deschise (din handover-uri)
- Validare integrată și verificare fizică pe dispozitive pentru mai multe UCX / UAT / CX.
- Calibrare externă pentru rata egalurilor, favoriți și avantajul de teren (vezi R25.10.16).
- Audit de campionate persistente și acceptare pe staging, înainte de orice publicare.

## Verificări
- Comanda principală: `npm test` (check static + teste de bază).
- Workflow-uri CI declanșate pe branch-ul Test: aeii-development, gscm-*, rule3-validation, worldlive-long-career.
- mf-checks.yml rulează `npm test` la push și pull request pe `Test` (STAB-01; înainte rula doar la pull request).

## Fișiere de intrare (păstrate intenționat)
- `index.html` — intrarea principală.
- `start.html` — alias identic pentru offline (inventar PWA în sw.js).
- `start2917p1.html` — redirect pentru linkuri vechi; referit în sw.js și în testele de upgrade offline.
- `index1.0.html` — prototipul original, arhivă cu chei localStorage separate.

## Sursa motorului (engine.js) — împărțită în părți
- `js/engine.js` este generat din `src/engine/parts/part-01.js … part-19.js` (ordinea din `MANIFEST.json`), prin concatenare exactă.
- Fluxul de lucru: editezi o parte → `npm run engine:parts` (rescrie `js/engine.js`) → `npm test`. `npm test` rulează și `engine:parts:check`, care eșuează dacă părțile și `engine.js` diverg.
- `src/engine/parts/INDEX.md` listează secțiunile și funcțiile fiecărei părți. Regenerare: `node scripts/engine-parts.mjs --index`.
- Părțile sunt felii ale unui script clasic cu scope comun (nu module ES); `engine.js` livrat la runtime rămâne identic octet cu octet (SHA-256 53cd9d63…), deci `sw.js`, scripturile de audit și testele care citesc `js/engine.js` nu sunt afectate.
- Blocul codec MF177 este în continuare generat din `src/engine/save-codec.js`; `engine-parts` îl re-aplică la build, deci există o singură sursă pentru el.
- Pas următor posibil: extragerea treptată de module reale (economie, meci, calendar) — separat, cu teste de regresie pe fiecare.
