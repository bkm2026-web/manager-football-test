# MFW Basic 1.2 — audit de acceptanta R24.7A

Audit al tuturor celor 46 criterii B01–B46 din `mfw-basic-acceptance*.md`.
Nu modifica standardul si nu declara acceptanta produsului. D = demonstrat in probele mentionate, in limitele mecanismelor Basic curente; P = partial, cu lipsuri; N = nevalidat. D nu inseamna garantie universala. Cele 12 criterii O01–O12 sunt in afara lansarii single-player si raman nevalidate; multiplayer nu este implementat.

| ID | Stare | Dovezi si limite |
|---|---|---|
| B01 | D | r246: creare cu toate dependentele in 79 asociatii; r242b: calendar 174 divizii. |
| B02 | D | r242a: comenzi deterministe, respingeri, RNG si paritate; r247: query fara mutatie. |
| B03 | D | r242b: 12 seed-uri, rapid/pas/perioada; r247: Club Basic, efecte sportive, bani, suporteri identice in fixture. |
| B04 | D | r242b: incidente, faze fixe, eliminari si interventii, 240 meciuri; nu calibrare reala. |
| B05 | P | Eligibilitate si sanctiuni pe competitii testate; resetarea la rollover Market Basic si limita pe categorie de post sunt provizorii. |
| B06 | P | r243b/r246: dezvoltare, potential, recuperare; antrenamentul atributelor nu ruleaza in cupe. |
| B07 | D | r243b/r244/r246: expirare, inlocuire, junior, lot fix 18; nu academie separata. |
| B08 | P | r244: toate patru tranzactiile, doua contraparti, revenire imprumut; imprumut reciproc si inlocuire pe post, piata limitata la divizia activa. |
| B09 | D | r244/r242a/r247: explorare fara scriere/RNG, respingere si retry. |
| B10 | D | r245: cupa nationala, calendar, calificari conform regulilor existente; cupe internationale controlate. Formatul cupei de 8 este o simplificare. |
| B11 | P | Istoric si promovari/retrogradari nationale testate; in strainatate doar prima liga, fara piramida dinamica completa. |
| B12 | P | Identitate cluburi si loturi proiectate, transferuri in asociatia proprie; fara ecosistem global AI persistent complet. |
| B13 | D | r243a/r243b/r244/r246: registru reconciliat, cost/venit unic; r247: lant de transfer cu contraparte. |
| B14 | P | Restante salariale, blocare achizitii, redresare testate; soldul creste chiar la rezultate slabe in strategii pasive; necesara calibrare. |
| B15 | D | r247: fixture seed 1 cu pensionare pregatita, academia nivel 3, junior MID y1, 720 minute, crestere atribut, vanzare 5040 EUR, ID/statistici si sold reconciliate. |
| B16 | P | r246: investitii/academie/suporteri/bilete; r247: cariere naturale cu promovare si crestere club; mai multe strategii viabile inca nevalidate. |
| B17 | P | Opt-in explicit si paritate la refactorizari; actualizare VM, restaurare locala; update real in meci/PWA nevalidat. |
| B18 | P | Sloturi, conflict comparatie raw, restart/export/import, quota simulata si retry; nu locking atomic intre procese browser reale. |
| B19 | P | r247 Chromium: cinci taburi, Your journey unic, limba din meniu; export rapid ramane in footer, nu audit complet tuturor ecranelor. |
| B20 | N | CI integral, HTTPS/PWA reala, telefon fizic, Drive nevalidate. CacheStorage VM si Chromium injectat nu substituie. |
| B21 | P | Checkpoint 1/5/10/25 sezoane, integritate, calendar si reconciliere; cresterea salvarilor si quota cu mai multe sloturi necesita decizie. |
| B22 | N | Fara sesiuni noi cu jucatori reali si date de revenire. |
| B23 | P | Profiluri si ID comune, scouting estimativ; nu toate profilurile externe au istoric autoritar complet. |
| B24 | D | r244: imprumut, liber, identitate, retragere; r242a/r246: restart/slot; r247: junior vandut cu istoric. In limitele lotului fix. |
| B25 | P | Calendar si scadente testate; contracte la rollover, reguli de inscriere simplificate. |
| B26 | P | Formate si versiuni de cariera; nu doua seturi generice configurabile integral. |
| B27 | P | r241: formatii; r247: 2000 meciuri cu loturi egale si toate perechile de formatii; fara varietatea profilurilor, tacticilor si calibrare necesara. |
| B28 | P | Moral, energie si coeziune reale, fara bonus de vizita; capitan/leadership neimplementat. |
| B29 | P | Match are analiza adversar, raport, comparatie interventii si avertisment de cauzalitate; estimarile si rapoartele nu sunt complet unificate. |
| B30 | P | Watchlist persistenta si potential estimat; nu rapoarte istorice de scouting datate si oferte cu expirare proprie. |
| B31 | D | r244/r242a: tranzactii locale, revizii, esec la commit, retry si revenire imprumut; nu atomicitate distribuita. |
| B32 | P | Loturile AI domestice si fonduri de transfer persistente; fara transferuri autonome AI-AI si economie/infrastructura globala. |
| B33 | P | r245: explorer determinist, arhive; proiectiile externe nu sunt simulare integrala. |
| B34 | P | Recomandare XI existenta; r247: recomandare antrenament aplicata explicit, override manual si fara cheltuieli; nu delegare persistenta configurabila. |
| B35 | P | r247: briefing contextual, ID-uri stabile, scadente, mesaje de accidentare, contract, fereastra, cupa; nu inbox persistent cu read/unread, expirare a ofertelor sau deep-link la fiecare profil. |
| B36 | P | Obiectiv promovare/titlu in Your journey, suporteri/reactii, restante; fara demitere; obiective si consecinte insuficient calibrate. |
| B37 | D | r246: toate investitiile, debit unic, efecte stadion/academie/staff/medical/scouting; r247: lant complet. |
| B38 | P | r242a/r246/r247: conflicte/rollback/retry locale, formate valide, update VM; doua file reale/upgrade PWA nevalidate. |
| B39 | P | Traduceri RO/EN, static si UI 390 px, preferinte nu modifica salvarea; dispozitive fizice si bugete performanta restante. |
| B40 | P | Laborator 2000 meciuri si cariere naturale cu strategii documentate; echilibrare, exploatari si feedback uman restante. |
| B41 | D | r242a/r247: aceleasi comenzi/proiectii in Node si VM browser-global, r246: paritate byte Chromium izolat; module sportive neschimbate byte fata de baza. |
| B42 | P | Mandate, worldId, context si ref-uri scoped in fixture; motorul efectiv autorizeaza inca numai fondatorul clubului propriu. |
| B43 | D | r242a/r247: comanda repetata imediat, conflict revizie, payload, esec la scriere si retry fara efect partial; deduplicare locala in sesiune, nu durabila pe server. |
| B44 | D | r242a: fixture cu doua planuri explicite, rezultat determinist, finalizare unica; calendar sportiv; nu sesiune online. |
| B45 | P | Public/owner si briefing refuzat altor actori, query detasat; UI locala poate citi salvarea completa, nu secretizare online sau toate vizualizarile publice. |
| B46 | P | Sloturi locale si formate neschimbate, compatibilitate si update VM; offline PWA fizic nevalidat; importul competitiv online nu exista. |

## Prioritati pentru inchiderea Basic

1. Stocare si persistenta: test quota cu trei cariere lungi, strategie de stocare extensibila (de evaluat IndexedDB si snapshot-uri versionate), migrare explicita si readback; pastrarea tuturor ID-urilor si exportului. Fara reset fortat.
2. Echilibru sportiv si economic: strategii comparabile pe aceleasi tari/seed-uri, loturi cu atribute diferite, contracte/investitii/transferuri, analiza costurilor recurente, venituri si progresie. Nu ajustam scoruri pentru retentie; nu introducem taxe sau credite doar pentru a absorbi bani.
3. Completari Basic: capitan/leadership minimal, delegare persistenta cu opt-out, obiective si informari cu termene/stare; lot variabil si transferuri/imprumuturi mai firesti, continuitate minima AI. Delimitarea Basic fata de Advanced trebuie confirmata de proprietar pe matrice, nu redusa tacit.
4. Acceptanta: CI Node 24, Git migrations, PWA reala, dispozitive fizice, feedback voluntar si parcursuri ale utilizatorilor. Gate multiplayer O01–O12 separat inaintea oricarui pilot online.
