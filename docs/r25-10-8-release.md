# MFW — Manager Football World | R25.10.8
## Device Acceptance & Launch Polish

Candidat cumulativ nepublicat, baza exactă R25.10.7 (2.141 fișiere, SHA-256 `cf724acb423ac1ae6015ee2bfdcd3a5fbe9dc6570051bf7004cbfd307a4a9e09`). Intervenția este de stabilitate și eficiență a runtime-ului comun, nu o rescriere a jocului sau certificare pe hardware fizic.

### 1. Modificări implementate

- **Protecție la pierderea accesului de scriere.** În interfața actuală, refuzul sau pierderea writer lock-ului deschide un dialog modal MFW, în loc de avertismentul vechi din `#view`, care putea fi ascuns de cariera activă. Meniul și panoul carierei devin inert; Escape nu închide avertismentul. Dialogul păstrează regula landscape, etichete RO/EN și tema curentă. Utilizatorul poate reîncerca după închiderea celorlalte file. Dacă exista o copie deschisă, o poate exporta direct, fără a scrie în slot. Exportul folosește copia confirmată cunoscută de sesiune, nu pretinde că este ultima versiune din altă filă.
- **Revenire din suspendare și redimensionare.** Lease-ul de rezervă este reverificat la `pageshow`, pe lângă revenirea vizibilă și evenimentele de stocare; expirarea sau înlocuirea lui blochează scrierile. La plecare non-persisted lease-ul propriu este eliberat pentru runtime-ul curent cu scrieri sincrone; la intrarea în BFCache nu se eliberează. Pentru recovery se păstrează verificarea cozii istorice. În lipsa Web Locks, lease-ul rămâne un mecanism consultativ; verificarea conflictelor la scriere rămâne obligatorie. Nu există preluare automată a unei sesiuni expirate.
- **Salvări stale.** La revenirea într-o carieră se compară valoarea brută din slot cu copia confirmată deschisă. Dacă diferă ori citirea e indisponibilă, cariera este marcată stale; comanda este refuzată, cu mesaj de export/redeschidere. Nu se înlocuiește automat copia deschisă și nu se revalidează sau rerandează cariera la reveniri neschimbate.
- **Actualizări PWA.** Verificările automate din reveniri, reconectări și intervalul existent sunt deduplicate cu o pauză minimă de cinci minute între inițieri, doar când aplicația este vizibilă, online și nu aplică deja o actualizare. Verificarea manuală rămâne disponibilă. Protecțiile anterioare de activare explicită, cache coerent și confirmare a salvării sunt păstrate.
- **Orientare/resize.** Evenimentele de redimensionare sunt comasate per frame pentru gate-ul landscape. Textele și markerul de orientare se schimbă numai dacă este nevoie; înălțimea barei de preferințe nu este rescrisă dacă valoarea este identică. Regula landscape, focusul și profilurile adaptive din R25.10.7 sunt păstrate.
- **Distribuție.** `index.html`, `start.html`, manifest și worker sincronizate la `r11-3-r25.10.8`; 72 digesturi. Fără format nou de salvare, fără migrare nouă, fără schimbări de reguli sportive/economice, fără APK nativ, Drive nou sau tracking.

### 2. Probe efective în această versiune

| Verificare | Rezultat |
|---|---:|
| Funcționale | 182/182 |
| Statice | 4/4 |
| Restaurări istorice (8 arhive, 4 stări/arhivă) | 32/32 |
| Worker VM | 11/11 |
| Device/lifecycle (Chromium, lock/lease/visibility emulate) | 14/14 grupe |
| Dialog de protecție (8 teme × 2 limbi × 3 rezoluții) | 48/48 geometrii |
| Dialog actualizare | 9/9 grupe, 24/24 geometrii |
| Regresie adaptivă smoke | 12/12 grupe, 36/36 geometrii |
| Regresie touch smoke | 16/16 grupe, 4 geometrii, 5/5 zone de scroll |
| Sesiuni repetate CPU 4× încetinit | 6/6, 24 navigări în cele 4 ecrane |
| Erori JavaScript observate în probele browser finalizate | 0 |

Probele sunt noi, nu reutilizarea matricei extinse R25.10.7. Browser Chromium 144, runtime local injectat, resurse locale, stocare sintetică, rețea blocată; pentru worker sunt simulate CacheStorage și fetch în VM. Se includ scripturile și rapoartele în `docs/r25-10-8-qa/`. Refuzul writer lock-ului a fost verificat la Start în ambele limbi; pierderea lease-ului în meci după rotire și pageshow, exportul descărcat identic cu salvarea confirmată, revenirea cu slot modificat fără storage event, plecarea non-persisted, 20 cicluri de foreground/reconnect fără cereri suplimentare, verificare manuală și verificare automată după expirarea cooldown-ului. Nu s-au folosit cariere sau conturi de producție.

Prima rulare funcțională a identificat o imitație DOM incompletă în testul writer boot, adaptată pentru dialogul modal și cu așteptarea explicită a terminării refuzului. Rularea completă finală a trecut 182/182. Prima probă de sesiuni a fost întreruptă de timeout după trei cicluri mobile reușite; raportul parțial este etichetat INTERRUPTED și nu este inclus în cele șase sesiuni finale.

### 3. Măsurători locale de eficiență

Comparație cu runtime-ul exact din R25.10.7: 80 evenimente identice de resize, fără schimbare de dimensiuni. Textul gate-ului de orientare: **320 mutații childList în baza anterioară, 0 în candidat**, în fiecare dintre cele două rulări comparative finalizate. Timpul sincron al emiterii celor 80 evenimente a fost 68,9→5,3 ms și 59,6→6,4 ms; sunt doar două loturi sintetice, nu FPS, timp complet de render sau accelerare universală. Stilul barei de preferințe a avut zero mutații în ambele versiuni în această probă; guard-ul nou evită scrierea redundantă explicită, nu reprezintă un câștig măsurat separat.

CPU throttle 4× prin CDP, trei sesiuni mobile (732×292, touch) și trei desktop (1366×768), patru navigări per sesiune. Mediane wall-clock click + afișare, inclusiv overhead Playwright:

| Operație | Mobil | Desktop |
|---|---:|---:|
| Deschidere carieră | 307,5 ms | 424,8 ms |
| Lot | 2.050,1 ms | 1.765,0 ms |
| Piață | 1.914,4 ms | 1.576,6 ms |
| Finanțe | 291,6 ms | 326,0 ms |
| Club | 388,5 ms | 420,9 ms |

În fiecare sesiune, la închidere panoul avea 0 elemente DOM și salvarea era identică. Nu este dovadă a lipsei tuturor leak-urilor; nu s-a măsurat memoria totală, bateria sau FPS. Lot și Piață rămân cele mai costisitoare ecrane în proba cu CPU redus; recomand profilare ulterioară pe hardware fizic.

Actualizare worker simulată de la R25.10.7: 9/72 resurse descărcate (una alterată intenționat în proba de integritate), 462.241/4.776.115 octeți, reducere de aproximativ 90,3% față de inventarul complet. Este o probă de logică cache, nu o măsurătoare de rețea reală.

### 4. Protocol de acceptare pe dispozitive (în așteptare)

Se lucrează pe un staging HTTPS separat, cu copie exportată a salvărilor. Se notează modelul dispozitivului, OS/browser, rezoluția CSS, tema, limba, versiunea și rezultatul. Nu șterge datele site-ului de producție pentru a testa instalarea sau quota.

| ID | Probă manuală | Criteriu de acceptare | Stadiu |
|---|---|---|---|
| D01 | Android Chrome, landscape scund și extins: Start, Lot, Piață, Clasament, Campus | Ultimul rând accesibil, fără suprapuneri, controale tactile vizibile | Deschis |
| D02 | Pauză în meci, rotire portret/landscape, Home Android, revenire după suspendare | Meciul confirmat se păstrează; dacă accesul expiră, avertisment și export disponibil | Deschis |
| D03 | Două file / browser + PWA instalat în același origin | O singură filă scrie; a doua afișează blocaj; retry după închidere | Deschis |
| D04 | Export backup, compactare, restaurare într-un slot liber de test | Identitate și progres identice; refuzul operației nu alterează alte sloturi | Deschis |
| D05 | Android PWA instalare HTTPS, mod avion, relansare | Pornire offline după confirmarea cache-ului, acces la carieră | Deschis |
| D06 | Actualizare staging R25.10.7→R25.10.8, întrerupere rețea la descărcare | Vechea versiune coerentă rămâne utilizabilă; actualizarea confirmată păstrează salvarea | Deschis |
| D07 | Desktop Chrome/Edge/Firefox, tastatură/mouse, zoom 100–150%, schimbare dimensiuni | Profil adaptiv corect, focus utilizabil, liste și detalii accesibile | Deschis |
| D08 | Sesiune continuă de cel puțin 30 min pe un telefon mai slab și desktop | Se înregistrează timpi Lot/Piață, consum baterie, memorie și eventuale blocări; nu se declară praguri fără măsurători | Deschis |
| D09 | Stocare aproape plină într-un profil de test separat | Salvare veche intactă la refuz; mesaj clar și export | Deschis |

Accesul HTTP localhost a fost testat din nou, dar a fost blocat explicit de politica Chromium (`ERR_BLOCKED_BY_ADMINISTRATOR`, vezi `http.json`). Nu s-a ocolit politica. Instalarea offline reală, quota browser reală, suspendarea reală Android, bateria, memoria totală, FPS și alte browsere rămân nevalidate. Sincronizarea Drive nu este disponibilă pentru carierele Advanced; exportul JSON rămâne calea de portabilitate. Economia externă complet persistentă, investițiile autonome AI, panourile dedicate Scouting/Academy/Tactics desktop rămân domenii deschise din etapele anterioare.

### 5. Reproducere și distribuție

- `npm test`; `npm run test:device`.
- `npm run test:device-session -- /cale/R25.10.7 /tmp/mfw-device/session-mobile.json --platform mobile --cycles 3` (idem desktop). Baza trebuie să fie extrasă din arhiva exactă R25.10.7; scriptul compară activele, nu un baseline aproximativ.
- `npm run test:adaptive-smoke`; `npm run test:final-update-ui`; `python3 scripts/check-r25-10-4-1-ui.py . /tmp/mfw-touch/report.json --smoke`.
- `node scripts/check-r25-10-5-patch-compat.mjs /cale/arhive`; `node scripts/check-r25-10-6-worker.mjs /cale/R25.10.7 .`; `python3 scripts/check-r25-10-6-http.py . /tmp/mfw-http/report.json`.
- Browser scripts folosesc Python Playwright și Chromium local (`MF_CHROMIUM` opțional). La modificarea activelor runtime rulează `npm run pwa:generate` și verificările statice. Nu se publică sau efectuează merge fără acord.

Următorul pas nu este un milestone fictiv de lansare: este acceptarea efectivă D01–D09 pe dispozitive/staging, apoi un patch de remediere numai dacă probele indică necesitatea. Cele zece milestone-uri Advanced originale sunt implementate în domeniul definit; acceptarea locală nu este certificare comercială.
