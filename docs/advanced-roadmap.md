# Manager Football World — Advanced Roadmap, R25.10.3.2

**Cele 10 milestone-uri originale rămân implementate.** R25.10.3.2 — **Advanced UI/UX Redesign** este mentenanța de interfață cerută de proprietar, implementată ca livrare cumulativă, candidat nepublicat. Nu este milestone 11 și nu schimbă ordinea, numele sau scopul celor zece etape din tabelul original de mai jos.

Start și Administrare sunt compacte; navigarea laterală globală și internă este retractabilă, cu preferință separată de salvări; selectorii globali pentru limbă, monedă și temă folosesc prezentarea jocului. Cele opt teme, RO/EN, șase monede, trei sloturi, landscape obligatoriu, desktop, artwork-ul Campus și politica Advanced implicit sunt păstrate. Interfața folosește motorul, economia și formatele existente.

Regresia funcțională de integrare are 165/165 teste trecute, iar raportul principal browser acoperă 104 măsurători, inclusiv matricea Start/Administrare și cele opt secțiuni ale carierei, cu verificarea conservării octeților salvării. Dovezile finale și limitele sunt în `docs/r25-10-3-2-release.md`. QA automatizat și emularea nu certifică dispozitivul Android fizic, Drive sau PWA offline.

Audit IV economic rămâne lucrarea de mentenanță economică deja identificată; acest redesign nu o declară realizată și nu introduce un checkpoint nou. Nu s-a publicat și nu s-a făcut merge. Istoricul roadmap-ului este păstrat integral mai jos.

---

# Manager Football World - Advanced Roadmap

Planul original de 10 milestone-uri, reconfirmat explicit de proprietar dupa R25.2. Acesta este planul curent si sursa de adevar pentru ordinea si denumirile etapelor Advanced. Documentele istorice raman neschimbate; denumirea istorica Personality & Dynamics este inlocuita de R25.3 Training & Dynamics.

| Versiune | Milestone | Stadiu dupa R25.10 |
|---|---|---|
| R25.1 | Player Development | Implementat, candidat nepublicat |
| R25.2 | Advanced Academy | Implementat, candidat nepublicat |
| R25.3 | Training & Dynamics | Implementat, candidat nepublicat |
| R25.4 | Advanced Tactics | Implementat, candidat nepublicat |
| R25.5 | Advanced Match Engine | Implementat, candidat nepublicat |
| R25.6 | Transfer & Contract System | Implementat, candidat nepublicat |
| R25.7 | Scouting Network | Implementat, candidat nepublicat |
| R25.8 | Football World | Implementat, candidat nepublicat |
| R25.9 | Club Development & Staff | Implementat, candidat nepublicat |
| R25.10 | Advanced Integration | Implementat, candidat nepublicat |

**Progres implementare: 10 din 10 milestone-uri (100% din numarul etapelor, nu estimare a volumului de lucru).**

Continua cumulativ pe ultima arhiva completa in acelasi joc si aceeasi cariera, fara selector de editie sau motor paralel. Pastreaza salvarea existenta, trei sloturi, export/restore JSON, codec local, opt teme, RO/EN, sase monede, offline, landscape obligatoriu, workspace desktop si Campus 3D Visual. Nu declara implementari fara dovezi. Nu elimina sau redenumi milestone-uri, nu introduce un checkpoint suplimentar si nu publica/merge fara acordul explicit al proprietarului. La fiecare livrare actualizeaza tabelul, documentatia, testele proportionale si arhiva completa. R25.10 Advanced Integration incheie cele zece etape originale. Progresul de 100% reprezinta etape implementate in scopul documentat, nu certificare comerciala, calibrare integrala sau aprobarea publicarii. Vezi `docs/r25-10-release.md` pentru dovezi si limite. Nicio etapa suplimentara nu este introdusa automat.


## Mentenanță după încheierea roadmap-ului

R25.10.1 este primul audit, optimizări și retușuri cerut de proprietar, nu milestone 11. Cele zece etape originale rămân neschimbate. Vezi `docs/r25-10-1-release.md` pentru defectul corectat, probe și limite deschise; candidat nepublicat.

R25.10.2 — Advanced Audit II, mentenanță: acoperire defensivă, diagnostic sportiv și economic, retușuri de dezvoltare și rezervă. Vezi `docs/r25-10-2-release.md`. Nu este milestone suplimentar; 10/10 rămân implementate, candidat nepublicat.


R25.10.3 — Advanced Audit III: performanță, stocare, memorie și carieră de 30 sezoane. Vezi `docs/r25-10-3-release.md`. Mentenanță, 10/10 milestone-uri neschimbate, nepublicat. Riscul economic și testarea reală PWA/Drive rămân deschise.

R25.10.3.1 — UI/UX Fix & Polish, solicitată după capturile Android: corecții de layout și derulare, pickere compacte, Advanced implicit la fondare și activare automată sigură în carierele unificate existente. Nu adaugă un milestone. Vezi `docs/r25-10-3-1-release.md`. Candidat nepublicat; urmează Audit IV economic după acceptarea corecțiilor pe telefon.


### R25.10.4 — Advanced Audit IV, economie și sustenabilitate

Implementat, candidat nepublicat pe R25.10.3.2. Politică economică datată, întreținere și redresare, AI domestic prudent, simulări comparative și regresie UI. 172/172 teste; limite de distribuție/validare fizică rămase. Vezi [raport](r25-10-4-release.md). Cele zece milestone-uri Advanced originale nu se schimbă. R25.10.5 propus pentru audit final și validare de distribuție.


## R25.10.4.1 — retuș UI/UX și unificare economică domestică

Candidat cumulativ nepublicat. Înlocuiește prezentarea tehnică Advanced Modules din Manage Career, repară scrollul Market/Squad/Leagues/railuri, mută filtrele Lot/Piață în antet, folosește submeniuri retractabile pentru Club, pregătire, competiții și acțiunile lotului, compactează selectorul temelor. Registrele AI domestice trec automat la decontarea comună cu managerul, fără alocări anuale artificiale după markerul `unifiedFromDay`; soldurile/contractele/istoricul vechi rămân neschimbate. `mf-r25.10.4.1` refuzat de cititorii vechi. Exportă backup înainte de continuare. AI extern are proiecție, nu registru persistent; AI domestic nu are investiții autonome/fan events/sponsori dinamici. Nu prezenta economia globală complet persistentă drept finalizată. Păstrează toate mecanicile Advanced, cele 8 teme, RO/EN, șase monede, trei sloturi și Campus. Probe noi: 176/176 funcționale, 4/4 statice, 30/30 istorice, 33 comenzi identice cu baza înainte de migrare, 192 măsurători UI, 5 gesturi derulare, 5 verificări comenzi mutate, 8 sezoane în 2 cariere. Detalii: [raport](r25-10-4-1-release.md), `docs/r25-10-4-1-qa/`. Nu publica fără aprobare.


Etapă de mentenanță, nu milestone nou. Economie externă complet persistentă, hardware Android și PWA/Drive rămân de validat; R25.10.5 rămâne auditul final.


## R25.10.4.2 — identitate de brand

Mentenanță de prezentare, nu milestone Advanced nou. MFW – Manager Football World devine identitatea vizibilă consecventă în joc. Se păstrează cele zece etape originale, motorul, economia și salvările. Vezi [raportul R25.10.4.2](r25-10-4-2-release.md). Următoarea etapă: R25.10.5 – Advanced Final Audit & Validation.


### R25.10.5 — Advanced Final Audit & Validation

Candidat cumulativ nepublicat. Actualizări MFW integrate în Salvări și ajutor; markerul cache trebuie să corespundă semnăturii, reparația cache-ului neconfirmat reverifică toate activele. Fără schimbări în motor, economie sau formatul carierei. Probe noi: 176/176 funcționale, 4/4 statice, 62 stări din 18 arhive, 10 scenarii worker simulate, 192 geometrie UI + 24 dialog update, 5 gesturi tactile și 7 verificări de stocare cu cotă sintetică; 8 sezoane noi, inclusiv continuarea carierei mature până la 53. Android fizic, PWA real și quota reală rămân deschise (HTTP blocat); Drive nu este disponibil pentru carierele curente; AI extern persistent și investițiile autonome AI rămân incomplete. Fără publicare/merge; nu confunda auditul local cu certificarea distribuției. Vezi `docs/r25-10-5-release.md`, `docs/r25-10-5-qa/`.



## R25.10.6 — Release Candidate & Performance

Mentenanță și optimizare, nu milestone Advanced original nou. Candidat cumulativ nepublicat. Optimizări runtime web comun PWA/Android/desktop: validator istoric cu index temporar, proiecții validate pe copie și reutilizate numai pe durata afișării, formatatoare monetare reutilizate, codec Base64 nativ cu fallback și octeți identici, boot fără inițializare legacy inutilă (recuperarea explicită păstrată), update SW cu reutilizare a activelor numai după verificare SHA-256. Nu se schimbă regulile sportive/economice, formatul sau istoria salvărilor. Benchmark local pe carieră de 50 sezoane: validare −53,3%, comandă standard −18,5%, compactă −7,1%, compresie Chromium −37,0%; update simulat −82,5% octeți față de inventarul complet. 180/180 funcționale, 4/4 statice, 62/62 restaurări, 189 comenzi identice pe 3 sezoane, 11/11 scenarii worker și 7/7 probe sloturi sintetice. Android fizic și PWA real rămân nevalidate; HTTP blocat. Fără APK, Drive nou sau publicare/merge. Vezi `docs/r25-10-6-release.md` și `docs/r25-10-6-qa/`.


## R25.10.7 — Adaptive UI/UX & Platform Optimization

Mentenanță de prezentare, nu milestone Advanced original nou. Candidat cumulativ nepublicat, baza exactă R25.10.6. Politică de prezentare separată mobil/tabletă/desktop, selectată după dimensiunile CSS și pointerul principal, nu după user-agent. Pe mobil: navigare retractată implicit, filtre compacte, profil complet la cerere; preferințele manuale memorate au prioritate. Pe desktop suficient de mare: context selectabil în Lot/Piață, buget și registru plus prognoză, rezumat Club și secțiune selectată, clasament și obiectiv, scor și statistici/evenimente, gestionarea și stocarea carierei. Start pe desktop larg are cele 3 sloturi alăturate. Niciun formular duplicat și nicio modificare la motorul sportiv/economic, codec sau formatul carierei. Redimensionarea nu scrie în sloturi. Se păstrează landscape, 8 teme, RO/EN, 6 monede, 3 sloturi, Campus, branding MFW și optimizările anterioare. Detalii și dovezi: `docs/r25-10-7-release.md`, `docs/r25-10-7-qa/`. Teste: `npm test`, `npm run test:adaptive-ui`, `npm run test:adaptive-smoke`. Scouting comparativ dedicat, editor tactic cu panouri noi și profil dual Academy nu sunt implementate distinct în această etapă; funcțiile existente sunt păstrate. Android fizic și instalarea PWA reală rămân de validat; fără APK/Drive nou sau publicare/merge. Următoarea etapă: R25.10.8 — Device Acceptance & Launch Polish.


## R25.10.8 — Device Acceptance & Launch Polish

Candidat cumulativ nepublicat pe R25.10.7. Dialog MFW vizibil la refuz/pierderea writer lock-ului, export read-only al copiei confirmate deschise; lease verificat la revenire/pageshow, eliberat la plecare non-persisted în runtime-ul curent; comparație raw la revenirea carierei, refuz comenzi stale; verificări automate PWA deduplicate la 5 minute, manual disponibil; resize comasat și fără rescrieri inutile. Motor, economie, codec și format identice cu baza. 182/182 funcționale, 4/4 statice, 32/32 restaurări, 11/11 worker simulat, 14 grupe lifecycle, 48 geometrii dialog lock, 24 update, 36 smoke adaptiv, 5 zone scroll, 6 sesiuni CPU throttle 4x. Android fizic și PWA real rămân de validat; HTTP blocat. Protocol D01–D09 și probe în `docs/r25-10-8-release.md`, `docs/r25-10-8-qa/`. Nu declara certificare comercială; fără publicare/merge, APK/Drive nou. Următoarea acțiune este acceptarea pe dispozitive/staging.




## R25.10.9 — Aprofundarea gameplay-ului

Candidat cumulativ nepublicat pe R25.10.8. Meci 2D cu poziții calculate, posesie între intervale, 90 de intervale sportive, unul pe minut, până la 3–5 acțiuni/interval în funcție de tempo, pase/dribling/șut dependente de spațiu și atribute; vizualizare Canvas din jurnalul motorului. Live 5′, highlights, pauză, 1/2/4×, focus, Auto voluntar cu oprire la pauză/suspendare/decizie, simulare completă campionat/cupă pe același motor. Formații modificabile în meci, patru sarcini individuale, AI reacționează la 15/30/45/60/75 și schimbă jucători la 45/60/75. Marker `matchEvolution:1`, `mf-r25.10.9`: activare automată la limite sigure, jocuri vechi în curs păstrate, vechiul reader refuză noul format; backup înaintea continuării. 186/186 funcționale, 4/4 statice, 48/48 restaurări, 32 comparații deterministe, 1.024 simulări controlate, 15/15 grupe browser, 16/16 geometrii, 11/11 worker VM. Motor 2D discret, nu fizică continuă; cost suplimentar măsurat, Android/PWA real nevalidate. Detalii și dovezi `docs/r25-10-9-release.md`, `docs/r25-10-9-qa/`. Nu publica/merge fără aprobare. Următoarea aprofundare propusă R25.10.10.

Propunere de continuare, distinctă de cele zece milestone-uri originale: R25.10.10 dezvoltare/antrenament/dinamică; R25.10.11 academie; R25.10.12 transferuri/scouting; R25.10.13 lume/economie/staff; R25.10.14 integrare și echilibrare. Vezi `r25-10-8-gameplay-audit.md` și `r25-10-9-release.md`.


# R25.10.10 — Player Development, Training & Dynamics Evolution

Candidat cumulativ nepublicat pe R25.10.9. Program săptămânal repetitiv (șase sesiuni), tehnică/decizii/calm persistente, ritm/încărcare/minute recente, discuții cu cooldown 14 zile, dezvoltare pe vârstă și potențial, pregătire aplicată în motorul spațial și risc de accidentare. Marker `squad.trainingEvolution.version:1`, format `mf-r25.10.10`, migrare automată sigură, meciuri vechi păstrate. 192/192 funcționale, 4/4 statice, 52/52 restaurări, 512 simulări, 32 comparații full/live identice, 6 probe browser, 16 geometrii, 11 worker VM. AI are proiecție de pregătire, nu planificare autonomă persistentă; Android/PWA real nevalidate. Vezi `docs/r25-10-10-release.md` și `docs/r25-10-10-qa/`. Exportă backup înainte de migrare. Nu publica/merge fără aprobare. Livrează întotdeauna ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo (păstrează HANDOVER.md). Următoarea etapă R25.10.11 — Academy & Youth Football Evolution.

---


# R25.10.11 — Academy & Youth Football Evolution

Candidat cumulativ nepublicat pe R25.10.10. Academii domestice persistente cu 18 juniori, campionat U20 automat 11 contra 11 în eșalonul activ pe motorul spațial comun, RNG separat, selecție performanță/rotație, cinci planuri individuale, XP și progres limitat de potențial, statistici și istoric. Promovare manager cu identitate și pregătire păstrate, juniori AI integrați în seniori și contracte reale la retragerea seniorilor. Marker `academyEvolution.version:1`, format `mf-r25.10.11`, migrare la limită sigură de campionat, fără rescrierea rezultatelor. 197/197 funcționale, 4/4 statice, 56/56 restaurări din 14 arhive, 3 migrări, 528 meciuri U20 în 5 sezoane și 113 promovări AI, 8 grupe browser, 48 geometrii, 11 worker VM. Cost de simulare și stocare suplimentar măsurat; numai eșalonul activ dispută U20, fără redare live juniori sau ligi externe persistente. Android/PWA real nevalidate. Vezi `docs/r25-10-11-release.md` și `docs/r25-10-11-qa/`. Exportă backup înainte de migrare. Nu publica/merge fără aprobare. Livrează întotdeauna ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo (păstrează HANDOVER.md). Următoarea etapă R25.10.12 — Transfer Market & Scouting Evolution.

---

