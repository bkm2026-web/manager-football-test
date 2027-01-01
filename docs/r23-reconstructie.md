# Manager Football World — R23.0
## Resetarea motorului și a priorităților de produs

**Decizie de produs:** păstrăm jocul, universul fotbalistic și identitatea lui; refacem motorul de la zero, folosind numai mecanismele care susțin fotbalul și experiența managerului. Acceptăm reducerea funcționalităților, chiar dacă au fost costisitoare de construit, pentru o experiență mai plăcută și o dorință autentică de revenire.

**Stadiu:** inventar de surse și proiectare, nu motor nou implementat. Nicio publicare. Toate propunerile de mai jos sunt decizii de proiectare pentru noua carieră, nu modificări deja active în R22.

## 1. Baza verificată

Arhiva proprietarului: `MF-Football-World-R22-complet.zip` (583 fișiere).

- SHA-256 arhivă: `d7a0b3c944292752d06cb3512bf4a6da358e85af9774a5c3deaf6a69cbfd044f`.
- SHA-256 motor real din arhivă, `js/engine.js`: `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`.
- Motor: 1.059.399 bytes, 7.361 linii, 1.052 declarații de funcții identificate textual la început de linie (nu număr complet de funcții JavaScript, nici metrică de performanță).
- `js/ui.js`: 929 linii. Navigarea `nav173`: 8 subsecțiuni Meci, 6 Echipă, 3 Piață, 13 Club. Există și Competiții, Joc, Mesaje, Ghid.
- `PHASE22`/`OPTIONS22`: 15 instrucțiuni tactice; `PRESETS22`: 9 profiluri. `TASK241`: 20 sarcini de delegare; `MF31_ECONOMY`: 5 profiluri economice (Original și patru politici moderne).
- R22 este documentat în `docs/r22-release.md` ca patch de localizare. Amprenta efectivă din arhivă diferă atât de cea istorică R20-C.1 consemnată în handover, cât și de candidatul FFP R20-F.8 din conversație. Nu presupunem proveniența exactă a acestor diferențe. Nu suprapunem arhivele QA R21-A–D.2 pe R22 și nu transferăm concluzii de gate între motoare.
- Verificare executată aici: `npm run check:static`, Node v22.16.0, 300/300 PASS, exit 0. Nu sunt teste de gameplay, browser sau dispozitiv.

## 2. Promisiunea jocului

**Echipa ta, deciziile tale, povestea ta.** Utilizatorul trebuie să vrea să afle dacă atacantul său tânăr va marca, dacă noua tactică va funcționa și dacă echipa va urca în clasament. Nu trebuie să rezolve contabilitate înainte de a avea voie să joace fotbal.

Bucla principală: **revii la carieră → vezi următorul adversar și situația echipei → alegi titularii și tactica → joci/intervii → înțelegi rezultatul → vezi clasamentul și evoluția jucătorilor → continui sau salvezi**.

Ecranul principal de revenire trebuie să răspundă imediat la trei întrebări: unde am rămas, ce urmează și ce merită să decid. O singură acțiune dominantă: Pregătește meciul / Joacă meciul / Continuă meciul. Acces direct la echipă și clasament. Nu impunem verificări financiare repetitive, recompense zilnice, streak-uri sau penalizări pentru absență. Cariera așteaptă utilizatorul; timpul de joc nu curge când nu joacă.

## 3. Inventarul decizional (23 grupe)

P = păstrăm valoarea și reconstruim doar ce este necesar; S = simplificăm mecanismul în sine; E = excludem din noul nucleu, fără ștergerea datelor istorice; A = amânăm până la dovada valorii sportive. Referințele sunt în fișierele R22, nu funcții deja scrise pentru R23. Acesta este un inventar pe sisteme de produs, nu audit exhaustiv al fiecărei funcții și fiecărui apelant.

| Sistem | Dovadă R22 | Decizie pentru motorul nou |
|---|---|---|
| 1. Carieră și univers | `PATHS171`, `newDraft171`, `WORLD`, catalog/ | P: cluburi, țări, identități, start cu echipă existentă/fondată. Configurare rapidă; nu cerem alegerea unei politici economice. |
| 2. Motor meci utilizator | `teamPower`, `startLive23`, `advanceLive23`, `finishLive23` | P: reconstruim rezolvarea fazelor, comentariu, scor și statistici din aceeași stare; intervenții cu efect numai ulterior. |
| 3. Simulare rapidă | `simMatch`, `s1FastSide`, `s1Commit` | S: agregare eficientă pentru AI și mod rapid al managerului, principii sportive comune, fără simulare vizuală inutilă la toate cluburile. |
| 4. Primul 11 și schimbări | `arrange22`, `ROLE22`, `tacticalXIHTML22`, `changesHTML23` | P: poziții, selecție, recomandare automată, rezerve, reguli de eligibilitate. |
| 5. Tactică | `PHASE22`, `PRESETS22`, `tacticalEffects22`, `matchup22` | S: formație, stil, intensitate și instrucțiuni explicabile; începem cu opțiunile care produc diferențe observabile. Restul nu se readaugă automat. |
| 6. Fotbaliști | `ATTRS`, `EX_NAMES`, `effOvr`, `ageAISquad` | P: identitate, posturi, puncte forte, potențial, vârstă, formă, accidentări/suspendări. Atributele contează în faze, nu doar în rating. |
| 7. Vestiar și presă | `dressing26`, `settleCareerMatch26`, `pressHTML28` | S: moral și evenimente relevante; E din MVP: ritualuri repetate, promisiuni și conferințe administrative fără efect clar. |
| 8. Antrenament și academie | `trainingProgress010`, `facilitySpecs`, `PATHS171.academy` | S: un obiectiv de dezvoltare, recuperare și juniori cu oportunități reale. Nu simulăm fiecare departament/ședință. |
| 9. Contracte și transferuri | `renew`, `marketSell`, `signingWage176`, `aiTransferScore009` | S: valoare, taxă, salariu, durată, rol; oferte simple și verificarea fondurilor. Identitate și proprietate unică; tranzacție integrală ori nimic. |
| 10. Scouting | secțiunea Scouting, `marketTable176` | S: căutare după nevoie sportivă și recomandări; incertitudine ușor de înțeles. |
| 11. Împrumuturi | `nav173.lot` (împrumuturi), `loanWages`, `TASK241.loan` | P/S: mecanism sportiv util, contract simplu; A până după transferurile de bază. |
| 12. Competiții | `advance`, `playRound`, `playCupRound`, `playEuroRound`, `items173` | P: calendar, rezultate, clasament, promovări, retrogradări, cupe și calificări. Respectăm regulile și identitățile, nu rescriem datele catalogului fără motiv. |
| 13. AI sportiv | `managerFor`, `aiRenew179`, `s1FastSide`, `s1Commit` | S: rotație, nevoi de lot, recrutare și dezvoltare; AI trebuie să concureze, nu să reproducă o administrație completă. |
| 14. Economie club utilizator | `account176`, `payrollRule176`, `projectedFinance`, `clubBudget173` | S radical: sold, venituri, salarii, cheltuieli de funcționare, transferuri și obligații. Un singur model și o singură vedere principală. |
| 15. Politici economice și FFP | `MF31_ECONOMY`, `mf015Capacity`, `q1NewCommitment` | E: cele patru politici moderne plus Original ca alegere economică separată în noua carieră, formule suprapuse de capacitate și sancțiuni complexe. Înlocuire cu o regulă explicabilă de accesibilitate; nu presupunem regulile R20-F.8 active în R22. |
| 16. Datorii, redresare, credite | `c1ProjectLoan`, `q2Review`, `recoveryApply27`, `settleRecovery27` | E: modelarea sectoarelor închise, restructurarea în multiple faze și creditele noi complexe. S: obligațiile existente rămân recunoscute; plan simplu de plată și restricții de noi angajamente când lipsesc fonduri. |
| 17. Economie AI | `settleAI`, `masterAIAnnualOperating21`, `masterAIAssets21` | S radical: buget de lot bazat pe nivel, venituri plauzibile și obligații; contabilizare coerentă a transferurilor. E: clonarea întregii administrații a clubului la fiecare AI. |
| 18. Staff | `STAFF`, `TASK241`, `masterStaffMarket21`, `masterSpecialistSeason21` | S: asistent, pregătire/medical, scouting ca suport cu efect sportiv; fără obligația de a completa roluri. E: piața individuală globală de specialiști, pensionări și progresia lor economică în noul nucleu. |
| 19. Delegare și mandat | `MODES241`, `mixed241`, `delegation241`, `governSnapshot7` | S: recomandări și automatizări pentru lot, antrenament, decizii repetitive. E: matricea de 20 de sarcini, alocări de roluri, limite și jurnale administrative detaliate din MVP. |
| 20. Sponsori, bilete, facilități | `nav173.club`, `facilitySpecs`, `stadiumCredit178` | S: venituri automate, infrastructură cu puține alegeri semnificative; E: microajustări repetitive ale biletelor și negocieri administrative obligatorii. |
| 21. Conducere, carieră, națională | `settleBoard25`, `nationalPlan26`, `nationalTournament` | S: obiectiv sezonier clar, reputație și oferte manageriale. A: selecționerul și administrarea sa până când cariera de club este solidă. |
| 22. Istorie și recompense | `ACH`, `legacyMatch27`, `legacyHTML27`, `seasonSummary`, `mf-global-rankings.js` | P: trofee, recorduri, generații de jucători, rivalități și rezultate memorabile. S: mai puține realizări, sportiv relevante. A: clasamente globale și rapoarte avansate. |
| 23. Shell, personalizare și date | `index.html`, `start.html`, `js/cloud-save.js`, `persistCareer`, `src/engine/save-codec.js`, `sw.js`, `js/world-editor.js`, `js/mf-i18n.js` | P: PWA, offline, RO/EN, cariere, export/import, identități, Drive, aliasuri și acces gratuit la sport. Editorul și personalizarea existente rămân compatibilitate de verificat; nu blocăm jocul principal în funcție de ele. Nu activăm monetizarea. |

## 4. Ce înseamnă economie simplă (propunere, nu implementare)

Un singur adevăr despre bani pentru clubul utilizatorului. Sold, venituri recurente și ocazionale, salariile convenite, cheltuieli generale, transferuri și plăți ale datoriilor existente. Încasările/cheltuielile se înregistrează la evenimente stabilite clar; bugetele de transfer și salarii sunt limite derivate, nu bani suplimentari. Fiecare transfer mută banii și jucătorul o singură dată. Nicio recapitalizare magică, nicio anulare retroactivă a contractelor sau datoriilor.

Managerul vede câți bani are, ce salarii plătește, dacă își permite oferta și ce consecințe are. Exemplu de refuz: „Oferta depășește bugetul disponibil după plata obligațiilor”; nu un scor financiar opac. Veniturile și bugetul se schimbă în funcție de rezultate, divizie și club. Un minim de siguranță pentru AI: loturi eligibile, angajamente plătibile, fără bani sau jucători duplicați. Nu impunem tuturor cluburilor să aibă opt specialiști. Nu definim procente universale de echilibru înainte de proba de gameplay.

## 5. Arhitectura și integrarea

Rescriere în același proiect, nu un joc paralel de tip F1. Noul motor nu va apela lanțurile financiare/administrative R22 ca sursă de adevăr. Module mici: `career` (stare și avansare), `players` (atribute/lot), `match` (faze/rezultate), `competition` (calendar și tabele), `market` (contracte/transferuri), `finance` (fluxuri simple), `ai` (decizii sportive), adaptor de persistență/interfață. Numele de module sunt propuse. UI și catalogul R22 se reutilizează unde ajută, nu prin copierea tuturor dependențelor. Randomness deterministă și comenzi validate înainte de modificare; rezultat și jurnal derivat din evenimente; stare salvată versionat.

**Prima secțiune verticală jucabilă:** în interiorul aplicației existente, club și lot din catalogul R22, primul 11, tactică, meci, schimbări, raport, efect asupra clasamentului și salvare/continuare. Fără piață economică completă, personal AI individual sau competiții suplimentare înainte de a demonstra această buclă. Cariera normală nu este înlocuită de o funcție nevalidată. În faza tranzitorie, carierele vechi rămân deschise în R22; candidatul nou folosește un spațiu de test explicit și nu suprascrie sloturi reale. Nu păstrăm două seturi de reguli ca scop permanent. Migrarea va fi explicită, reversibilă și cu backup; dacă nu poate păstra lotul, identitățile, contractele, progresul și datoriile, cariera veche rămâne accesibilă fără conversie. Nu schimbăm codec/chei/OAuth în această etapă.

## 6. Ordinea de lucru (înlocuiește backlogul economic)

| Etapă | Livrare și criteriu |
|---|---|
| R23.0 (acum) | Inventar de produs, bază R22 verificată, decizii explicite. Doar documentație. |
| R23.1 | Contract de stare și prima integrare: fluxul unui meci cu lotul R22, în aplicația existentă, cu salvare izolată. Nu alt HTML autonom. |
| R23.2 | Nucleu sportiv: meci, tactică, oboseală, schimbări și feedback; comparăm scenarii în care deciziile pot fi explicate. |
| R23.3 | Parcurs: lot, dezvoltare, clasament, sezon, continuitate și motive de revenire. |
| R23.4 | Piață și economie simplă: contracte, tranzacții, sold, obligații. AI financiar agregat. |
| R23.5 | Univers extins și AI sportiv: competițiile/cupe, reguli, promovări; staff și infrastructură doar unde au valoare. |
| R23.6 | Migrare controlată și validare pe dispozitive, offline/Drive, RO/EN, apoi decizie de release. |

La fiecare etapă, testăm doar comportamentele introduse și regresiile relevante, plus siguranța datelor. Nu reluăm simulări de 25 de ani pentru a regla detalii secundare; testele lungi revin doar pentru riscuri care afectează cariera.

## 7. Cum evaluăm experiența, nu doar codul

Probă propusă cu 8–12 persoane, noi și jucători existenți, pe dispozitive reale: încearcă o carieră fără ghidare, explică o decizie, joacă două-trei meciuri, închide jocul, revino și găsește imediat următoarea acțiune. Repere orientative: majoritatea ajung la primul meci în cel mult cinci minute, pot explica măcar o decizie sportivă și aleg voluntar să continue. Întrebăm ce i-a făcut să revină sau să se oprească; putem compara și timpul petrecut în administrație versus pregătirea echipei. Nu tratăm orele în joc, notificările sau menținerea forțată a sesiunii ca succes. Nu am măsurat încă aceste rezultate, nu există validare de retenție a R23.0.

**Regula de produs pentru fiecare funcționalitate:** dacă nu contribuie la decizie, feedback, competiție, atașament sau siguranța progresului, nu intră în noul motor. O funcționalitate scoasă se poate reintroduce numai dacă o nevoie de joc observată o justifică, nu fiindcă exista în R22.
