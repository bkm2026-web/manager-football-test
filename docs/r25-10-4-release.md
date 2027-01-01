# R25.10.4 — Advanced Audit IV: Economic Balance & Sustainability

**Candidat cumulativ implementat și verificat local, nepublicat — 11 decembrie 2026.** Baza: R25.10.3.2, 1.978 de fișiere, SHA-256 `c0d08b788739b5133c82cbae45e96e1b205a33b87953cd8acb6832e9d1b40eb3`. Cele zece milestone-uri Advanced originale rămân implementate; aceasta este mentenanță economică post-roadmap, nu o certificare comercială.

## 1. Diagnostic și decizii

Auditul III a furnizat o carieră reală de test cu 20 de sezoane în Andorra, seed 42. Am reluat-o cu runtime-ul exact R25.10.3.2 și politica steady (sponsor local, fără investiții noi după reluare). La finalul sezonului 30: sold zero, restanțe 32.567 EUR. Venitul periodic de 1.100 EUR/30 zile era inferior costului operațional fix de 1.500 EUR înainte de salarii. Dezvoltările nu aveau costuri recurente. Nu am anulat datoriile sau injectat numerar în funcție de sold.

## 2. Politică economică datată (v3)

Pentru Basic unificat cu Advanced, distribuția centrală a ligii se calculează la fiecare 30 de zile sportive:

- `h = număr de cluburi - 1` (meciuri acasă într-un campionat tur-retur), `t = max(0, 4 - eșalon)`.
- Venit central: `1400 + 25 * max(0, 14 - h) + 125 * t` EUR.
- Operațiuni de bază: `1500 + 100 * t` EUR, la care se adaugă întreținerea dezvoltărilor.
- Exemplu D4, 13 cluburi: 1.450 venit central, 1.500 operațiuni de bază. Exemplu D2, 9 cluburi: 1.800 și 1.700. Sponsorul, biletele și premiile rămân înregistrări distincte. Formula nu depinde de numerarul clubului.
- Costuri de întreținere per nivel suplimentar efectiv: stadion 35 EUR, academie/antrenament/medical 20 EUR fiecare, antrenor asistent/fizioterapeut/scouter 25 EUR fiecare, la fiecare 30 zile. Nivelurile de bază sunt incluse în operațiunile de bază. Nu se facturează proiecte nefinalizate; o schimbare în ziua scadenței afectează următoarea scadență, nu pe cea deja achitată.
- La termen: venit central și sponsor, operațiuni (inclusiv restanțe), salarii (inclusiv restanțe). Numerarul nu devine negativ; suma neplătită rămâne datorie. Prognoza folosește regulile datate, capacitatea, contractele și nivelurile actuale; veniturile neconfirmate din cupe, premii sau transferuri și proiectele viitoare sunt excluse. Noua ligă este folosită după stabilirea sezonului; estimările de dinaintea tranziției nu garantează noul eșalon.

Aceste valori sunt calibrări de joc, nu tarife financiare reale. Nu există un sistem separat de negociere a drepturilor TV; distribuția ligii reprezintă venitul central periodic. Am păstrat formulele de sponsorizare, bilete, premii, prețuri și salarii negociate existente. Nu am urmărit schimbarea acestor formule fără o problemă dovedită. Nu există faliment forțat sau anulare automată a datoriilor; riscul de insolvență și pierderea capacității de investiție rămân. O carieră nu este garantat profitabilă.

## 3. Redresare, piață și AI

`club-downsize`: reducere voluntară cu un nivel, la limita sportivă permisă, fără rambursarea investiției și fără ștergerea înregistrărilor. Se mențin nivelurile inițiale minime. Proiectul incompatibil încă activ blochează reducerea. Beneficiile și costurile viitoare scad; personalul la nivel 0 nu mai este angajat. Reducerea antrenorului la zero resetează prioritatea de pregătire. Reangajarea este posibilă prin fluxul normal. Scouting-ul istoric păstrează nivelul la data comenzii; comenzile noi respectă capacitatea actuală.

Piața include, pe lângă oferta deja existentă, cel puțin un agent liber disponibil per post cu cel mai mic salariu negociat la 90% pe trei ani (dacă există candidați eligibili). Indicație vizuală „Liber · salariu redus”; nu dezvăluie potențialul. Nu modificăm contractele semnate și nu impunem automat înlocuirea lotului. AI-ul domestic păstrează la cumpărare restanțele, două salarii lunare agregate și trei luni din eventualul deficit estimat (salarii + 48 EUR operațiuni - venit AI). Acesta este un prag de cheltuieli, nu un motor economic global nou. Nu se aplică retroactiv tranzacțiilor deja înregistrate.

În Finanțe: sold/scadență, operațiuni, structura periodică (distribuție, sponsor, operațiuni de bază, întreținere, net), proiecție și avertizări. În Campus: costuri recurente suplimentare, acțiune compactă „Redu” cu confirmare, estimarea amortizării stadionului explicit brută înainte de întreținere. Păstrăm meniurile retractabile și selectoarele MFW, opt teme, RO/EN, șase monede, trei sloturi și ilustrația Campus. Nu adăugăm un buton Enable. Motorul de meci și formulele sportive sunt neschimbate; efectele deciziilor economice asupra lotului pot modifica rezultatele viitoare.

## 4. Continuitatea salvărilor

`finance.economyStartDay` marchează automat prima limită ready sigură fără cupă în curs, pentru carierele compatibile; o carieră nouă de producție primește regula de la ziua 1. `unpack`, Administrare și Export nu rescriu salvarea. Meciurile începute continuă cu regulile anterioare; prima comandă ulterioară eligibilă aplică politica în aceeași tranzacție locală. Înregistrările de venit periodic vechi rămân nemodificate; noile scadențe strict ulterioare markerului primesc `policy:3`. Registrul se validează prin reluarea regulilor istorice, inclusiv operațiunile și costurile la datele respective. Soldul și restanțele anterioare sunt păstrate, fără dublă facturare. Învelișul după activare este `mf-r25.10.4`; codec standard/compact neschimbat. Versiunile anterioare refuză explicit învelișul nou pentru a evita simularea cu alte reguli. Recomand export din Administrare înainte de a continua prima dată în versiunea nouă.

## 5. Rezultate reale ale simulărilor

Politici deterministe ale scriptului QA, nu promisiuni pentru fiecare jucător. `steady`: sponsor local, fără investiții discreționare repetate; pentru carieră nouă include o promovare de junior și un proiect inițial. `prudent`: investește numai când scenariul păstrează cel puțin triplul rezervei estimate, ia în calcul întreținerea; `aggressive`: sponsor de performanță, dezvoltări și promovări fără filtrul prudent. `recovery`: sponsor local, reducere niveluri, vânzări de surplus, agenți liberi mai ieftini. Strategiile pot lua decizii diferite deoarece bugetul și oportunitățile se schimbă. Nu s-au impus rezultate, salarii sau solduri în simulări.

| Scenariu | R25.10.3.2: numerar / restanțe | R25.10.4: numerar / restanțe |
|---|---:|---:|
| Andorra, seed 42, din final S20 până la final S30 | 0 / 32.567 EUR | 25.508 / 0 EUR |
| România, seed 42, prudent, 10 sezoane | 0 / 14.722 EUR | 5.177 / 0 EUR |
| Brazilia, seed 73, agresiv, 10 sezoane | 0 / 51.509 EUR | 0 / 31.328 EUR |

În România candidatul efectuează 6 proiecte față de 4 în baza veche și o cumpărare, refuzând alte 21 de decizii pe baza regulii QA prudente. Acea rezervă triplă este strategia scriptului, nu restricția jocului. Soldul în scădere justifică monitorizarea chiar și fără restanțe. În Brazilia candidatul execută 5 proiecte și 6 promovări; restanțele apar în S3. Riscul de datorii persistă.

Andorra seed 73, carieră nouă steady: 30 sezoane, 120.060 EUR și zero restanțe. În Andorra seed 42, cariera veche de 20 sezoane este continuată cu 30 sezoane sub v3 până la final S50: 64.913 EUR și zero restanțe. Nu sunt 50 de sezoane integral sub v3. Starea de la S40 este continuată încă o dată cu runtime-ul final: toate cele zece amprente SHA-256 anuale S41–50 sunt identice cu prima rulare (după adăugarea comenzilor noi pe care steady nu le folosește). Arhiva portabilă S50: 4.673.040 octeți; compactă: 2.581.723 octeți. Trei asemenea sloturi pot depăși cota locală a browserului; nu declarăm suport garantat pentru trei cariere de această mărime.

**Redresare:** aceeași stare BRA de la final S10 cu 31.328 EUR restanțe, fără bani adăugați: 5 reduceri de nivel, 6 vânzări și 34 înlocuiri cu agenți liberi pe durata următoarelor 10 sezoane. Restanțe zero și 10.805 EUR la final S12, respectiv 10.942 EUR la final S20. Controlul cu sponsor local, fără redimensionarea clubului și lotului: 70.467 EUR restanțe și zero numerar la final S20. Recuperarea implică compromisuri sportive: în acest exemplu clubul rămâne la coada clasamentului în D4; nu este o garanție de recuperare universală.

Total: 100 sezoane simulate în cele șase trasee candidat (inclusiv controlul de recuperare), plus 10 sezoane repetate pe runtime final, și 30 sezoane în trei trasee baseline. În cele șase trasee candidat: 7.068 comenzi, 1.920 meciuri de ligă și 132 de cupă; registrele și salvările sunt validate anual. Primele trasee au rulat înaintea adăugării comenzilor de reducere/agenți ieftini, fără a folosi aceste comenzi; formulele de venit/cheltuieli v3 sunt aceleași. Cele două trasee de recuperare și rerularea S41–50 folosesc motorul economic final. Toate traseele au rămas la eșalonul inițial al clubului; nu constituie probe end-to-end de promovare/retrogradare. AI domestic nu avea restanțe la bilanțurile anuale măsurate; nu este probă de solvabilitate universală, nici de echilibru al cluburilor din toate țările. Creșterea numerarului în scenariile steady reprezintă spațiu de dezvoltare, nu o limită economică superioară demonstrată.

## 6. QA

| Probă executată | Rezultat |
|---|---|
| `npm test` pe codul final | 4/4 grupe statice; 172/172 funcționale; zero eșecuri |
| Teste noi dedicate | 7, inclusiv datarea, migrarea, tranzacția la final de meci, întreținerea/scouting-ul, reducerea și reangajarea, restanțele istorice, rezervă AI și agent liber negociat |
| Restaurare istorică R25.1–R25.10 | 30/30 stări din 10 arhive reale, standard/compact, identitate octeți |
| Runtime exact R25.10.3.2 | Restaurare standard/compact, 3 comenzi identice în reluarea meciului înainte de actualizare, cititorul vechi refuză formatul nou |
| Salvări de final ale traseelor | 6/6 restaurate și recompactate identic în runtime-ul final |
| Rerulare finală S41–50 | 10/10 amprente anuale identice |
| Browser regresie UI precedent, smoke | 11 grupe trecute, cele 8 ecrane principale, 732×292, compact, RO pentru geometrie |
| Browser economie | 16 configurații (8 teme × RO/EN) la 732×292; cele cinci valori vizibile, fără scrieri la navigare; 2 anulări și 2 confirmări efective ale reducerii, -25 EUR întreținere, sold și registru intacte; 20 grupe trecute |

Browser: Chromium headless, HTML/CSS/JS și resursele locale injectate, stocare sintetică, rețea blocată, atingere emulată pentru proba nouă. Nu reprezintă instalare/upgrade PWA offline, quota reală, Android fizic, autentificare sau Drive. Verificarea statică a inventarului PWA și a aliasului start trece; verificarea efectivă a distribuției este încă deschisă. Nu am efectuat publicare/merge.

## 7. Reproducere și fișiere

În rădăcina repository-ului:

```sh
npm run pwa:generate
npm test
npm run test:economy
npm run test:economy-browser
python3 scripts/check-r25-10-3-2-ui-browser.py . /tmp/mfw-ui-smoke/report.json --smoke
node scripts/check-r25-10-4-economy.mjs . AND 42 50 steady /tmp/mfw-and50 docs/r25-10-3-qa/fixture-AND-20.json
node scripts/check-r25-10-4-economy.mjs . AND 73 30 steady /tmp/mfw-and30
node scripts/check-r25-10-4-economy.mjs . ROU 42 10 prudent /tmp/mfw-rou
node scripts/check-r25-10-4-economy.mjs . BRA 73 10 aggressive /tmp/mfw-bra
node scripts/check-r25-10-4-economy.mjs . BRA 73 20 recovery /tmp/mfw-recovery /tmp/mfw-bra/S10.json
node scripts/check-r25-10-4-economy.mjs . BRA 73 20 steady /tmp/mfw-control /tmp/mfw-bra/S10.json
node scripts/check-r25-10-4-compat.mjs /path/to/extracted-R25.10.3.2 /tmp/mfw-and50/S50.json
node scripts/check-r25-10-1-compatibility.mjs /path/to/historical-archives
```

Pentru comparațiile baseline se execută scriptul de simulare indicând drept ROOT arhiva R25.10.3.2 extrasă și aceleași date/strategii. Pentru reluarea finală, intrarea este S40.json din traseul AND50. Rapoartele `docs/r25-10-4-qa/*.jsonl` conțin fiecare sezon, amprentele, contabilitatea, costurile, limitele și rezultatele efective. `summary.json` agregă valorile; rapoartele și capturile browser sunt păstrate. Snapshot-urile generate, în afara fixture-ului original inclus în repository, se reconstruiesc prin comenzile de mai sus, nu sunt duplicate în ZIP.

Fișiere runtime modificate: `js/r24-finance.js`, `js/r24-club.js`, `js/r24-market.js`, `js/r23-career.js`, `js/r24-core.js`, `js/r24-local-session.js`, `js/r23-manager-ui.js`, `css/r23-manager.css`, intrările identice `index.html`/`start.html`, manifest și cache PWA. Actualizate comenzile QA, două așteptări de activare implicită (markerul nou, fără modificare de sold/registru), testul nou și documentația. Restul istoricului sursă rămâne integral. Inventarul `source-preservation.json` consemnează toate diferențele față de baza exactă, excluzând doar manifestul comparativ însuși din lista de hash-uri.

**Următorul pas propus: R25.10.5 — Advanced Final Audit & Validation.** Priorități rămase: tranziții de eșalon pe parcursul carierei, balanță extinsă pe mai multe țări/seed-uri, probă HTTP și actualizare PWA offline, Android fizic, quota reală cu salvări mari, restaurare Drive. Nu pretindem certificare comercială.
