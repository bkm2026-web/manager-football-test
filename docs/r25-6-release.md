# R25.6 - Transfer & Contract System

Candidat nepublicat, baza integrala R25.5, SHA-256 `4cece681abaed9fd5d70e4b82365e7c8e89547b255283fd65d38f745854fc5e5`. Acelasi joc, aceeasi cariera, aceleasi zece milestone-uri; dezvoltare cumulativa. Nu se modifica motorul meciurilor, academia, antrenamentul, tactica sau rezultatele istorice.

## Mecanici implementate

- Activare explicita din piata, cand managementul lotului este permis si cariera unificata are Market Basic si termenii activi. Marcajul `marketAdvanced.version:1` pastreaza ziua activarii, indexul primei tranzactii supuse regulilor noi si istoricul prelungirilor. Activarea nu modifica bugetul, contractele existente, jucatorii sau RNG.
- Transfer permanent: managerul alege taxa la 85/90/95/100% din pretul afisat. Pragul minim acceptat de club este 85% de la 30 de ani, 95% pana la 23 de ani sau la OVR >=70 (daca nu intra in prima categorie), 90% in celelalte cazuri. Calculele folosesc numai varsta si OVR public, nu potentialul ascuns. La jucatorul liber taxa ramane zero, 100% din zero.
- Vanzare: propunerea managerului poate fi 100/105/110% din oferta de baza. Cumpărătorul accepta pana la 110% cand diferenta de OVR fata de inlocuitorul sau este cel putin 5 puncte, altfel 105%; bugetul disponibil AI poate reduce pragul. Sunt pastrate vanzarea cu inlocuitor si cea din surplus. Salariul inlocuitorului liber ramane fix in aceasta etapa.
- Semnarea unui contract permanent: 1-3 sezoane, inclusiv sezonul curent; salariul propus 90/95/100/105/110% din salariul de baza calculat anterior. Cererea minima este 110% pentru un sezon, 100% pentru doua, 90% pentru trei. Salariile se rotunjesc si raman intre 10 si 48 de unitati monetare interne la 30 de zile. Acceptarea compara sumele dupa rotunjire si plafonare; procentul nominal nu este singurul criteriu. Pretul si salariul negociate sunt afisate si pastrate in moneda jocului.
- Prelungiri individuale in tabul Contract: managerul alege dintre duratele care prelungesc efectiv acordul existent si propune un salariu. Oferta identifica ziua sportiva, jucatorul, varsta, OVR, expirarea si salariul precedent. Acordul acceptat schimba numai contractul si salariul si inregistreaza oferta, suma, durata, ziua, indexul tranzactiilor si termenii anteriori. In regimul avansat se dezactiveaza reinnoirea colectiva automata. Profilul afiseaza ultima prelungire negociata.
- Propunerile neacceptate, ofertele expirate, bugetul insuficient si termenii nevalizi nu debiteaza bani, nu modifica contractele, nu consuma o tranzactie si nu schimba salvarea. Interfata arata cauza in profil si pastreaza selectiile la refuz; managerul poate ajusta oferta. Refuzul este determinist, nu un dialog cu agenti si nu foloseste RNG.
- Taxa acceptata este cea inscrisa o singura data in registrul financiar; soldul clubului contraparte primeste suma corespunzatoare. Salariul acceptat intra in mecanismul existent de plata periodica, nu este debitat anticipat. Sunt pastrate limitele lotului, regulile de inscriere, ferestrele, eligibilitatea, avertismentul de rezerva, regula revanzarii si bugetul AI. Imprumuturile pastreaza termenii anteriori; nu sunt renegociate.
- Istoricul pietei indica tranzactiile negociate si termenii contractuali; interfata RO/EN foloseste controalele existente din profil. Ofertele si calculele de consultare nu scriu in salvare.

## Persistenta si compatibilitate

Comanda `market-advanced-enable` adauga schema `marketAdvanced` si formatul exterior `mf-r25.6`; tranzactiile permanente noi pastreaza `negotiation:{version:1,feePercent,wagePercent}`. Pentru vanzare `wagePercent` este null; taxa efectiva este in `amount`, salariul si expirarea in `terms`. Prelungirile au propriul jurnal versionat prin markerul pietei. Validatorul verifica data activarii, pozitia in istoric, procentele, pretul/salariul calculat, relatia cu registrele existente, oferta datata si coerenta contractelor active cu acordurile aplicabile. Nu este o semnatura criptografica sau un sistem antifrauda online.

Salvari anterioare raman citibile fara activare automata si fara rescrierea tranzactiilor vechi. Au fost probate formatele standard si compact, pastrarea byte-for-byte a unei salvari R25.5, activarea prin sesiunea locala si restaurarea. R25.5 nu citeste formatul nou; exporta o copie inainte de activare pentru revenire. Nu sterge datele site-ului. Se pastreaza cele trei sloturi, export/restore JSON si codec-ul local. Cache-ul PWA a fost regenerat pentru R25.6; instalarea PWA si Drive nu au fost testate.

## Dovezi

- `npm test`: 124/124 teste functionale curente (6 noi), 4/4 grupe statice; 63 resurse in inventarul cache. Log `docs/r25-6-qa/npm-test.log`.
- Testele noi acopera activarea, salvarea veche, sesiunea locala compacta, cumpararea, semnarea liberului, vanzarea, salariul fix al inlocuitorului, imprumutul de intrare, refuzurile atomice, ofertele expirate, prelungirile, respingerea datelor nevalide si continuarea naturala. AND seed 42: 16 meciuri de campionat, o cupa, 12 inregistrari de plata, sezonul 2; salariul si durata negociate au ramas corecte, iar o prelungire a ajuns pana in sezonul 4.
- `npm run test:browser`: proba focalizata R25.6, Chromium local, 8 grupe de verificari, 105 masuratori de geometrie (3 controale x 35 configuratii), RO/EN, 8 teme, 732x292, 844x390 si 1366x768. Activare, refuz afisat fara scriere, achizitie reala, prelungire reala, istoric, inchidere/redeschidere si zero erori JavaScript observate. Raport JSON, log si capturi in `docs/r25-6-qa/`. Testul complet final a iesit cu cod 0. Prima rulare integrala a atins limita de timp a mediului; proba finala optimizata a trecut. Verificarile repetitive de geometrie folosesc click-uri DOM native, nu sunt testare tactila manuala. Scriptul accepta si `--language ro` / `--language en` pentru rulare separata.
- Proba Chromium foloseste localStorage sintetic, resurse locale injectate si retea blocata; exclude stabilitatea externa, Drive si cloud-save. Nu dovedeste instalarea PWA, functionarea pe telefoane fizice, conformitatea de accesibilitate sau performanta in toate tarile si carierele lungi.

## Decizii si limite

Pragurile de acceptare, procentele, intervalul salarial si politica duratelor sunt o extensie initiala, transparenta si determinista, aleasa pentru acest milestone. Nu au fost calibrate economic multianual. Nu sunt implementate agenti, bonusuri la semnatura, clauze, rate de plata, salarii negociabile pentru inlocuitorul din vanzarea combinata, transferuri internationale extinse, licitatii intre mai multe cluburi, negocieri asincrone sau un sistem nou de contracte autonome AI. Oferta poate fi acceptata ori refuzata imediat; nu exista contraoferta persistenta in mai multe runde. AI continua sa foloseasca schimburile si conturile deja existente. R25.7 Scouting Network este urmatorul milestone; nu a fost anticipat. Nicio publicare, merge sau modificare a datelor reale ale utilizatorilor.

# Manager Football World - Advanced Roadmap

Planul original de 10 milestone-uri, reconfirmat explicit de proprietar dupa R25.2. Acesta este planul curent si sursa de adevar pentru ordinea si denumirile etapelor Advanced. Documentele istorice raman neschimbate; denumirea istorica Personality & Dynamics este inlocuita de R25.3 Training & Dynamics.

| Versiune | Milestone | Stadiu dupa R25.6 |
|---|---|---|
| R25.1 | Player Development | Implementat, candidat nepublicat |
| R25.2 | Advanced Academy | Implementat, candidat nepublicat |
| R25.3 | Training & Dynamics | Implementat, candidat nepublicat |
| R25.4 | Advanced Tactics | Implementat, candidat nepublicat |
| R25.5 | Advanced Match Engine | Implementat, candidat nepublicat |
| R25.6 | Transfer & Contract System | Implementat, candidat nepublicat |
| R25.7 | Scouting Network | Urmatorul |
| R25.8 | Football World | Planificat |
| R25.9 | Club Development & Staff | Planificat |
| R25.10 | Advanced Integration | Planificat |

**Progres implementare: 6 din 10 milestone-uri (60% din numarul etapelor, nu estimare a volumului de lucru).**

Continua cumulativ pe ultima arhiva completa in acelasi joc si aceeasi cariera, fara selector de editie sau motor paralel. Pastreaza salvarea existenta, trei sloturi, export/restore JSON, codec local, opt teme, RO/EN, sase monede, offline, landscape obligatoriu, workspace desktop si Campus 3D Visual. Nu declara implementari fara dovezi. Nu elimina sau redenumi milestone-uri, nu introduce un checkpoint suplimentar si nu publica/merge fara acordul explicit al proprietarului. La fiecare livrare actualizeaza tabelul, documentatia, testele proportionale si arhiva completa. R25.7 Scouting Network este etapa urmatoare; pastreaza toate mecanicile R25.1-R25.6, inclusiv motorul versionat, jurnalul, negocierile, contractele si registrul financiar.
