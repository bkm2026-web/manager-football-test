# R20-C — sustenabilitate financiară și auditul datoriilor

**Stadiu:** pachet QA, 8 decembrie 2026. Baza este arhiva completă R20-B candidat experimental. Runtime/PWA rămân identice cu R20-B; SHA-256 motor `58cc43007fdde03af6d90921bb9b45fb0e0adef9079ccef50a25c5f863e69dae`. Nu s-a efectuat publicare/merge sau comparație cu main. Node 22.16.0, cariere sintetice Node VM. Se păstrează Original, contractele active, toate formulele, codec, Drive și offline. Prototipul de buget inițial este exclusiv QA, activat explicit în memoria harness-ului, nu în `js/engine.js`.

## Metodă

`scripts/audit-debt-r20c.mjs` adaugă nouă puncte de observare în copia motorului evaluată de harness (nu editează sursa distribuită). Raportul păstrează SHA-ul motorului și SHA-ul copiei instrumentate `7e22e42f1f22157784365a798e8bb84263f4ad21cb7491a2b9d23b0827a0537e`. Se reconciliază fiecare decontare AI: închidere = deschidere + deficit convertit în datorie + credit de stadion nou + dobândă de redresare acumulată − rambursări principal − dobândă de redresare achitată − reducere de datorie. Transferurile între tipuri de datorie sunt reclasificări, nu bani noi. Principalul creditului stadion este inclus în `t.debt`; arieratele sunt rate deja incluse în principal, nu datorii suplimentare. Dobânda ordinară este inclusă în cheltuielile operaționale, nu adăugată din nou în ecuația datoriei. Rezultatul operațional contabilizat este `t.operating` (după impozit și comisioane, cu venituri europene și plăți parachute). Proxy-ul intern domestic − salarii − cheltuieli operaționale nu este flux de numerar liber sau o estimare completă de venit recurent. Utilizatorul are doar datoria finală în reconcilierea cu auditul global; fluxurile detaliate privesc 2.589 de cluburi AI.

Observarea compară stocurile de la începutul și sfârșitul sezonului cu cele de la decontare; nu are pretenția de jurnal contabil complet al tuturor fluxurilor de numerar. `q2Review` trebuie să păstreze principalul, chiar dacă schimbă ratele. `restructureAI007` reduce datoria de redresare peste pragul 3× venit la 2× venit și aplică sancțiune sportivă; este regulă preexistentă și intenționată conform testului din `tests/engine.test.mjs`, nu o nouă iertare de datorie introdusă aici. Două fixture-uri sintetice extreme exercită ramurile de deficit, arierate, conversie, reducere și plată efectivă; nu sunt sezoane reale și nu reprezintă cluburi tipice.

## Rezultate — R20-B, runtime neschimbat

14 sezoane complete (5 + 3 + 3 + 3), 36.246 decontări AI, 559.896 apeluri de simulare AI, 218 meciuri utilizator, zero erori/avertismente ale motorului. Univers: 79 asociații, 174 divizii, 2.590 cluburi. Paritate exactă cu prefixele rapoartelor R20-B pentru toate cele 14 sezoane: rânduri economice, acoperire inclusiv dimensiunea compactă, date utilizator, număr meciuri, detalii sportive/lot/staff și decontări salariale. Nu pretinde hash identic al întregii stări după fiecare etapă. Nu dubla aceste sezoane cu cele din R20-B când numeri cariere distincte.

| Scenariu | Orizont | Îndatorate AI la final | Credit stadion | Alte datorii bancare | Pierdere operațională și datorie | Datorie totală EUR | Stadion EUR |
|---|---:|---:|---:|---:|---:|---:|---:|
| CAN Master 2917 | 5 | 184 | 184 | 0 | 0 | 185.976.036 | 185.976.036 |
| CAN Master 42 | 3 | 193 | 193 | 0 | 0 | 257.515.834 | 257.515.834 |
| CAN Original 42 | 3 | 175 | 175 | 0 | 0 | 212.614.244 | 212.614.244 |
| AND Master Realist 2026 | 3 | 163 | 155 | 8 | 3 | 196.039.080 | 194.827.361 |

Cele patru instantanee finale au orizonturi diferite și nu formează un eșantion de cluburi unice. Din totalul însumat 852.145.194 EUR, 850.933.475 EUR (99,86%) este principal de stadion. Toate ratele de stadion scadente observate în cele 14 sezoane sunt achitate (175.988.073/175.988.073 EUR). Patru replanificări de rată la tranzițiile între sezoane, fără reducere de principal. Zero arierate finale și zero reduceri de datorie/credite de redresare în aceste cariere; nu extrapola la stări de criză neobservate. Cele două fixture-uri extreme exercită și reconciliază acele ramuri. Nu recomand plafonarea generală a împrumuturilor de stadion.

În CAN Master 2917, datoria totală atinge 212.344.573 EUR în S3 și scade la 185.976.036 EUR în S5, deși numărul cluburilor cu datorii crește 160 → 184. La S5, 119 cluburi AI au rezultat operațional negativ, însă niciunul nu are datorie în acest eșantion. Pierderea și îndatorarea nu sunt sinonime.

În AND Master 2026, 7/7/2 cluburi acumulează deficit în S1/S2/S3; fluxurile sunt 620.431/572.355/18.933 EUR, cumulat 1.211.719 EUR. Șase cluburi cu deficit în minimum două sezoane: FC Sispony, FC Nagol, FC Anyós, FC Aixovall, FC Xixerella, FC El Tarter; primele două au datorie și pierdere operațională trei sezoane consecutive. Aceste cluburi sunt entități fictive din joc. Recomand investigarea costurilor recurente, nu anularea datoriei.

## Defect confirmat — bugete inițiale zero

`clubStart` pentru diviziile 1–2 din afara României rotunjește rezultatul unei formule scalate la multipli de 100.000 EUR. Un cuantum pozitiv sub 50.000 EUR devine zero. În `createCareerBase177`, cluburile locale AI primesc acest buget, iar utilizatorul la takeover poate primi aceeași valoare. Scanarea catalogului (toate țările setate pe rând ca țară activă) a verificat 2.590 intrări/79 asociații/174 divizii, fără a crea 79 cariere. 74 de intrări au zero: WAL1 12, WAL2 1, GIB1 10, AND1 10, AND2 3, SMR1 16, SOL1 12, PNG1 10. Aceasta privește bugetele locale calculate, nu 74 de cluburi cu zero cash în fiecare carieră. Nu confundăm rezervele inițiale locale cu cele din `aiInit` pentru cluburile străine.

Prototipul `roundOpeningCash20C(raw)` păstrează toate rezultatele pozitive ale rotunjirii actuale; dacă aceasta dă zero, rotunjește la 1.000 EUR (minimum 1.000), păstrând și multiplicatorii aplicați ulterior. Toate cele 2.516 bugete pozitive rămân identice; cele 74 zero devin 14.000–66.150 EUR după multiplicatorii existenți. Formula nu șterge datorii și nu alterează contracte, dar ar afecta bugetele inițiale din ambele profiluri dacă ar fi introdusă în runtime. **Nu este activată în pachet.**

### Experiment A/B — AND Master, Realist, seed 2026

Copia experimentală are SHA `7f024f32b330b956db2f01e13ab869bdcc8d4a9f4112c85970af16366c5c700c`; raportul o separă de motorul de bază. Trei sezoane complete, 120.002 simulări AI, 46 meciuri utilizator, zero erori/avertismente, 7.767 decontări AI reconciliate. Bugetul utilizatorului la pornire 0 → 21.000 EUR.

| Indicator | S1 bază → prototip | S2 bază → prototip | S3 bază → prototip |
|---|---:|---:|---:|
| Cluburi cu deficit convertit în datorie | 7 → 5 | 7 → 6 | 2 → 4 |
| Deficit nou EUR | 620.431 → 489.887 | 572.355 → 567.440 | 18.933 → 49.938 |
| Cluburi cu alte datorii bancare | 7 → 5 | 8 → 6 | 8 → 5 |
| Cluburi cu pierdere operațională | 75 → 75 | 105 → 95 | 77 → 61 |
| Total datorie EUR | 104.532.931 → 104.402.387 | 175.222.723 → 188.326.066 | 196.039.080 → 204.064.679 |

La S3 numărul cluburilor îndatorate 163 → 162, dar principalul creditelor de stadion crește; utilizatorul termină 8 → 6. La integrarea viitoare, actualizează testele de scanare și ancorele de instrumentare legate de formula istorică, păstrând dovezile R20-C ca baseline separat. Nu afirma că prototipul rezolvă sustenabilitatea sau garantează rezultate sportive. Corecția de precizie este justificată ca bug de inițializare; testele de integrare Original și alte piețe mici, inclusiv takeover și migrarea salvărilor existente, sunt condiții înainte de integrare. Nu injecta retroactiv bani în cariere vechi. Verifică și diferențele de capital între local/străin înainte de o recalibrare mai largă.

## QA și reproducere

- 300/300 static; 13/13 teste noi; regresie țintită finală 42/42 (`docs/r20c-qa/regression-final.log`). Testele noi sunt incluse în `test:unit:archive`. Regresia precedentă cu 7 teste R20-C a trecut 36/36; nu dubla numerele.
- 14/14 sezoane runtime de bază, 14/14 paritate cu prefixele R20-B; 3/3 sezoane prototip, 2/2 probe izolate de stres, 2590/2590 intrări catalog verificate. Total observații de decontare: 44.013 club-sezoane AI, nu cluburi unice; total 679.898 simulări AI și 264 meciuri utilizator, pentru bază + experiment separat.
- **NOT RUN:** `npm test` integral, Node 24, migrări istorice Git, suita Master integrală în acest turn, browser/Android/Drive, cariere noi de 25 sezoane. R20-B rămâne experimental; nu publica automat. Auditul nu dovedește sănătatea financiară în toate piețele sau stările rare.

```sh
npm run test:debt
npm run check:static
npm run audit:debt -- --country CAN --profile master --seed 2917 --seasons 5 --report /tmp/can-debt.json
npm run audit:debt:summary -- /tmp/summary.json /tmp/can-debt.json docs/r20b-qa/can-master-2917.json
npm run audit:opening-cash
npm run audit:debt -- --country AND --profile master --seed 2026 --difficulty realist --seasons 3 --opening-cash finer --report /tmp/and-prototype.json
npm run audit:opening-cash:compare -- /tmp/ab.json docs/r20c-qa/and-master-2026.json /tmp/and-prototype.json
node scripts/check-r20c-debt-stress.mjs
```

Rapoartele `docs/r20c-qa/` păstrează rezultatele exacte și hash-urile. Comanda implicită `audit:economy` rămâne neinstrumentată; `audit:debt` activează observațiile. Varianta `finer` este explicită și are hash distinct, nu trebuie amestecată cu cohorta de bază. Nicio modificare în inventarul PWA necesară deoarece runtime-ul nu s-a schimbat.

## Următoarele intervenții

R20-C.1: validează corecția punctuală a rotunjirii în Original/Master și alte piețe mici, cu takeover și cariere existente; decide integrarea numai după comparare. R20-D: analizează separat salariile jucătorilor (inclusiv depășirile din R20-B), recrutarea și dezvoltarea loturilor, costurile recurente; R20-E competitivitate AI, R20-F cohortă completă 10/25 și gate de lansare. Nu ajusta simultan toate sistemele, nu șterge datorii și nu adăuga capital retroactiv.
