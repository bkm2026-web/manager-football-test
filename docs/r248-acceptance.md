# R24.8 — Basic Final Acceptance: audit consolidat și gate

**Verdict: NO-GO pentru acceptanța finală/publicare.** Candidat local, nu Basic finalizat. Baza este arhiva exactă R24.7D.4 (SHA-256 `6d6d72d2b0f1b842fd96e99a83dcec5b53c7f89aa7bd6704fd7214b27e721099`), nu un commit Git. Standardul rămâne cele trei documente `mfw-basic-acceptance.md`, `mfw-basic-acceptance-addendum-v1.1.md`, `mfw-basic-acceptance-addendum-v1.2.md`. Nu le modificăm. D = demonstrat în scope-ul probei, P = parțial, N = nevalidat; D nu echivalează cu acceptanța produsului. Dovezile istorice sunt din rapoartele incluse în arhivă, nu toate rerulate la acest increment. Dovezile R24.8 sunt în `r248-qa/` și testele `r248-acceptance.test.mjs`.

## Matrice B01–B46 (fără criterii omise)

| ID | Domeniu / cerință | Stare | Dovadă disponibilă | Lacună / gate rămas |
|---|---|---|---|---|
| B01 | Fondare, catalog, calendar | D | R24.6 + R24.8: fondare cu toate extensiile în 79/79 asociații; ID-uri unice, tur-retur, export/compact exact | Catalogul include nume provizorii; nu toate carierele jucate natural |
| B02 | Determinism, respingere | D | R24.2A, R24.7A–D.4; R24.8 `compat.json`, comenzi identice, query fără mutație | Nu autoritate server |
| B03 | Rapid/detaliat | D | R24.2B/C/D/D.2; R24.8 în ediția complet activată: scor, evenimente, rezultate, echipe, bani, RNG identice, reluare minut 15 | Revizia și markerii de segmentare pot diferi; nu intervenții identice dacă acțiunile diferă |
| B04 | Intervenții, incidente, faze fixe | D | R24.2B probe controlate, regresii R24.8; R24.7D.4 filtre de eligibilitate | Calibrare empirică/umană nevalidată |
| B05 | Selecție eligibilă, sancțiuni | P | R24.7D.4 liste și sancțiuni păstrate; test R24.8 limita calendarului | Coada suspendărilor poate permite joc înaintea activării; serviciu întârziat între categorii; fără acumulare galbene. Nu relaxăm eligibilitatea automat |
| B06 | Antrenament, odihnă, dezvoltare | P | R24.3B, R24.6, R24.7D/D.4; cariere R24.8 | Atributele nu sunt antrenate și în cupe; efectele/alternativele nu sunt complet calibrate |
| B07 | Contract expirat, junior | D | R24.3B/4/6, R24.7D.3 contract 1–3 sezoane; R24.8 rollover și ID-uri | Nu academie avansată sau toate cazurile contractuale AI |
| B08 | Transferuri/împrumut/liberi | P | R24.7D.2–D.4, ambele direcții de împrumut, contract, fonduri; R24.8 parcursuri | Divizie activă, limită pozițională, contracte AI incomplete; recall nu există; acceptarea acestei simplificări necesită decizie |
| B09 | Browsing/quote/retry | D | R24.4, R24.7D.3/D.4; R24.8 B30 și slot retry | Local, nu tranzacție distribuită |
| B10 | Ligă și cupe, calificări | D | R24.5; R24.7D.4 cupă națională filtrată; R24.8 calendar și sezoane | Cupă națională de 8, turnee fictive; nu exhaustiv toate cupele internaționale |
| B11 | Promovare/retrogradare | P | R24.5 arhive interne; R24.8 cariere lungi | Piramida din străinătate nu este dinamică integral; doar top league proiectată |
| B12 | Cluburi AI persistente | P | R23.6.1/R24.5, R24.7D.2–D.4 schimburi AI și rezerve; R24.8 | Fără ecosistem global AI persistent, economie operațională și istorice complete ale cluburilor externe |
| B13 | Registru financiar | D | R24.3A/B/4/6; R24.7D.4 și R24.8 sold/trade ledger/fonduri AI reconciliate | Salariul împrumutatului de ieșire presupus plătit de beneficiar; nu registru complet AI |
| B14 | Resurse reduse/redresare | P | R24.3A/B, R24.7C sold zero și comparații, R24.7D.3 anti-flip; R24.8 solduri lungi | Excedent mare; strategii de stres și redresare insuficient calibrate |
| B15 | Academie–junior–vânzare | D | Fixture R24.7A (junior MID y1, 720 minute, vânzare 5.040 EUR, ID/sold) și regresii | Nu probă naturală reprezentativă |
| B16 | Progres, suporteri, investiții | P | R24.6, R24.7A/C/D, R24.8 evoluție lungă | Viabilitatea mai multor strategii și costul dezvoltării necesită calibrare |
| B17 | Migrare/restore/mid-match | P | R24.7B/C/D/D.4; R24.8 compat exact, restore standard/compact, 15→30 | Șase migrări istorice blocate de lipsa Git; upgrade PWA real în meci netestat |
| B18 | Sloturi, conflict, restart/delete | P | R23.6/R24.7B, R24.8 import compact cu opțiune explicită, quota simulată, două sloturi intacte | Atomicitate/concurență între procese reale, quota reală nevalidate |
| B19 | UX simplu, cinci taburi | P | R24.1.1–3/R24.7A, R24.7D.4, R24.8 clickuri RO/EN la 390 px | Audit complet de navigare, export rapid footer; test pe dispozitive și utilizatori |
| B20 | Platformă și CI | N | Upgrade VM 8/8 și Chromium injectat nu satisfac criteriul | HTTP loopback blocat; Node24/Git CI, PWA reală, telefon, desktop, quota, Drive autorizat necesare |
| B21 | Longevitate și stocare | P | R24.7A/B/C și R24.8 cariere 10/25 sezoane cu opt-in, export/compact și ID/sold | Quota reală, bugete de latență/RAM pe telefon și mai multe sloturi reale nevalidate |
| B22 | Acceptanță utilizatori | N | Nicio sesiune reală nouă cu utilizatori | Feedback voluntar, explicații ale deciziilor, revenire reală, aprobarea proprietarului |
| B23 | Profiluri, ID, estimări | P | R24.4/5, scouting R24.7D și R24.8 B30 | Profiluri externe proiectate, nu istoric autoritar complet; unificare/deep-link-uri |
| B24 | Identitate și restart | D | R24.4, R24.7A/D.4, R24.8 verificări de ID-uri și rezerve, restart | Identități externe estimate când nu sunt simulate |
| B25 | Calendar, scadențe, înscriere | P | R24.2B/3A/3B/D.4, R24.8 bound de calendar | Politica sancțiunilor rămâne provizorie; arhivă completă de înscrieri și toate coliziunile de scadențe netestate |
| B26 | Reguli competiționale versionate | P | R24.7D.4 liste și format opt-in, R24.8 cross-read | Nu două seturi generice configurabile integral; update fizic în sezon netestat |
| B27 | Tactici/profiluri/echilibru | P | R24.1, R24.7A laborator 2.000, R24.7C 10.240 simulări pereche | Varietatea de calități/planuri/strategii și calibrarea cu oameni rămân |
| B28 | Leadership/moral/energie | D | R24.7D: căpitan, factor plafonat la kickoff; regresii R24.8 | Nu căpitan dinamic în timpul meciului; scope Basic |
| B29 | Raport adversar/post-meci | P | R23.3/R24.7A/D, explicații și context | Statistici/recomandări/estimări nu complet unificate |
| B30 | Scouting, watchlist, oferte și expirare | D | **R24.8 promovare:** test integrat în `r248-acceptance.test.mjs`: watchlist persistentă, raport datat cu sursă/estimări, restore compact, quote expirat respins, fără RNG/bani la browsing | În limitele contractului B30; fără rezervare persistentă de ofertă/inbox complet sau istoric global; B35 rămâne P |
| B31 | Commit/retry/împrumut | D | R24.4, R24.7D.4 și R24.8 reconciliere și retry; rezerve și contract păstrate | Atomicitate locală logică; nu distribuție online |
| B32 | AI pe mai multe niveluri | P | R24.7D.2–D.4 și R24.8 schimburi repetate, fonduri AI | Numai divizia activă; contracte și salarii AI, piețe în ligi inactive neimplementate |
| B33 | Cluburi externe, ordine/reîntâlnire | P | R23.6.1/R24.5 explorer și proiecții deterministe | Date derivate, nu simulare completă a lumii |
| B34 | Delegare și override | D | R24.7D selecție/antrenament cu override explicit, fără cheltuieli; regresii R24.8 | Nu automatizare avansată sau staff AI individual |
| B35 | Informări, link, termen, stare | P | R24.7D inbox 80, ID-uri deterministe, RO/EN; quote R24.7D.3 | Oferte expirate nu au inbox complet, deep-link generic pe tab, mesaje limitate |
| B36 | Obiectiv ratat/consecințe | P | R24.6/R24.7D obiective clasament și efecte suporteri/bani | Cale de redresare/consecințe și obiective insuficient calibrate |
| B37 | Investiții și efect unic | D | R24.6 și R24.7A/C teste debit/efect; regresii R24.8 | Nu rentabilitate universală |
| B38 | Conflict/import/rollback/update | P | R24.7B–D.4, R24.8 restore explicit, upgrade VM, cross-read | Două file/procese reale și PWA update/rollback nevalidate; Git migrări blocate |
| B39 | Catalog/preferințe/dispozitive | P | R24.1.2/R24.7D.4 și R24.8 RO/EN și viewport 390 px; preferințele nu modifică salvarea | Contrast/touch și performanță pe dispozitive reale netestate |
| B40 | Laborator echilibru + utilizatori | P | R24.7A/C/D.3 A/B, R24.8 management activ pe termen lung | Excedent și potențiale exploatări rămân; feedback real absent |
| B41 | Headless Node/browser | D | R24.2A/R24.7D.4; R24.8 `compat.json`, `browser.json`, motor identic SHA | DOM și stocare injectate în browser, nu PWA |
| B42 | Lumi/mandate/actori | P | R24.2A fixture scoped IDs; R24.8 ref și refuz alt actor/alt scope | Doar fondatorul execută pe motorul real; fixture multi-manager cu două cluburi gestionabile nu demonstrat |
| B43 | Comandă unică și retry | D | R24.2A/R24.7B–D.4, R24.8 test de refuz/restore și regresie | Dedup în sesiune, nu durabil pe server |
| B44 | Două planuri și finalizare | D | R24.2A fixture două planuri independente, determinism; R24.8 rapid/pas și calendar | Nu sesiune online |
| B45 | Proiecții și preferințe | D | **R24.8 promovare în scope fixture local:** opt proiecții owner refuzate actorului rival și altui scope, public fără RNG/planuri, query detașat; browser preferințe limbă/monedă și proiecții identice | Nu secretizarea salvării locale sau securitate online; B42 și O07 rămân deschise |
| B46 | Offline/local/export/restart/update | P | R24.7B–D.4 și R24.8 standard/compact și formate neschimbate; upgrade VM | PWA fizic, istoric Git și update real restante; import competitiv online nu există |

**Total: 19 D / 25 P / 2 N (46).** B30 și B45 promovate numai pentru scenariile lor explicite, nu pentru oferta/inbox global sau securitate online. O01–O12 sunt **12/12 nevalidate** și nu sunt gate-ul single-player. Nu reducem cerințele Basic pe baza unor presupuneri.

## Blocaje și decizii

1. **Platformă/date (B17/B18/B20/B21/B38/B39/B46):** Node24, checkout Git complet, șase migrări, CI complet, PWA reală cu update/offline/rollback în minutul 15, conflict două file, quota, telefon fizic și Drive clasic autorizat. Nicio ștergere a datelor site-ului.
2. **Eligibilitate (B05/B25/B26):** politica de sancțiuni în așteptare permite joc înaintea activării. Pentru catalogul/calendarul actual, o accidentare naturală de maximum 28 zile expiră cel târziu la ziua 366; testul acoperă 174 divizii × două mărimi conservatoare. Nu este dovadă pentru catalog viitor, accidentări mai lungi sau date modificate. Păstrăm refuzul defensiv `registrationInjuryConflict`; nu rescriem sancțiuni. Decideți dacă se adoptă modelul strict cu acoperire de urgență și sancțiuni imediat active, sau regula simplificată, descrisă explicit. 
3. **Economie și sport (B14/B16/B27/B36/B40):** excedentul persistă; audit al veniturilor/costurilor recurente, strategii active/pasive/flip și scenarii adverse pe aceleași seed-uri; fără taxe inventate sau rezultate manipulate pentru retenție. Nu ajustăm încă parametrii.
4. **Limita lumii Basic (B08/B11/B12/B23/B32/B33):** decideți explicit dacă modelul proiectat de ligi externe + piață autonomă doar în divizia activă satisface o versiune revizuită a contractului; conform contractului actual rămân P. Altfel implementare minimă a continuității contractelor AI și simulării necesare, nu Advanced extins.
5. **UX și produs (B19/B22/B29/B35):** audit navigare, informări și profiluri; sesiuni voluntare cu utilizatori, decizii esențiale și feedback. Nicio colectare fără acord.

Ordinea propusă pentru R24.8.1: închidere gate tehnic + decizie explicită de scope; prioritizare defecte constatate, nu incrementare infinită. R24.8 nu este acord de lansare. Vezi `r248-staging-checklist.md`.
