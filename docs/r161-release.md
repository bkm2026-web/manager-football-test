# R16.1 — Global Economy Audit (candidat)

**Data:** 8 decembrie 2026. **Bază:** arhiva exactă R16 candidat, fără Git local. **Build:** `3.1-seven-worlds-rc8-master-integration-r11-3-r16-1`. Neintegrat, nepublicat. Nu reprezintă o modificare a formulelor economice.

## Schimbări

- `marketTeamKey161`, `marketScope161` și `marketDivisions161` derivă asociațiile și diviziile din cluburile prezente efectiv în carieră, în cadrul universului activ; nu adaugă ligi noi într-o carieră legacy. `priceBucket25` colectează tranzacțiile permanente după asociația/divizia cumpărătorului, pentru toate grupurile valide; exclude împrumuturile și prețurile nevalide. Nu adaugă bani sau tranzacții.
- `marketAudit25` produce instantanee anuale pentru toate grupurile prezente. Se păstrează indicatorii vechi, iar câmpurile R16.1 sunt aditive: număr cluburi; numerar, datorii și numerar/venit median; cluburi cu sold negativ sau datorie; salarii/venit median; vârstă mediană și U21 (vârstă <=21). Indicatorii existenți pentru transferuri, rating și valori normalizate continuă. Datoria include datoria standard și principalul/dobânda restantă de restructurare. Datele de numerar și datorie sunt la finalul sezonului; salariile/veniturile folosesc datele anuale înregistrate ale clubului. Medianele sunt neponderate, pe cluburi sau pe jucători după caz; nu se fac medii de mediane. Numitorul este explicit prin `*Sample161`, `clubs`, `rosterCount298` etc. Un eșantion absent are mediană `null`, nu zero.
- Selectorul monitorizării din zona de diagnostic include asociațiile și diviziile reale (inclusiv nivelurile 5 și 6 unde există). R16.1 nu schimbă disponibilitatea zonei de developer și nu activează funcții comerciale. Noii indicatori sunt în datele auditului și rapoartele JSON, nu un nou dashboard public.
- `marketGlobalPartial161` este un marker aditiv în salvare. La încărcarea unei salvări dinaintea R16.1, primul sezon curent este marcat conservator ca parțial **pentru transferurile celor 62 de asociații nou acoperite**; nu se inventează trecutul și nu se rescriu observațiile vechi. Câmpul `transferPartial161` al rândului exclude acel eșantion din indicii de tranzacții; instantaneul lotului rămâne util când sezonul nu are markerul global vechi `marketPartial25`. Pentru salvările istorice cu `marketPartial25`, sezonul rămâne exclus integral din trenduri conform regulii existente. Markerul global nou se resetează la un sezon nou. Păstrarea unui export anterior este obligatorie înainte de upgrade/downgrade; nu se recomandă alternarea motoarelor în aceeași carieră, deoarece o versiune veche nu monitorizează toate grupurile.
- Politicile `FIN_POLICY`, `ECON25`, salariile, ratingul, mecanica transferurilor, AI Master R16, codec MF177, cheile de salvare, configurația Drive/OAuth și catalogul de cluburi sunt neschimbate. Inventarul PWA este regenerat.

## Reproducerea auditului

Din rădăcina proiectului, cu Node 24 recomandat. Nu necesită browser sau cont Drive și nu citește salvările reale.

```sh
npm run test:economy
npm run audit:economy -- --country CAN --profile original --start lowest --seasons 3 --seed 2917 --report /tmp/economy-original.json
npm run audit:economy -- --country CAN --profile master --start lowest --seasons 3 --seed 2917 --report /tmp/economy-master.json
node scripts/check-r161-baseline.mjs /cale/catre/R16/js/engine.js
```

Runnerul acceptă `--country CODE`, `--profile original|master`, `--start lowest|takeover`, `--difficulty accesibil|realist|expert`, `--seed 0..4294967295`, `--seasons 1..25` și `--timeout-ms` (per segment/season). Scrie atomic un raport după fiecare sezon în `--report`; dacă lipsește, rezultatul complet apare pe stdout. Logurile de progres sunt pe stderr. Nu pornește teste lungi la fiecare PR. Comanda `npm run test:economy` este inclusă prin fișierul de test în suita unitară standard. PASS înseamnă sezoane încheiate fără erori de audit, acoperire integrală și probe de date valide; avertismentele sportive/economice sunt raportate, nu transformate automat în defecte. STOPPED indică demitere înainte de completarea intervalului, BLOCKED timeout VM; FAIL indică eroare de execuție/regulă. Exit codes: 0/2/2/1.

Pragurile de observație sunt cele existente (70% salarii/venituri și minimum trei tranzacții permanente pentru prima de transfer; 20 de jucători pentru indicatorul normalizat). Alte praguri pentru recalibrare trebuie aprobate după eșantionare pe termen lung. Un număr mare de cluburi cu datorii nu dovedește insolvența. Numerarul, salariile și transferurile observate nu sunt date reale de piață și nu reprezintă recomandări financiare.

## Matrice propusă pentru următoarea etapă

| Grup | Configurație | Orizont | Status |
|---|---|---|---|
| Canada (ligă unică) | De la zero, Original/Master, accesibil, seed 2917 | 3 sezoane | Probe R16.1 |
| România, Anglia, Japonia, Brazilia | Club existent și/sau ultima divizie, Original/Master, 3 seed-uri (2917, 42, 2026) | 10 sezoane | Planificat |
| Canada, Andorra, Muntenegru, Fiji | Original/Master, minimum 3 seed-uri, dificultăți alese | 10 sezoane | Planificat |
| Cazuri cu semnale persistente | 5–10 seed-uri, dificultăți variate | 25 sezoane | Planificat |

Nu rula automat toate combinațiile simultan; selectează cazurile, verifică dimensiunea rapoartelor și resursele. Monitorizează distribuțiile pe divizie (ponderi, mediane, minime/ maxime în auditul existent), evoluția datoriilor, loturilor, transferurilor și salvărilor. Numai după confirmarea semnalelor: ipoteză economică, patch separat, comparație pe aceleași seed-uri.

## Gate înainte de publicare

R16 și R16.1 rămân candidați. Node 24, `npm test` integral din Git, cele șase migrări istorice, Chromium/PWA online–offline și update cu salvări, Android fizic și Drive real cu două dispozitive rămân obligatorii. Vezi [fișa R16](r16-release.md). Exportă carierele importante, testează într-un slot separat, nu șterge datele browserului. Nu s-au efectuat merge, tag sau deployment. Proprietarul aprobă lansarea.

## Dovezi R16.1

Bază ZIP R16 SHA-256: `7fe1dec8fa1472f428462aa2b44eb5248a2ed56dd2385df4454712530235dced`. Motor R16 SHA-256: `e04fef9d36eef3c50b0cdfe7cc63af1f836e57e76697ba0fd431b9922c6898dd`. Motor R16.1 SHA-256: `49facb19eb98df9be28f06a0a927a5ff954b949109c3065aad09dd7225fa5779`.

- Static: PASS 299/299 ([log](r161-qa/static.log)).
- Teste R16.1: PASS 6/6 ([log](r161-qa/targeted.log)).
- Regresie țintită: PASS 40/40 (economie, piramidă, i18n, R16, RC8, persistență; [log](r161-qa/regression.log)).
- Master: PASS 80/80 ([log](r161-qa/master-regression.log)).
- Audit Original/Master: 3/3 sezoane fiecare, zero erori/avertismente, acoperire completă la fiecare sezon; [rezumat și dovezi](r161-qa/summary.md).
- Nu s-au rulat `npm test` integral, suitele istorice, browser/PWA real, Android și Drive real în această etapă. Probele rămân deschise și nu sunt declarate PASS.
- Toate testele au folosit date sintetice și Node 22.16.0; Node 24 rămâne gate de release.
- Migrare exactă R16 → R16.1: PASS 2/2 (Original și Master), cu păstrarea stării sportive, istoricului pieței, transferurilor existente și markerului de sezon parțial prin codec/reîncărcare. Paritate deterministă a întregii stări în afara datelor de monitorizare după prima etapă pe același seed: PASS în ambele profiluri. [Log final](r161-qa/migration-parity.log). Prima încercare de comparare după migrare a eșuat deoarece compara o stare deserializată cu una live; comparația corectă încarcă același fixture serializat în ambele motoare, cu RNG identic, și păstrează aserțiunea integrală. [Log prima încercare](r161-qa/migration-first-run.log).
