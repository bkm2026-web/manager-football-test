# R25.10.11 — Academy & Youth Football Evolution

Candidat cumulativ nepublicat pe R25.10.10. Academii domestice persistente cu 18 juniori, campionat U20 automat 11 contra 11 în eșalonul activ pe motorul spațial comun, RNG separat, selecție performanță/rotație, cinci planuri individuale, XP și progres limitat de potențial, statistici și istoric. Promovare manager cu identitate și pregătire păstrate, juniori AI integrați în seniori și contracte reale la retragerea seniorilor. Marker `academyEvolution.version:1`, format `mf-r25.10.11`, migrare la limită sigură de campionat, fără rescrierea rezultatelor. 197/197 funcționale, 4/4 statice, 56/56 restaurări din 14 arhive, 3 migrări, 528 meciuri U20 în 5 sezoane și 113 promovări AI, 8 grupe browser, 48 geometrii, 11 worker VM. Cost de simulare și stocare suplimentar măsurat; numai eșalonul activ dispută U20, fără redare live juniori sau ligi externe persistente. Android/PWA real nevalidate. Vezi `docs/r25-10-11-release.md` și `docs/r25-10-11-qa/`. Exportă backup înainte de migrare. Nu publica/merge fără aprobare. Livrează întotdeauna ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo (păstrează HANDOVER.md). Următoarea etapă R25.10.12 — Transfer Market & Scouting Evolution.

---

# R25.10.10 — Player Development, Training & Dynamics Evolution

Candidat cumulativ nepublicat pe R25.10.9. Program săptămânal repetitiv (șase sesiuni), tehnică/decizii/calm persistente, ritm/încărcare/minute recente, discuții cu cooldown 14 zile, dezvoltare pe vârstă și potențial, pregătire aplicată în motorul spațial și risc de accidentare. Marker `squad.trainingEvolution.version:1`, format `mf-r25.10.10`, migrare automată sigură, meciuri vechi păstrate. 192/192 funcționale, 4/4 statice, 52/52 restaurări, 512 simulări, 32 comparații full/live identice, 6 probe browser, 16 geometrii, 11 worker VM. AI are proiecție de pregătire, nu planificare autonomă persistentă; Android/PWA real nevalidate. Vezi `docs/r25-10-10-release.md` și `docs/r25-10-10-qa/`. Exportă backup înainte de migrare. Nu publica/merge fără aprobare. Livrează întotdeauna ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo (păstrează HANDOVER.md). Următoarea etapă R25.10.11 — Academy & Youth Football Evolution.

---

# R25.10.9 — Match Engine & Tactics Evolution (Spatial 2D)

Candidat cumulativ nepublicat pe R25.10.8. Meci 2D cu poziții calculate, posesie între intervale, 90 de intervale sportive, unul pe minut, până la 3–5 acțiuni/interval în funcție de tempo, pase/dribling/șut dependente de spațiu și atribute; vizualizare Canvas din jurnalul motorului. Live 5′, highlights, pauză, 1/2/4×, focus, Auto voluntar cu oprire la pauză/suspendare/decizie, simulare completă campionat/cupă pe același motor. Formații modificabile în meci, patru sarcini individuale, AI reacționează la 15/30/45/60/75 și schimbă jucători la 45/60/75. Marker `matchEvolution:1`, `mf-r25.10.9`: activare automată la limite sigure, jocuri vechi în curs păstrate, vechiul reader refuză noul format; backup înaintea continuării. 186/186 funcționale, 4/4 statice, 48/48 restaurări, 32 comparații deterministe, 1.024 simulări controlate, 15/15 grupe browser, 16/16 geometrii, 11/11 worker VM. Motor 2D discret, nu fizică continuă; cost suplimentar măsurat, Android/PWA real nevalidate. Detalii și dovezi `docs/r25-10-9-release.md`, `docs/r25-10-9-qa/`. Nu publica/merge fără aprobare. Următoarea aprofundare propusă R25.10.10.

---

# R25.10.8 — Device Acceptance & Launch Polish

Candidat cumulativ nepublicat pe R25.10.7. Dialog MFW vizibil la refuz/pierderea writer lock-ului, export read-only al copiei confirmate deschise; lease verificat la revenire/pageshow, eliberat la plecare non-persisted în runtime-ul curent; comparație raw la revenirea carierei, refuz comenzi stale; verificări automate PWA deduplicate la 5 minute, manual disponibil; resize comasat și fără rescrieri inutile. Motor, economie, codec și format identice cu baza. 182/182 funcționale, 4/4 statice, 32/32 restaurări, 11/11 worker simulat, 14 grupe lifecycle, 48 geometrii dialog lock, 24 update, 36 smoke adaptiv, 5 zone scroll, 6 sesiuni CPU throttle 4x. Android fizic și PWA real rămân de validat; HTTP blocat. Protocol D01–D09 și probe în `docs/r25-10-8-release.md`, `docs/r25-10-8-qa/`. Nu declara certificare comercială; fără publicare/merge, APK/Drive nou. Următoarea acțiune este acceptarea pe dispozitive/staging.

---

# R25.10.7 — Adaptive UI/UX & Platform Optimization

Candidat cumulativ nepublicat, baza exactă R25.10.6. Politică de prezentare separată mobil/tabletă/desktop, selectată după dimensiunile CSS și pointerul principal, nu după user-agent. Pe mobil: navigare retractată implicit, filtre compacte, profil complet la cerere; preferințele manuale memorate au prioritate. Pe desktop suficient de mare: context selectabil în Lot/Piață, buget și registru plus prognoză, rezumat Club și secțiune selectată, clasament și obiectiv, scor și statistici/evenimente, gestionarea și stocarea carierei. Start pe desktop larg are cele 3 sloturi alăturate. Niciun formular duplicat și nicio modificare la motorul sportiv/economic, codec sau formatul carierei. Redimensionarea nu scrie în sloturi. Se păstrează landscape, 8 teme, RO/EN, 6 monede, 3 sloturi, Campus, branding MFW și optimizările anterioare. Detalii și dovezi: `docs/r25-10-7-release.md`, `docs/r25-10-7-qa/`. Teste: `npm test`, `npm run test:adaptive-ui`, `npm run test:adaptive-smoke`. Scouting comparativ dedicat, editor tactic cu panouri noi și profil dual Academy nu sunt implementate distinct în această etapă; funcțiile existente sunt păstrate. Android fizic și instalarea PWA reală rămân de validat; fără APK/Drive nou sau publicare/merge. Următoarea etapă: R25.10.8 — Device Acceptance & Launch Polish.

---

# R25.10.6 — Release Candidate & Performance

Candidat cumulativ nepublicat. Optimizări runtime web comun PWA/Android/desktop: validator istoric cu index temporar, proiecții validate pe copie și reutilizate numai pe durata afișării, formatatoare monetare reutilizate, codec Base64 nativ cu fallback și octeți identici, boot fără inițializare legacy inutilă (recuperarea explicită păstrată), update SW cu reutilizare a activelor numai după verificare SHA-256. Nu se schimbă regulile sportive/economice, formatul sau istoria salvărilor. Benchmark local pe carieră de 50 sezoane: validare −53,3%, comandă standard −18,5%, compactă −7,1%, compresie Chromium −37,0%; update simulat −82,5% octeți față de inventarul complet. 180/180 funcționale, 4/4 statice, 62/62 restaurări, 189 comenzi identice pe 3 sezoane, 11/11 scenarii worker și 7/7 probe sloturi sintetice. Android fizic și PWA real rămân nevalidate; HTTP blocat. Fără APK, Drive nou sau publicare/merge. Vezi `docs/r25-10-6-release.md` și `docs/r25-10-6-qa/`.

---

# R25.10.5 — Advanced Final Audit & Validation

Candidat cumulativ nepublicat. Actualizări MFW integrate în Salvări și ajutor; markerul cache trebuie să corespundă semnăturii, reparația cache-ului neconfirmat reverifică toate activele. Fără schimbări în motor, economie sau formatul carierei. Probe noi: 176/176 funcționale, 4/4 statice, 62 stări din 18 arhive, 10 scenarii worker simulate, 192 geometrie UI + 24 dialog update, 5 gesturi tactile și 7 verificări de stocare cu cotă sintetică; 8 sezoane noi, inclusiv continuarea carierei mature până la 53. Android fizic, PWA real și quota reală rămân deschise (HTTP blocat); Drive nu este disponibil pentru carierele curente; AI extern persistent și investițiile autonome AI rămân incomplete. Fără publicare/merge; nu confunda auditul local cu certificarea distribuției. Vezi `docs/r25-10-5-release.md`, `docs/r25-10-5-qa/`.

---

# R25.10.4.2 — MFW Brand Identity & Immersion

Candidat cumulativ nepublicat. Identitatea canonică MFW – Manager Football World apare în Start/Manage, antetele tuturor secțiunilor carierei și dialogurilor, tabela meciului, panourile fictive din stadion, etichetele modulelor reale și pictogramele/manifestul PWA. Branding vizibil și discret, fără stimuli ascunși, panouri redundante, reclame interstițiale sau tracking. Păstrează identitatea cluburilor, UI compact, opt teme, RO/EN, șase monede, trei sloturi, Campus, regulile User–AI și formatele salvărilor. Retuș de geometrie la tabela meciului pe landscape scund și eticheta globală a temei. Nu modifica motorul/economia pentru branding. Detalii și dovezi QA în [raport](r25-10-4-2-release.md) și `docs/r25-10-4-2-qa/`. Teste: `npm run test:brand`, `npm test`, `npm run pwa:generate`. Fără publicare/merge fără aprobare; următorul R25.10.5 Advanced Final Audit & Validation.

---

# R25.10.4.1 — UI/UX Polish & Economic Unification

Candidat cumulativ nepublicat. Înlocuiește prezentarea tehnică Advanced Modules din Manage Career, repară scrollul Market/Squad/Leagues/railuri, mută filtrele Lot/Piață în antet, folosește submeniuri retractabile pentru Club, pregătire, competiții și acțiunile lotului, compactează selectorul temelor. Registrele AI domestice trec automat la decontarea comună cu managerul, fără alocări anuale artificiale după markerul `unifiedFromDay`; soldurile/contractele/istoricul vechi rămân neschimbate. `mf-r25.10.4.1` refuzat de cititorii vechi. Exportă backup înainte de continuare. AI extern are proiecție, nu registru persistent; AI domestic nu are investiții autonome/fan events/sponsori dinamici. Nu prezenta economia globală complet persistentă drept finalizată. Păstrează toate mecanicile Advanced, cele 8 teme, RO/EN, șase monede, trei sloturi și Campus. Probe noi: 176/176 funcționale, 4/4 statice, 30/30 istorice, 33 comenzi identice cu baza înainte de migrare, 192 măsurători UI, 5 gesturi derulare, 5 verificări comenzi mutate, 8 sezoane în 2 cariere. Detalii: [raport](r25-10-4-1-release.md), `docs/r25-10-4-1-qa/`. Nu publica fără aprobare.

# Manager Football World — R25.10.4 Advanced Audit IV

**Candidat cumulativ nepublicat.** Audit economic pe baza R25.10.3.2: distribuție periodică după eșalon și număr de meciuri, costuri recurente ale dezvoltărilor, reducerea voluntară a nivelurilor fără rambursare, agenți liberi cu salariu redus pe post și rezervă de cumpărare AI domestic. Formulele sportive și prețurile/salariile negociate rămân neschimbate. Politica v3 se activează automat la limita sportivă sigură, fără anularea restanțelor sau rescrierea istoricului. Înveliș `mf-r25.10.4` după activare; versiunile vechi îl refuză explicit. Exportă copia înainte de prima continuare. Păstrează UI compact, 8 teme, RO/EN, șase monede, trei sloturi, toate mecanicile Advanced și documentația anterioară.

Rezultate efective: 172/172 funcționale, 4/4 statice, 30/30 restaurări istorice; 100 sezoane candidat în șase trasee, încă 10 repetate identic, 30 sezoane baseline. Proba BRA de recuperare stinge restanțele prin vânzări, înlocuiri ieftine și reducerea costurilor, fără garanție universală. Toate detaliile, limitele și comenzile sunt în [raportul R25.10.4](r25-10-4-release.md) și `docs/r25-10-4-qa/`. Teste noi: `npm run test:economy`, `npm run test:economy-browser`; `npm test` și `npm run pwa:generate` rămân obligatorii la modificări runtime. Nu reutiliza rezultate istorice drept probe noi. Nu publica fără aprobare.

# R25.10.3.2 — dezvoltarea și verificarea interfeței

Redesign implementat, candidat nepublicat pe R25.10.3.1. Componentele de prezentare sunt separate: `r25-start-workspace` pentru intrare și preferințe globale, `r25-manage-workspace` pentru administrare și `r25-ui-workspace` pentru meniurile laterale și subpagini. Integrarea rămâne în `r23-manager-ui.js`; motorul și schemele salvărilor nu necesită migrare pentru acest UI.

## Reguli de implementare

- Păstrează select-urile sursă și handler-ele existente. Proxy-urile tematice emit `input`/`change` numai pentru alegerea unei valori noi.
- Păstrează nodurile formularului și strămoșii care identifică tranzacțiile; gruparea vizuală a secțiunilor nu schimbă semantica comenzilor.
- Preferința `mf.interface.sidebar.v1` stochează numai `collapsed`/`expanded`. Implicit, lățimile de cel mult 900 px folosesc meniul restrâns; alegerea explicită are prioritate.
- Un context intern se deschide prin `MFWWorkspace.reveal` înaintea focusului sau dialogului, ca pagina care îl conține să fie accesibilă.
- Navigarea și filtrele păstrează cariera identică octet cu octet. Confirmările destructive sunt gestionate de handler-ele originale.
- Verifică Start și Administrare în RO/EN, cele opt teme și la 732×292, 844×390, 1366×768; păstrează toate cele șase valute și portrait rotation gate.

## Comenzi curente

```sh
npm run pwa:generate
npm test
npm run test:browser
npm run test:touch
```

`test:browser` este scenariul curent R25.10.3.2 pentru pickere globale, geometria Start/Administrare, meniurile principale și interioare și izolarea salvărilor. `test:touch` folosește emulare tactilă pentru navigare și derulare. Python Playwright și un executabil Chromium sunt necesare; indică locația browserului prin variabila `MF_CHROMIUM` când nu este disponibilă locația implicită. Nu modifica regulile testului pentru a ascunde un control inaccesibil sau depășirea viewport-ului.

`npm test` final, după `npm run pwa:generate`, a trecut **165/165** teste funcționale și **4/4** grupe statice; rezultatele sunt în `r25-10-3-2-qa/npm-test.log`. Raportul principal Chromium **156.0.8078.129** are **104 măsurători**, **14 verificări**, **0 erori de pagină** și confirmă lipsa modificărilor salvărilor la navigare. Probele finale de navigare au 10 grupe trecute, iar cele tactile 12, inclusiv reafișarea dialogului după selecția temporară a unui jucător de ieșire. Dovezile finale sunt în `r25-10-3-2-release.md` și `r25-10-3-2-qa/`; nu cumula rezultate istorice.

Fișierele runtime noi sunt incluse în inventarul PWA. `index.html` și `start.html` trebuie să rămână identice. După o schimbare runtime, generează inventarul înaintea verificării statice; aceasta verifică integritatea resurselor, nu funcționarea offline a unui PWA instalat.

QA folosește resurse injectate și stocare sintetică, cu rețeaua blocată. Nu pretinde test pe Android fizic, verificare Drive, cotă reală sau instalare/actualizare PWA offline. Schimbările sunt de prezentare; simulările economice și istorice se repetă numai pentru un risc concret introdus de cod. Fără publicare/merge și fără un nou prag de aprobare pentru continuarea lucrării autorizate.

---

# Manager Football World — R25.10.3.1 UI/UX Fix & Polish

Candidat nepublicat, la cererea proprietarului după capturile Android R25.10.2. Corectează suprapunerea Standings și fluxul de derulare Squad, retușează comenzile pre-match și introduce picker tematic compact în panoul carierei. Advanced este implicit în carierele noi; cele existente unificate se actualizează automat la limita sportivă sigură, fără debit/RNG/reset, fără rescrierea meciurilor începute; lumea la început de sezon. Administrarea/exportul înainte de joc sunt read-only; exportă o copie pentru compatibilitate înapoi. Motorul istoric și formatele sunt păstrate. 165/165 funcționale, 4/4 statice, 30/30 stări istorice, 129/129 măsurători browser, 4/4 probe tactile emulate. Nu confunda emularea cu testul Android fizic. Vezi `docs/r25-10-3-1-release.md` și `docs/r25-10-3-1-qa/`. Mentenanță, 10/10 milestone-uri originale, fără publicare/merge; Audit IV economic rămâne următorul după acceptarea UI/UX.

Reproducere: `npm test`, `npm run test:browser`, `npm run test:touch`. Instrucțiunile istorice de activare manuală sunt înlocuite de politica de mai sus în interfața curentă; rămân valabile în API-ul istoric pentru reproducerea testelor.

---

# Manager Football World — R25.10.3 Advanced Audit III

R25.10.3 — Advanced Audit III, candidat nepublicat. Reduce parcurgerile istoricului extern și copiile de navigare, optimizează măsurarea salvărilor, afișează dimensiunile celor trei sloturi și eliberează DOM/referințe la închiderea carierei. Formatele, codec-ul, economia și regulile sportive sunt neschimbate. 160/160 funcționale, 4/4 statice, 30/30 stări istorice, 32/32 geometrie în Chromium izolat; 20 salvări anuale identice, carieră candidat 30 sezoane. Restanțe S30: 32.567 EUR într-un singur traseu QA. HTTP localhost blocat; PWA, cota reală, Drive și dispozitive fizice nevalidate. Vezi `docs/r25-10-3-release.md` și `docs/r25-10-3-qa/`. 10/10 milestone-uri originale rămân neschimbate; fără merge/publicare fără acord explicit.

Reproducere: `npm test`, `npm run test:advanced-long`, `npm run test:browser` (fixture QA inclusă; Python Playwright + Chromium local). Vezi raportul pentru benchmark cu versiunea precedentă și reluarea până la sezonul 30.

Instrucțiunile de versiune de mai jos sunt istorice unde au fost înlocuite.

---

# R25.10.2 — Audit II

`npm test` și `npm run test:advanced-audit` pentru probele curente; `npm run test:browser` sau scriptul separat RO/EN. Vezi `docs/r25-10-2-release.md` pentru baseline, scenariile comparative și compatibilitate. `calibration:1` este marker per meci Advanced nou, nu selector de ediție. Salvările cu meci calibrat folosesc temporar `mf-r25.10.2`; nu forța restaurarea în versiunea veche. Repetă testele relevante și regenerarea cache-ului la modificări runtime. Fără publicare.

---

# R25.10.1 — audit post-Advanced

Rulează `npm test` și probele proporționale din `docs/r25-10-1-release.md`; `npm run test:browser` execută proba de audit (poate fi împărțită RO/EN cu `--language`). `npm run test:advanced-audit -- /cale/catre/MF-Football-World-R25.10-Repo-Complet.zip ROU 3` compară motorul exact anterior. Regenerarea cache după schimbări runtime: `npm run pwa:generate`. Arhivele istorice rămân separate. Nu modifica schema sau formulele economice în numele optimizării fără probe și o decizie documentată. Nu publica.

---

# R25.10 - integrare cumulativa, verificari actuale

```sh
npm test
npm run test:browser
node scripts/check-r25-10-integration-season.mjs AND 42 10 advanced
node scripts/check-r25-10-integration-season.mjs ROU 73 3 advanced
node scripts/check-r25-10-integration-season.mjs BRA 19 3 advanced
node scripts/check-r25-10-integration-season.mjs AND 42 10 basic
node scripts/check-r25-10-compatibility.mjs /cale/catre/arhive
```

Regenerarea inventarului offline: `npm run pwa:generate` dupa schimbari runtime. Probele si limitele sunt in `docs/r25-10-release.md`. Browserul necesita Playwright Python si Chromium local (optional `MF_CHROMIUM`). Cele 10 milestone-uri originale sunt implementate, fara publicare. Nu substitui verificari comerciale, pe dispozitive fizice, Drive sau calibrare economica prin aceste probe.

---

# Dezvoltare - verificari esentiale Basic actual

Valabil pentru motorul reconstruit, editia unificata `mf-r24.8.3` si versiunile care continua aceasta arhitectura. Documentatia anterioara este istorica si nu este o lista de conditii de aprobare.

## Flux curent - QA minimal

```sh
npm test
```

Pentru modificari de motor sau schimbari care pot afecta regulile si salvarea, ruleaza verificarea statica esentiala si cele 86 de teste functionale Basic. Pentru schimbari strict vizuale, foloseste controlul static si smoke UI. Pentru modificari doar in documentatie, nu relua verificarile runtime. La candidatul final, ruleaza o singura data `npm test`. Nu necesita istoricul Git, instalarea pachetelor npm sau Chromium. Node 22.16.0 este mediul verificat la aceasta livrare, nu o cerinta de aprobare. `npm run test:basic`, `test:unit` si `test:engine` sunt aceeasi suita; nu le rula consecutiv.

| Comanda | Cand se foloseste |
|---|---|
| `npm run check:static` | Patru grupe: pornirea Basic si ordinea modulelor, resurse locale actuale, sintaxa JavaScript, inventarul cache curent. Fiecare fisier este citit o singura data; fara asertiuni duplicate sau verificari ale politicilor vechi. |
| `npm test` | Pentru modificari de motor sau de salvare si pentru candidatul final: control static + 86 teste functionale actuale. |
| `npm run test:season` | Cand se schimba motorul, calendarul sau economia: un singur sezon natural al noului Basic implicit (AND, seed 2026), inclusiv transferuri, cupe si rollover. Alege tara relevanta cu `npm run test:season -- ROU`; doua sau mai multe tari doar daca schimbarea o justifica, de exemplu `npm run test:season -- AND CAN`. |
| `npm run test:browser` | Smoke UI pentru schimbari vizuale. In R24.11: fondare, previzualizare, preferinte, teme, persistenta si restaurare separata. Probele anterioare raman disponibile manual pentru modificarile relevante ale sectiunilor lor. Necesita Python Playwright si Chromium; `MF_CHROMIUM` poate indica executabilul. Nu certifica PWA pe telefon real. |
| `npm run pwa:generate` | Numai cand se modifica resurse runtime; actualizeaza inventarul de cache al aplicatiei existente. |

Proba optionala R24.10.8 (`docs/r24108-release.md`) este focalizata pe corectiile si rezumatele din patch; nu se ruleaza automat. Benchmarkul optional R24.10.7 (`docs/r24107-release.md`) este destinat numai modificarilor de performanta relevante, nu fluxului de rutina.

Nu repeta verificari deja executate pe acelasi runtime, nu insuma artificial asertiuni si nu compara automat cu arhive anterioare. Controlul cache-ului ramane o verificare statica rapida, necesara pentru pornirea versiunii actuale; nu este test PWA real. Pentru echilibrare, foloseste scenariile suplimentare doar in functie de modificarea concreta. Scriptul curent `scripts/check-r2483-long.mjs` permite cariere sintetice pe mai multe sezoane: `MFW_UNIFIED=1 node scripts/check-r2483-long.mjs /tmp/and.json AND 2026 10 calibrated active terms`. Nu este necesar un nou audit multianual la fiecare corectie de UI sau cod minor.

Nu rula automat suitele Master, Classic, Challenge, vechile simulari economice, migrarile istorice, suitele de compatibilitate cu arhive anterioare, matricele exhaustive de browser/PWA, Drive sau testele specifice vechiului motor. Fisierele si rapoartele lor raman ca istoric tehnic, nu ca obligatii curente. Lista veche de comenzi se afla in `docs/qa-archive/package-scripts-r2483.json`.

## Reguli de lucru

Pastreaza o singura editie Basic pentru carierele noi, opt teme gratuite si selectorul lor in meniul principal. Nu schimba formatul, cheile, identitatile sau progresul carierelor existente fara o decizie explicita. Nu declara teste neexecutate ca trecute. Verificarile tehnice sunt proportionale cu schimbarea, nu checklisturi suplimentare de aprobare. Cele doua puncte stabilite de proprietar raman economia/contractele AI si politica sanctiunilor. Aprobarea si publicarea raman decizia explicita a proprietarului.

Pentru R24.11.3, proba browser tintita a finantelor este `python scripts/check-r24-11-3-finance-isolated.py . /tmp/mfw-finance/browser.json`. Ruleaza numai pentru schimbari relevante ale regulilor/avertizarilor financiare; pastreaza testele compacte anterioare pentru schimbari generale de layout.

## R24.12.1 — verificări focalizate de informație

`npm run test:ui-info` verifică proiecțiile Acasă/Finanțe și Lot/Piață folosind sursa curentă și date sintetice. Nu verifică DOM, layout sau focus. `npm run test:browser` indică proba focalizată R24.12.1; raportează BLOCKED dacă executabilul lipsește. Livrarea curentă are 86 teste funcționale trecute și browser BLOCKED. Rapoartele vechi rămân istorice.


## R25.2 - Advanced Academy

`npm test` include 97 teste functionale curente (sase noi academy), plus 4 grupe statice. `npm run test:browser` executa proba academiei in Chromium local izolat; vezi `docs/r25-2-qa/`. Probele de rollover sunt incluse in suita curenta. Nu este necesara repetarea automata a testelor istorice.


## R25.3 - Training & Dynamics

`npm test` include 104 teste functionale curente (sapte noi dynamics), plus 4 grupe statice. `npm run test:browser` executa proba focalizata R25.3; dovezi in `docs/r25-3-qa/`. Roadmap original de 10 etape: `docs/advanced-roadmap.md`.


## R25.4 Advanced Tactics

Plan avansat optional, roluri de camp secundare efective si jurnal de interventie live. Documentatie: `docs/r25-4-release.md`; roadmap: `docs/advanced-roadmap.md`. Verificari: `npm test`, `npm run test:browser`; regenerare cache prin `npm run pwa:generate` la modificari runtime.


## R25.5 - Advanced Match Engine

`npm test` include 118 teste functionale curente (sapte noi pentru motor), plus 4 grupe statice. `npm run test:browser` executa proba focalizata R25.5; dovezi in `docs/r25-5-qa/`. Testul de sezon si probele comparate sunt incluse in suita functionala. Roadmap: `docs/advanced-roadmap.md`.

## R25.6 - Transfer & Contract System

`npm test` include 124 teste functionale curente (6 noi), plus 4 grupe statice. `npm run test:browser` executa proba focalizata R25.6; dovezi in `docs/r25-6-qa/`. Pentru rulare separata: `python3 scripts/check-r25-6-market-browser.py . /tmp/mfw-r256/browser.json --language en` (sau `ro`). Vezi `docs/r25-6-release.md` si roadmap-ul integral.


## R25.7 - Scouting Network

`npm test` include 132 teste functionale curente (opt noi pentru scouting) si 4 grupe statice. `npm run test:browser` executa proba focalizata R25.7; 210 masuratori de geometrie in Chromium local izolat, dovezi in `docs/r25-7-qa/`. Testul de sezon este inclus in suita functionala. Roadmap: `docs/advanced-roadmap.md`. Regenerare cache: `npm run pwa:generate` la modificari runtime.

## R25.8 - Football World

`npm test` include 140 teste functionale curente (opt noi) si 4 grupe statice. `npm run test:browser` executa proba focalizata R25.8, 210 masuratori in Chromium local izolat, dovezi in `docs/r25-8-qa/`. `node scripts/check-r25-8-world-season.mjs` verifica 10 sezoane naturale AND si toate piramidele externe, numai pentru schimbari relevante de lume/persistenta. Roadmap: `docs/advanced-roadmap.md`. Regenerare cache: `npm run pwa:generate` la modificari runtime.


## R25.9 - Club Development & Staff

`npm test` include 146 teste functionale curente (sase noi) si 4 grupe statice. `npm run test:browser` executa proba focalizata R25.9; se poate rula separat `python3 scripts/check-r25-9-club-browser.py . /tmp/mfw-r259/ro/browser.json --language ro` (sau en). Dovezi finale: 266 masuratori in doua rulari locale, `docs/r25-9-qa/`. Testul natural de sezon este inclus in suita functionala. Roadmap: `docs/advanced-roadmap.md`. Regenerare cache: `npm run pwa:generate` la modificari runtime.
