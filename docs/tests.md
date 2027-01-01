# 2.9.17 Preview 1 - teste efectuate

- Node VM: 79/79 tari, fiecare cate un sezon complet; 2468 meciuri ale cluburilor gestionate; zero erori structurale raportate de runAudit29; validator accepta carierele rezultate. Avertismente de sold negativ in 29/79 tari (echilibrare economica necesara). Rulari individuale, dificultate Accesibil, nu certificare statistica.
- Chromium izolat: 2362/2362 optiuni de club in wizard; Romania, Canada si Argentina - sezon complet; SUA si Gibraltar - prima etapa; fara erori de pagina.
- Snapshot initial Romania: 51960 jucatori, 24940083 bytes brut, 10888671 compact, 1500691 GZIP, aprox. 1.43 MiB. Limita Drive 4 MiB pe payload; carierele lungi nu sunt validate.
- Migrare din arhiva R3: 1050 cluburi, atributele lotului, sezonul, etapa, bugetul, personalizarea neschimbate; redenumire PRO pastrata.
- Imprumut intr-o tara cu o singura liga (Canada), validare trecuta. Test de crestere: 25-29 ani sansa nenula in noul univers; 30 ani zero.
- Validator: varsta negativa, contract negativ, potential sub rating, imprumut duplicat si punctaj pozitiv imposibil respinse. Punctaj negativ poate reprezenta sanctiuni.
- Dialog cloud la 390x844: continut 1310px, zona vizibila 729px, scroll 581px, butonul de deconectare a devenit vizibil.
- Drive mock: copie neschimbata verifica online; drenare salvare; detectare conflict; slot inactiv atasat fara schimbarea carierei; eroare de retea nu confirma sincronizarea.
- Service worker mock: 14/14 resurse; refuz release partial; revalidare online; fallback offline; respingere release diferit; activare explicita.
- Trecere in sezonul 2 confirmata in Romania si Brazilia; testul suplimentar pentru alte tari a fost intrerupt de limita de timp.
- Testele nu includ OAuth/Drive real, IndexedDB real, PWA instalata pe telefon fizic sau benchmark complet de memorie pe telefoane. Nu este versiune finala.

| Cod | Tara | Meciuri | Avertismente |
|---|---|---:|---|
| ALB | Albania | 23 | Sold negativ: 15 |
| ALG | Algeria | 63 | Sold negativ: 10 |
| AND | Andorra | 15 | Sold negativ: 15 |
| ARG | Argentina | 72 | - |
| ARM | Armenia | 27 | Sold negativ: 19 |
| AUS | Australia | 31 | - |
| AUT | Austria | 31 | - |
| AZE | Azerbaidjan | 20 | - |
| BEL | Belgia | 31 | - |
| BIH | Bosnia și Herțegovina | 32 | Sold negativ: 10 |
| BLR | Belarus | 35 | Sold negativ: 27 |
| BRA | Brazilia | 39 | - |
| BUL | Bulgaria | 39 | Sold negativ: 20 |
| CAN | Canada | 16 | - |
| CHI | Chile | 31 | - |
| CHN | China | 32 | - |
| COL | Columbia | 31 | - |
| CRC | Costa Rica | 32 | - |
| CRO | Croația | 23 | - |
| CYP | Cipru | 32 | - |
| CZE | Cehia | 31 | - |
| DEN | Danemarca | 23 | - |
| EGY | Egipt | 35 | - |
| ENG | Anglia | 47 | - |
| ESP | Spania | 43 | - |
| EST | Estonia | 21 | Sold negativ: 2 |
| FIJ | Fiji | 16 | - |
| FIN | Finlanda | 20 | - |
| FRA | Franța | 35 | - |
| FRO | Insulele Feroe | 19 | Sold negativ: 9 |
| GEO | Georgia | 19 | Sold negativ: 8 |
| GER | Germania | 35 | - |
| GIB | Gibraltar | 20 | Sold negativ: 15 |
| GRE | Grecia | 39 | - |
| HON | Honduras | 39 | Sold negativ: 3 |
| HUN | Ungaria | 31 | - |
| IRL | Irlanda | 20 | - |
| IRN | Iran | 35 | - |
| ISL | Islanda | 23 | Sold negativ: 5 |
| ISR | Israel | 32 | - |
| ITA | Italia | 41 | - |
| JPN | Japonia | 40 | - |
| KAZ | Kazahstan | 32 | Sold negativ: 12 |
| KOR | Coreea de Sud | 27 | - |
| KOS | Kosovo | 40 | Sold negativ: 32 |
| KSA | Arabia Saudită | 35 | - |
| LAT | Letonia | 27 | Sold negativ: 17 |
| LTU | Lituania | 31 | Sold negativ: 23 |
| LUX | Luxemburg | 33 | Sold negativ: 23 |
| MAR | Maroc | 31 | - |
| MDA | Republica Moldova | 24 | Sold negativ: 8 |
| MEX | Mexic | 32 | - |
| MKD | Macedonia de Nord | 31 | Sold negativ: 23 |
| MLT | Malta | 31 | Sold negativ: 21 |
| MNE | Muntenegru | 19 | Sold negativ: 9 |
| NED | Olanda | 39 | - |
| NGA | Nigeria | 39 | - |
| NIR | Irlanda de Nord | 23 | Sold negativ: 13 |
| NOR | Norvegia | 32 | - |
| NZL | Noua Zeelandă | 31 | Sold negativ: 11 |
| PNG | Papua Noua Guinee | 19 | Sold negativ: 17 |
| POL | Polonia | 35 | - |
| POR | Portugalia | 35 | - |
| ROU | România | 45 | - |
| RSA | Africa de Sud | 31 | - |
| RUS | Rusia | 35 | - |
| SCO | Scoția | 19 | - |
| SMR | San Marino | 31 | Sold negativ: 30 |
| SOL | Insulele Solomon | 23 | Sold negativ: 21 |
| SRB | Serbia | 31 | - |
| SUI | Elveția | 20 | - |
| SVK | Slovacia | 31 | Sold negativ: 4 |
| SVN | Slovenia | 31 | - |
| SWE | Suedia | 31 | - |
| TUR | Turcia | 39 | - |
| UKR | Ucraina | 31 | - |
| URU | Uruguay | 27 | - |
| USA | SUA | 47 | - |
| WAL | Țara Galilor | 31 | Sold negativ: 31 |

---

## Teste istorice, versiuni precedente

# Validare 2.9.14 Google Drive Cloud Save Beta 1

Rulari efectuate in Chromium izolat cu localStorage simulat, Google Identity Services si REST Drive simulate. SHA-256 in harness, deoarece documentul izolat nu este HTTPS. Aceste teste nu confirma un login real sau comportamentul real al serverelor Google.

- PASS pornire, meniu optional; OAuth Google simulat cu unicul scope drive.appdata.
- PASS prima copie dupa salvarea locala, patru actualizari succesive si retentie de trei revizii confirmate.
- PASS joc offline si upload la revenirea online.
- PASS conflict revizie stale, buget local pastrat; recuperare in slot liber fara suprascriere.
- PASS schimbare cont, nicio incarcare automata a carierei in cont diferit.
- PASS doua scrieri concurente simulate, ambele ramuri pastrate si afisate; sincronizarea oprita.
- PASS token expirat / raspuns 401, reconectare disponibila.
- PASS offline: 104 rute mobile/desktop, grafica Standard/Performanta, editor PRO demo, meci complet si gol vizual, zero accesari audio, salvare locala, worker de simulare, mod developer.
- PASS service worker simulat: 12 resurse, respingerea indexului vechi, curatare cache vechi, servire index corect.
- 0 erori JavaScript neprevazute in rularile finale cloud si offline.
- Verificari statice: sintaxa scripturi JS, manifest valid, dependinte locale, identificator cache si integritate ZIP.

Nu s-au validat conectarea reala, permisiunile din consola Google, upload real Drive, IndexedDB sau instalare PWA pe telefon real. Testeaza intai cu o cariera neimportanta.

---

# Validare Clean UI R1

- Sintaxa tuturor scripturilor JS si integritatea ZIP: OK.
- Chromium izolat: pornire, 104 accesari de rute (52 la 390 px, 52 la 1280 px); setari Standard/Performanta si persistenta preferintei; fara panouri de audit in modul normal, inclusiv cautare/ghid; PRO demo si redenumire club; meci live, gol vizual, salvare la minutul 5, finalizare, zero incercari audio; salvare in localStorage simulat si recitire; simulare prin worker cu motor incarcat inline din cauza restrictiilor de retea; modul ?dev=1 cu laborator si statistici economice disponibile. Zero erori JS neprevazute in testele finale.
- Service worker testat cu API-uri simulate: respinge index vechi, instaleaza 10 resurse, elimina cache-ul vechi la activare, serveste noul index, nu solicita audio.
- Versiunea 1.0, CSS, manifest si iconite identice cu Silent R1; token Cloudflare pastrat; format cariera 2.9.13 neschimbat.
- Limitari: accesul Chromium la HTTP local si HTTPS interceptat este blocat de mediul de testare. Nu s-au verificat deploymentul real, instalarea PWA si IndexedDB real pe telefon sau receptia datelor in Cloudflare. Nu reprezinta o validare completa a tuturor scenariilor jocului.

---

# Validare World Editor Preview 1

Teste efectuate independent in Chromium headless, document izolat (scripturi originale incarcate direct), localStorage simulat. Navigarea la localhost este blocata de mediul de testare.

- Sintaxa tuturor fisierelor JS: OK; manifest JSON si toate cele 11 resurse active: OK.
- Wizard real pe ecran mobil: alias rural afisat in lista, valoarea optiunii si identitatea clubului pastrate; cariera creata cu succes.
- Comutator FREE/PRO demo, revenire FREE si lipsa actiunilor de editare: OK.
- Redenumire club si competitie, actualizare antet si initiale; identificator club neschimbat: OK.
- Editare jucator propriu la rating 85/potential 90, valoare recalculata, salariu si durata contractului pastrate; rating 1000 refuzat: OK.
- Editare jucator AI la rating 84/potential 90, recentering coordonate rating: OK.
- Verificare sistematica a celor 17 cataloage jucabile: fiecare club standard are alias distinct in tara sa; nu s-au jucat cariere in toate cele 17 tari.
- Impachetare/decompachetare MF177, export JSON real, previzualizare si import in slotul 2, decodare independenta din valoarea localStorage: OK; personalizarile pastrate in modul FREE.
- Meci live: editor blocat, meci terminat, simulare prin Web Worker pana la avansarea carierei, metadate pastrate: OK.
- Import din cariera generata efectiv cu engine/interface 2.9.12 R1, cu meci la minutul 5: club, buget, ID-uri lot, minut si scor pastrate; vechea denumire a ramas vizibila: OK.
- Cele 7 meniuri principale pe mobil, comutare desktop si acces World Editor: OK.
- Service worker executat cu API-uri simulate: esec la resursa lipsa pastreaza cache-ul anterior; instalarea celor 11 resurse, activarea, servirea offline, raspunsul 503 si repararea online: OK.
- Nicio eroare JavaScript neprevazuta in cele doua rulari Chromium finale.

## Limite

Nu este un test exhaustiv. Nu au fost validate IndexedDB real, PWA reala instalata, Google Play Billing, Android WebView/Capacitor, dispozitive fizice, sunet, toate submeniurile, toate prescurtarile/tooltipurile, simularea pe zeci de sezoane sau toate combinatiile de editare. Nu exista plata reala. Numele rurale sunt inventate; nu reprezinta o lista verificata juridic/geografic. Testeaza intr-un mediu separat si foloseste backup-uri. Revizia este un preview pentru feedback, nu o versiune finala pentru Play Store.


## Silent R1 - teste executate

- Sintaxa tuturor celor patru fisiere JS: OK.
- Chromium izolat, stocare simulata, beacon neexecutat: pornire cu preferintele audio vechi activate; cariera noua; setari fara comenzi audio; intrare in meci si +5; afisare vizuala gol (eveniment de test); avansare automata si oprire; impachetare/despachetare salvare in minutul 6 cu scor si metadate editor pastrate; simulare pana la final si analiza; navigare mobil/desktop. Zero exceptii JS, zero apeluri la API-urile audio interceptate.
- Service worker testat in Node cu cache/fetch simulate: respinge index vechi, instaleaza 10 resurse locale, elimina cache-ul vechi al aceleiasi aplicatii, pastreaza cache strain, livreaza index Silent R1 din cache.
- Scanare cod: fara referinte la redare sau setari audio in fisierele active. Arhiva 1.0, editorul, manifestul, iconitele si tokenul Cloudflare sunt neschimbate fata de repo-ul curatat.
- Limitari: IndexedDB, actualizare PWA si colectarea Analytics nu au fost testate pe GitHub Pages sau telefoane fizice in aceasta sesiune. Nu s-au rulat simulari multisezon. PRO ramane demo.


## 2.9.15 S1 - verificări executate

- Sintaxa JS: toate fișierele .js.
- Chromium izolat: pornire 2.9.15, carieră nouă, meci, recitire din localStorage simulat, import în alt slot, ștergere, 104 randări de meniu (52 mobil / 52 desktop), fără excepții JS în testele raportate.
- Opt cazuri de date invalide respinse: rating, potențial, salariu, ID duplicat, ID cu injecție HTML, versiune viitoare, rating AI, salariu piață. Testul de atribut HTML injectat este negativ după escapare.
- Migrare din carieră creată efectiv cu 2.9.14: sezon, etapă, buget și ID-uri jucători păstrate. Refuzul lock-ului simulat nu deschide cariera și nu inițiază stocarea.
- Validator: cariere nou-create în toate cele 17 țări. Audit România: un sezon complet, 22 meciuri, fără erori structurale în rularea finală raportată. Worker de simulare: a avansat cariera și a revenit fără eroare JS (oprire la un eveniment de joc).
- Node VM: service worker 14/14 resurse, refuz instalare parțială, navigare online verificată, fallback offline, refuz amestec release viitor, activare explicită. Drive simulat: copie neschimbată verificată remote, salvare pending finalizată înainte de upload, conflict remote fără overwrite, eșec de rețea fără confirmare falsă.
- Audit extins: Anglia, dificultate Accesibil, 100/100 sezoane încheiate, 3.909 meciuri ale clubului, zero erori structurale și zero avertismente raportate de laborator în această rulare.
- Nefinalizat: verificare la 200 de sezoane, audit economic statistic în toate țările, securitate exhaustivă, PWA/IndexedDB/Web Locks și OAuth/Drive real pe site publicat.


## 2.9.16 Rural Football World R1

- Catalog: 446 cluburi in 17 tari; 1050 etichete standard, fara duplicate sau coliziuni de chei.
- Asistentul de cariera: 446 optiuni, 0 erori, toate valorile interne pastrate.
- Migrare 2.9.15: date sportive identice pentru 1050 cluburi; personalizare PRO pastrata.
- Chromium izolat: 104 randari de meniuri, redenumire PRO, meci, recitire, import, stergere, validatori si worker de simulare; 0 erori observate.
- Node: SW 14/14 resurse, refuz instalare incompleta, fallback offline, separarea versiunilor si activare explicita; Drive verifica revizia, asteapta salvarea, nu suprascrie conflictul si nu confirma esecul de retea.
- Stocare, lock si servicii simulate. Testele nu substituie testarea HTTPS pe dispozitiv real.

---

# 2.9.16 R2 - World Editor PRO

- R1 reprodus: modificarea OVR 40 -> 85 / POT 99 a fost persistata in test, dar mesajul de asteptare nu s-a actualizat. Nu a fost reprodusa o pierdere a modificarii in R1; cauza exacta pe telefonul utilizatorului ramane neconfirmata.
- R2 PASS: potential 43 -> 99, rating pastrat la 40; apoi rating 40 -> 85, recitire directa din copia comprimata; salariul/contractul neschimbate; jucatorul selectat si eticheta OVR actualizate.
- PASS: valori invalide (rating 100 si potential sub rating) respinse; aplicare fara modificari semnalata.
- PASS: eroare de stocare simulata, copia veche pastrata, fara mesaj fals de succes; retry a confirmat noua valoare.
- PASS: editare AI, rating/potential si coordonata interna AI coerente; salariu/contract pastrate. Redenumire club si Liga 2, reset numai denumiri; recitire, validare si meci complet.
- PASS: layout mobil 390x844 in ambele teme, 320x568 in tema inchisa, antet si confirmare in viewport. 0 erori JS neprevazute in testele finale.
- PASS: SW simulat, 14 resurse, instalare incompleta respinsa, fallback offline si activare explicita. Drive simulat: asteapta salvarea, verifica revizia si detecteaza conflictul, eroare de retea fara confirmare falsa.
- Limitari: Chromium navigare blocata de mediu, teste in document izolat cu localStorage simulat; nu IndexedDB/Google Drive/PWA reale.


## 2.9.16 R3 - Desktop Resize Fix

- Hotfix de interfata peste R2: masurarea antetului si dock-ului este programata prin requestAnimationFrame, cu scriere CSS numai cand valorile se schimba.
- Avertismentele specifice ResizeObserver raman in diagnosticul local o data pe pagina, fara banner rosu. Alte erori nu sunt filtrate.
- Motorul sportiv si formatul salvarilor nu sunt modificate. Catalogul, editorul PRO, Google Drive si Analytics sunt pastrate.
- Chromium izolat: comparatie R2/R3 la 16 configurari de viewport si 112 randari de meniu per versiune, cu modificari repetate de inaltime a antetului: 40 avertismente ResizeObserver in R2, 0 in R3; valori CSS corecte, datele carierei pastrate. Test explicit de avertismente: fara banner, o inregistrare de diagnostic; o eroare obisnuita ramane vizibila. Meci si salvare: trecute.
- Limite: stocare simulata, nu retestare pe dispozitiv fizic sau deploy HTTPS; acest hotfix nu remediaza separat derularea dialogului cloud sau validarea extinsa a importului.
- Instalare: toate fisierele din ZIP, apoi start2916r3.html. Dupa verificare, se pot elimina engine2916r1.js, interface2915s1.js, stability2916r2.js si start2916r2.html. Nu sterge datele browserului.
