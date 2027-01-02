# MFW RPG · Football Dynasty

**Roadmap de produs · Test · Ediția 4**

Punct de plecare — [BAL-07](bal-07.md), versiunea `r25.10.36-bal07`.

Pornești cu un club dintr-o comună, alegi oamenii în care ai încredere și hotărăști ce construiești cu primii bani. Peste generații, un junior format de tine poate conduce echipa într-o finală continentală sau poate reveni ca antrenor la academia care l-a lansat.

[BAL-08](bal-08.md) măsoară prima promovare din D5. [DEV-01](dev-01.md) definește progresul managerului și predarea clubului. [DEV-02](dev-02.md) aduce recomandările staffului în carierele compatibile pe Test. [DEV-03](dev-03.md) compară investițiile campusului. [DEV-04](dev-04.md) leagă locurile pentru parteneri de încasările stadionului. [DEV-05](dev-05.md) introduce abonamentele și parteneriatele comunității. [DEV-06](dev-06.md) reunește proiectele și bilanțurile anuale. [DEV-07](dev-07.md) adaugă finanțarea proiectelor. [DEV-08](dev-08.md) adaugă relații, presă, memorie și succesiune. [BAL-08b](bal-08b.md) compară zece sezoane până la D1, inclusiv investițiile delegate. [BAL-08c](bal-08c.md) adaptează transferurile și investițiile delegate după promovare. [BAL-08d](bal-08d.md) recalibrează forța ligilor intermediare. [BAL-09](bal-09.md) urmărește [primul deceniu în D1](d1.html), podiumurile și calificările continentale. [BAL-10](bal-10.md) aduce istoricul rivalităților în Palmares. [BAL-11](bal-11.md) compară [campioanele D1](campioane.html), surprizele și dinastiile. [BAL-12](bal-12.md) permite negocieri pentru titularii din liga managerului. [BAL-13](bal-13.md) adaugă istoricul cupelor continentale și compară etapele de după cupă. [BAL-14](bal-14.md) urmărește [titlurile mondiale](mondial.html) pe continente. [BAL-15](bal-15.md) compară [coeficienții și locurile în cupe](coeficienti.html). [BAL-16](bal-16.md) compară [veniturile internaționale și investițiile cluburilor](finantare-cupe.html). [BAL-17](bal-17.md) compară [academiile și selecționatele U20](academii.html) în amicale simulate. [BAL-17b](bal-17b.md) leagă recrutarea de promovări și urmărește [drumul până la U20](recrutare-u20.html). [AUD-01](aud-01.md) deschide etapa de stabilizare. [OPT-01](opt-01.md) reduce timpul de reluare. [OPT-02](opt-02.md) verifică simularea. [OPT-03](opt-03.md) verifică salvările. [LOG-01](log-01.md) verifică informațiile între ecrane. [LOG-02](log-02.md) clarifică acțiunile și termenele din Priorități. [LOG-03](log-03.md) separă obiectivul sezonului de progresul personal și soldul de estimări. [UX-01](ux-01.md) aduce acces direct la posturi, mesaje necitite și jucători urmăriți. [UX-02](ux-02.md) aliniază cardurile la temă și mărește comenzile tactile. [UX-03](ux-03.md) aduce navigarea cu tastatura și îmbunătățește contrastul pe desktop. [UX-04](ux-04.md) adaptează listele la ecrane scurte, aliniază Palmares la temă și uniformizează textele RO/EN. [BAL-19](bal-19.md) compară tacticile înainte și după calibrare. [BAL-20](bal-20.md) compară jocul manual cu delegarea sportivă și extinsă. [BAL-21](bal-21.md) compară rivalitățile, surprizele și cupele în 79 de țări. [Raport interactiv](bal-21.html). [QA-01](qa-01.md) verifică salvările, reluarea și accesibilitatea în Chromium. [Comparația cu AUD-01](aud-01.html#qa-01). Proba Drive pe două dispozitive fizice rămâne deschisă.

## Cele șase componente

| Componentă | Ce decide jucătorul | Cum se vede consecința |
| --- | --- | --- |
| **MFW RPG Manager** | Ce roluri păstrează, ce deleagă și ce promite jucătorilor | Reputația, competențele, relațiile și ofertele de contract reflectă deciziile luate. |
| **MFW RPG Club** | Pe cine angajează, cât cheltuiește și ce identitate sportivă construiește | Stafful are personalitate, propune soluții și răspunde pentru rezultate în fața conducerii. |
| **MFW RPG Campus** | Ce proiecte finanțează la stadion, academie, baza de antrenament și centrul medical | Campusul se schimbă vizual. Capacitatea, serviciile, întreținerea și pregătirea lotului evoluează împreună. |
| **MFW RPG Comunitate** | Cum lucrează cu suporterii, școlile, sponsorii și autoritățile locale | Transportul, prețurile și parteneriatele influențează asistența, loialitatea, veniturile și accesul juniorilor. |
| **MFW RPG World** | Unde caută talente, cu cine se asociază și ce competiții prioritizează | Rivalele evoluează independent. Rezultatele externe influențează reputația, coeficienții și oportunitățile țării. |
| **MFW RPG Dynasty** | Cui predă conducerea și ce patrimoniu lasă în urmă | Succesorul preia clubul cu palmaresul, datoriile, rivalitățile și proiectele sale. Își câștigă propria reputație. |

## De unde pornim

- [PYR-01](pyr-01.md) oferă 79 de țări, fiecare cu cinci divizii de câte 20 de echipe, în total 7.900 de cluburi. De la începutul unei cariere noi ai 38 de etape pe sezon.
- [BAL-05](bal-05.md) urmărește bugetele și titlurile. [BAL-06](bal-06.md) extinde recrutarea și investițiile AI. [BAL-07](bal-07.md) protejează titularii greu de înlocuit.
- [Clubul și campusul](../js/r24-club.js) au deja proiecte, specialiști, costuri recurente, reputație și suporteri. [Cariera](../js/r23-career.js) urmărește managerul și permite delegarea. Extindem aceste sisteme cu relații, promisiuni și efecte care persistă între sezoane.
- [MF Store](../js/mf-store.js) rămâne în modul catalog configurat în [pagina de pornire](../index.html). Activările sunt suspendate.

## Prima investiție

În scenariul ilustrativ, FC BKM Academy are 19.000 €, 480 de spectatori la 500 de locuri și 34 de copii pe lista de așteptare. Directorul sportiv propune trei alternative. Clubul poate începe una sau poate amâna decizia.

| Proiect | Investiție | Buget rămas imediat | Cost ulterior pe sezon | Următoarea decizie |
| --- | ---: | ---: | ---: | --- |
| Teren pentru juniori | 9.000 € | 10.000 € | 1.800 € | Îi dai minute unui junior de 17 ani sau accepți oferta unui club din D3? |
| Tribună acoperită | 12.000 € | 7.000 € | 2.400 € | Rezervi locuri pentru abonați sau semnezi un contract cu sponsorul? |
| Transport din satele vecine | 6.000 € | 13.000 € | 3.000 € | Când se suprapun două meciuri, aloci autobuzul galeriei sau juniorilor? |

Aceste sume servesc prototipului. Ecranul principal afișează un singur buget actual. Înainte de confirmare vezi costul proiectului și suma rămasă. Butonul **?** explică riscurile și trimite către finanțele detaliate. Proiectul avansează în calendarul sportiv, inclusiv când stafful conduce echipa.

Dacă juniorul pleacă, procentul la revânzare produce venit doar când are loc un transfer eligibil. Dacă rămâne, minutele promise influențează încrederea lui. Întâlnirea cu fostul jucător într-o cupă apare doar dacă istoricul carierei și tragerea la sorți o permit.

## Ordinea propusă de lucru

| Pas | Etape | Ce trebuie să putem demonstra |
| --- | --- | --- |
| 1 · Punctul de plecare | BAL-08 și DEV-01 | Putem explica în ce situații o echipă rămâne în D5 și ce progres obține într-un sezon fără promovare. |
| 2 · Prima decizie completă | DEV-02–08 | O recomandare a staffului duce la un proiect, o plată, o schimbare vizibilă și o consecință sportivă sau socială. |
| 3 · Rivalități și competiții | BAL-09–17 | Aceleași reguli funcționează în țara activă și în simularea celorlalte campionate, cu diferențele documentate. |
| 4 · Stabilizare | AUD-01 → OPT → LOG → UX → BAL-19–21 → QA-01 | Putem relua rapid cariera, explica deciziile și verifica efectele pe mobil și desktop. |
| 5 · Lume și identitate | EVO-01–08 | Clubul evoluează între generații. Fiecare efect important se vede acolo unde managerul decide. |
| 6 · Continuitate și economie | DEV-09–11 și BAL-18 | Succesiunea păstrează istoria. Măsurăm accesul gratuit și efectul oricărei accelerări propuse înainte de o decizie comercială. |

### Stabilizare înainte de DEV-09

[AUD-01 · Raport și măsurători](aud-01.md) · [Comparația interactivă](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html)

Ordinea de mai jos este propusă pentru Test. AUD-01 documentează starea curentă. [OPT-01](opt-01.md) a atins ținta pentru S16 la mediană în Chromium. [OPT-02](opt-02.md) compară nouă situații din S8, S16 și S28. [OPT-03](opt-03.md) verifică șase salvări la schimbarea sezonului. [LOG-01](log-01.md) aliniază locul meciului și verifică soldul, lotul și clasamentul. [LOG-02](log-02.md) verifică înscrierea și dispariția alertei. [LOG-03](log-03.md) aduce reperele personale în Palmares și estimările la cerere. [UX-01](ux-01.md) leagă posturile de fișe și proiecte. [UX-02](ux-02.md) a fost verificat în Chromium. Rămâne verificarea pe Android fizic. [UX-03](ux-03.md) aduce navigarea cu tastatura și îmbunătățește contrastul pe desktop. [UX-04](ux-04.md) adaptează listele la ecrane scurte, aliniază Palmares la temă și uniformizează textele RO/EN. [BAL-19](bal-19.md) compară tacticile înainte și după calibrare. [BAL-20](bal-20.md) compară jocul manual cu delegarea sportivă și extinsă. [BAL-21](bal-21.md) compară rivalitățile, surprizele și cupele în 79 de țări. [Raport interactiv](bal-21.html). [QA-01](qa-01.md) verifică salvările, reluarea și accesibilitatea în Chromium. [Comparația cu AUD-01](aud-01.html#qa-01). Proba Drive pe două dispozitive fizice rămâne deschisă. Păstrăm compatibilitatea cu salvările și accesul la funcțiile existente. MF Store rămâne în etapa de evaluare ulterioară.

| Etapă | Ce verificăm pentru a o încheia | Depinde de |
| --- | --- | --- |
| AUD-01 | Timpi reproducibili, trasee offline, coerență și priorități documentate. | BAL-17b |
| [OPT-01](opt-01.md) | Reluarea S16 cu CPU încetinit 4× a durat 2,47 s cu un slot și 2,74 s cu trei sloturi la mediană. | AUD-01 |
| [OPT-02](opt-02.md) | Am cronometrat meciul, avansul în calendar, salvarea și schimbarea sezonului. Salvările rezultate sunt identice în toate cele nouă situații. | OPT-01 |
| [OPT-03](opt-03.md) | Am redus memoria la export și am verificat arhivele, importul și recuperarea în ambele sensuri la trei schimbări de sezon. | OPT-01, OPT-02 |
| [LOG-01](log-01.md) | Am corectat locul meciului și am verificat soldul, disponibilitatea și clasamentul între ecrane. | AUD-01 |
| [LOG-02](log-02.md) | Prioritățile indică acțiunea disponibilă, motivul blocării și termenul. Am verificat starea după confirmarea listei. | LOG-01 |
| [LOG-03](log-03.md) | Am separat obiectivul sezonului de progresul personal și soldul de prognoze. Detaliile se deschid la cerere. | LOG-02 |
| [UX-01](ux-01.md) | Fiecare alertă și card deschide informația sau acțiunea corectă. Păstrăm navigarea înapoi și explicațiile la cerere. | LOG-03 |
| [UX-02](ux-02.md) | Pe Android verificăm butoane de 44 px, text complet, rotație și suprapunerile antetului. | UX-01 |
| [UX-03](ux-03.md) | Pe desktop verificăm spațierea, ierarhia, tastatura și contrastul. | UX-01 |
| [UX-04](ux-04.md) | Am uniformizat etichetele RO/EN, ferestrele din Palmares și afișarea listelor pe telefon. | UX-02, UX-03 |
| [BAL-19](bal-19.md) | Am comparat planurile fixe și adaptarea la adversar, inclusiv 4-5-1, 3-5-2, atac total și echilibru. | OPT-02, LOG-01 |
| [BAL-20](bal-20.md) | [Comparația pe țări](bal-20.html) urmărește promovările, fondurile, întreținerea, stafful și academiile. | BAL-19, OPT-03 |
| [BAL-21](bal-21.md) | Am măsurat rivalitățile, surprizele și cupele pe 160 de sezoane, fără rezultate impuse. | BAL-20 |
| [QA-01](qa-01.md) | Probe automate de regresie, salvări, transfer JSON între profiluri, offline, accesibilitate și performanță. De confirmat pe două dispozitive fizice cu Drive. | OPT-03, UX-04, BAL-21 |

### Evoluția MFW

**Complex în spate, simplu în față.** Păstrăm cele șase componente. Începem prin a îmbunătăți deciziile existente. Un indiciu scurt explică miza, iar managerul poate cere detalii, delega sau continua să joace în ritmul lui.

| Etapă | Ce va observa managerul | Dependențe și verificări |
| --- | --- | --- |
| [EVO-01 · Lume și progres](evo-01.md) | În cariere noi, valoarea lotului cântărește mai mult în D1 din fundal. Pe Acasă apar punctele de la prag în finalurile strânse. | BAL-19–21, QA-01. Comparăm ligi identice și urmărim promovările, podiumurile și cupele. Rămâne de studiat dominația din liga activă. |
| [EVO-01b · Generațiile rivalelor](evo-01b.md) | În D1, recrutarea celorlalte cluburi ține cont de liga actuală și de generația disponibilă. | EVO-01. Verificăm seriile de titluri, diferența dintre primele două și ce se întâmplă cu nou-promovatele. |
| [EVO-01c · Primul sezon după promovare](evo-01c.md) | În ligile străine, nou-promovatele caută în generația disponibilă un titular pentru un post slab. | EVO-01b. Verificăm separat cluburile fondate în D1, echipele plecate din diviziile inferioare și seriile de titluri. |
| EVO-02 · Oamenii clubului | La alegerea unui titular sau la reînnoire, reacția ține de minute, rol și promisiuni. Stafful explică motivul când există o decizie de luat. | DEV-02, DEV-08, EVO-01c. Verificăm situații comparabile cu și fără delegare. |
| EVO-03 · Comunitatea | Un derby, un junior local sau o investiție în campus poate schimba prezența în tribune. Estimarea existentă arată cauza principală. | DEV-03–06, EVO-02. Verificăm costul, capacitatea și accesul în orașe mici. |
| EVO-04 · Legende și rivale | În Palmares și înainte de un meci important reapare un duel sau un fost căpitan din istoria reală a carierei. | BAL-10, BAL-21, EVO-02–03. Evenimente arhivate, fără rivalități fabricate. |
| EVO-05 · Viața managerului și dinastia | O ofertă, o revenire sau predarea clubului ține cont de reputație, relații și generațiile formate. | DEV-01, DEV-08, EVO-04. Istoria clubului și a managerului rămân distincte la schimbarea postului. |
| EVO-06 · Decizii și explicații | Stafful și adversarii reacționează la context. În raport apare faza sau decizia care a contat, cu acces la dovezi. | BAL-19–20, EVO-01–05. Măsurăm tacticile, delegarea și costul simulării. |
| EVO-07 · Simplificare | Acțiunea importantă rămâne vizibilă pe telefon. Detaliile și istoricul se deschid la cerere din ecranele actuale. | UX-04, QA-01, EVO-06. Verificăm teme, RO/EN, accesibilitate, performanță și offline. |
| EVO-08 · Generații | O carieră gratuită rămâne competitivă și recuperabilă după 50 și 100 de sezoane. | EVO-01–07. Măsurăm drumul D5–D1, dominația, accesul extern, economia și integritatea salvărilor. |

După EVO-08 evaluăm propunerile MF Store în DEV-09. BAL-18 repetă măsurarea după DEV-10 și DEV-11 pentru a compara eventualele scenarii comerciale cu referința gratuită. Activările rămân blocate în această etapă.

### Dezvoltarea clubului și a carierei

| Etapă | Livrabil propus | Dependențe |
| --- | --- | --- |
| DEV-01 | Definim progresul pe 50–100 de sezoane, competențele managerului, istoricul promisiunilor și ce moștenește succesorul. Separăm averea personală de bugetul clubului. | BAL-05–07 |
| [DEV-02](dev-02.md) | Staff cu specializări, caracter, contracte și recomandări argumentate. Managerul poate aproba, refuza sau delega. | DEV-01 |
| [DEV-03](dev-03.md) | Campus vizual cu academie, pregătire, recuperare și efecte măsurabile asupra lotului. | DEV-01, DEV-02 |
| [DEV-04](dev-04.md) | Stadion cu extinderi, servicii, locuri pentru parteneri, încasări și întreținere. | DEV-03 |
| [DEV-05](dev-05.md) | Suporteri locali, naționali și internaționali. Abonamente, fidelitate, transport, școli și parteneriate cu localitățile vecine. | DEV-04 |
| [DEV-06](dev-06.md) | Unificăm proiectele existente. Fiecare are responsabil, cost, durată, condiții, risc, recepție și bilanț după primul sezon. | DEV-02–05 |
| [DEV-07](dev-07.md) | Finanțăm proiectele din buget, sponsorizări sau credit. Afișăm impactul asupra salariilor și al întreținerii înainte de angajament. | DEV-06 |
| [DEV-08](dev-08.md) | Legăm deciziile de relații, presă și memorie. Testăm predarea clubului către un fost căpitan, un director sau un membru al familiei. | DEV-01, DEV-07 |
| DEV-09 | Evaluăm propunerile pentru MF Store și efectele lor asupra economiei și clasamentelor. | DEV-07, DEV-08, BAL-16, QA-01, EVO-08 |
| DEV-10 | Comparăm cariere gratuite și scenarii de accelerare pe condiții inițiale identice. | DEV-09, BAL-08 |
| DEV-11 | Verificăm continuitatea pe termen lung, dimensiunea salvărilor, exportul, importul și recuperarea după actualizare. | DEV-08, DEV-10 |

### Echilibrul sportiv

| Etapă | Întrebarea pe care o verificăm | Dependențe |
| --- | --- | --- |
| BAL-08 | Câte sezoane sunt necesare pentru fiecare promovare din D5 până în D1? Începem cu D5 și comparăm carierele manuale cu delegarea. | BAL-07 |
| [BAL-09](bal-09.md) | Cât durează stabilizarea în D1 și când devine clubul o pretendentă la titlu? | BAL-08 |
| [BAL-10](bal-10.md) | Cum se formează și se sting rivalitățile naționale și internaționale prin clasări repetate în primele trei locuri, finale și eliminări directe? | BAL-09 |
| [BAL-11](bal-11.md) | Cât de frecvente sunt surprizele, dinastiile, declinul, retrogradarea și revenirea fostelor campioane? | BAL-09, BAL-10 |
| [BAL-12](bal-12.md) | Poate managerul negocia pentru un titular greu de înlocuit? Comparăm ofertele, alternativele și motivele refuzurilor. | BAL-07, BAL-08 |
| [BAL-13](bal-13.md) | Cum afectează cupele continentale veniturile, accidentările, rotația și forma din campionat? | BAL-09, BAL-12 |
| [BAL-14](bal-14.md) | Ce șanse au campioanele fiecărui continent la titlul mondial al cluburilor? | BAL-13 |
| [BAL-15](bal-15.md) | Cum schimbă rezultatele externe coeficienții, locurile de calificare și atractivitatea ligilor pe termen lung? | BAL-13, BAL-14 |
| [BAL-16](bal-16.md) | Finanțează premiile externe dezvoltarea cluburilor fără să facă diferențele de buget imposibil de recuperat? | BAL-15, DEV-07 |
| [BAL-17](bal-17.md) | Cum se văd investițiile academiilor în convocări, generații de jucători și rezultatele naționalelor? | DEV-03, BAL-15 |
| [BAL-17b](bal-17b.md) | Cât contează promovarea și nivelul academiei pentru următoarele generații de juniori? | BAL-17 |
| BAL-18 | Simulăm 100 de sezoane și comparăm țările, diviziile, competițiile externe și traseele managerilor. | BAL-10–17, DEV-11 |

## Repere de calibrare

Reperele măsoară rezultatele unor grupuri de cariere. Managerul poate promova consecutiv, poate întârzia sau poate retrograda. Motorul nu acordă promovări, titluri ori victorii pentru a respecta un calendar.

| Traseu | Sezoane orientative în divizia curentă | Interval cumulat din D5, fără retrogradări |
| --- | ---: | ---: |
| D5 → D4 | 1–3 | 1–3 |
| D4 → D3 | 1–4 | 2–7 |
| D3 → D2 | 1–5 | 3–12 |
| D2 → D1 | 1–6 | 4–18 |

- **În D1** urmărim patru sezoane de stabilizare și șase de luptă pentru titlu în primul deceniu. Un titlu mai devreme rămâne posibil. Măsurăm separat participarea la luptă și trofeele câștigate.
- **În campionate** urmărim orientativ o surpriză din locurile 3–10 la zece sezoane și una din locurile 11–20 la douăzeci. Folosim clasamentul anterior, excludem rivalele deja consacrate din categoria surprizelor și urmărim separat nou-promovatele. Nu numărăm o campioană în două categorii.
- **În competițiile externe** analizăm separat calificarea, fazele eliminatorii, titlul continental și cel mondial, în funcție de forța ligii. Ca ipoteză inițială, comparăm frecvențele pentru favorite, alte pretendente, surprize moderate și surprize majore cu 65% / 25% / 8% / 2% la nivel continental și 70% / 23% / 6% / 1% la nivel mondial. Clasificarea se stabilește înainte de competiție și se validează pe fiecare continent.
- **Pe 50–100 de sezoane** urmărim dezvoltarea unei dinastii, schimbarea generațiilor și sustenabilitatea financiară. Jucătorul poate obține rezultate remarcabile mai devreme prin propriile decizii.

### Rivalități și parcurs extern

În BAL-10 testăm dacă două cluburi care își dispută repetat titlul devin rivale după două sezoane. După trei sau patru sezoane de concurență directă, urmărim dacă rivalitatea devine mai puternică. După cel puțin cinci, verificăm ce evenimente merită păstrate în istoria cluburilor. O rivalitate se poate stinge și poate reveni după o nouă finală. Aceeași logică se aplică și între două cluburi AI.

Pentru un club fondat în D5, testăm două ipoteze de ritm. În prima măsurăm parcursul internațional de la prima promovare în D1, separat pentru fiecare campionat.

| Reper după intrarea în D1 | Sezoane orientative |
| --- | ---: |
| Prima calificare continentală | 3–5 |
| Participare continentală regulată | 5–8 |
| Faze eliminatorii | 6–10 |
| Semifinală continentală | 8–15 |
| Câștigarea principalei competiții continentale | 10–20 |
| Titlu mondial intercluburi | 12–25 |

În a doua ipoteză urmărim cât durează construcția unui club mic, de la fondare, fără achiziții din magazin. Reperele de test sunt 10–30 de sezoane pentru primul titlu național, 20–40 pentru prezență continentală constantă, 30–60 pentru câștigarea principalei competiții continentale și 50–100 pentru menținerea în elita mondială.

**De decis după simulări** — cât de des e posibil un parcurs rapid și cât durează, în mod obișnuit, dezvoltarea prin resursele clubului. Cele două ipoteze au puncte de plecare diferite. Raportăm separat primul trofeu și capacitatea de a rămâne competitiv peste generații.

### [Prima verificare BAL-08](bal-08.md)

În cele două cariere delegate din [BAL-07](bal-07.md), o echipă a promovat după trei sezoane, iar cealaltă a rămas în D5 după opt. Aceste două rezultate justifică extinderea eșantionului.

1. Repetăm aceleași condiții inițiale în țări cu profiluri economice diferite. Separăm deciziile manuale, delegarea și simularea ligilor din fundal.
2. Raportăm câte cluburi promovează la prima, a doua și a treia încercare, câte promovează ulterior și câte rămân în divizie la finalul observației. Înregistrăm retrogradările și erorile tehnice separat.
3. Comparăm primul 11, calitatea achizițiilor, salariile, bugetul disponibil, investițiile și rezultatele directe. Verificăm dacă o întârziere se repetă înainte de a schimba motorul.

## MF Store și libertatea managerului

| Direcție de analizat | Exemplu | Ce verificăm |
| --- | --- | --- |
| Timp și control | Manager PRO, analiză și simulare accelerată care se oprește la deciziile importante | Timpul real economisit și posibilitatea de a relua controlul |
| Identitate | Stadium Pack și Dynasty Pack pentru personalizare | Aspectul stadionului și arhiva clubului, fără modificarea rezultatelor |
| Accelerare economică | Investor Pack, Infrastructure Pack, Academy Pack și Business Pack | Capitalul, costul proiectelor, riscul de insolvență și avantajul indirect în clasamente |

**Decizii comerciale deschise** — conținutul pachetelor, eventualele limite de cofinanțare, prețurile și identificarea carierelor cu ajutor economic în clasamente. Toate proiectele sportive trebuie să poată fi realizate gratuit. Nu vindem rezultate, puncte sau bonusuri directe în meci.

## Reguli comune de implementare

- O singură carieră și un singur motor. Jucătorul poate prelua sau delega responsabilitățile de proprietar, președinte, manager și antrenor.
- Respectăm [regula de trei](advanced-evolution-ii/RULE-OF-3.md) pentru funcțiile cu niveluri vizibile. Folosim cel mult Basic, Medium și Advanced. Pe telefon, o singură acțiune principală și detalii la cerere.
- Cariera funcționează offline. Proiectele folosesc timpul din joc. Protejăm salvările vechi și verificăm transferul între dispozitive, inclusiv pentru istorii care depășesc limita actuală de import de 32 MiB.
- [Roadmapul general](roadmap.md) păstrează planurile de distribuție, mentenanță și documentația anterioară.
