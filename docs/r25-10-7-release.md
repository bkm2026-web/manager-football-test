# MFW — Manager Football World | R25.10.7
## Adaptive UI/UX & Platform Optimization

Candidat cumulativ, nepublicat. Baza: R25.10.6, 2.105 fișiere, SHA-256 `c8c4f7fc2eb12ca805848e788b1d9979fce2b8725932309716a06e8c4de98e5b`.

Obiectiv: aceeași carieră și aceleași comenzi sportive/economice, două moduri efective de organizare a informației, adaptate spațiului și interacțiunii. Nu sunt introduse versiuni independente de motor, migrare de salvări, mecanici noi sau tracking.

### 1. Politica de layout

| Profil | Clasificare în pixeli CSS | Comportament |
|---|---|---|
| Mobile Compact | Înălțime ≤320 sau lățime <700 (landscape) | Rail compact, filtre compacte, un conținut principal |
| Mobile Extended | După Compact, înălțime ≤500 sau lățime <1000 | Conținut prioritar; detalii la cerere |
| Tablet | După mobil, pointer coarse sau înălțime <600 sau lățime <1024 | Navigare extinsă implicit; fără panouri desktop forțate |
| Desktop | Spațiu suficient și pointer fine | Navigare persistentă, densitate adaptată |
| Desktop Wide | Desktop, lățime ≥2560 sau ≥1920 și raport ≥2,2 | Navigare și panouri mai largi |

Panourile simultane se activează numai pentru desktop de cel puțin 1280×640. Clasificarea ia în calcul viewport-ul efectiv și pointerul principal, nu modelul telefonului. Modul portrait păstrează restricția landscape existentă. Preferințele manuale de extindere/restrângere a railurilor rămân prioritare, inclusiv preferințele utilizatorilor existenți. Redimensionarea și schimbarea pointerului sunt tratate prin requestAnimationFrame; schimbarea geometriei nu recreează cariera și nu declanșează comenzi ale motorului.

### 2. Modificări efective pe ecrane

| Ecran | Mobil / tabletă | Desktop cu spațiu suficient |
|---|---|---|
| Start | Trei sloturi existente și acțiuni scurte | La ≥1600×700, trei sloturi alăturate, selectorii de preferințe grupați |
| Manage Career | O secțiune activă | Rezumat și stocare simultan; restaurarea rămâne separată |
| Lot | Tabel și profil complet la apăsare | Tabel și context selectabil: poziție, indicatori afișați, statut, contract și salariu unde sunt disponibile |
| Market | Filtre compacte, profil/ofertă la cerere | Tabel și contextul ofertei, costuri, vârstă, comparația și bugetul afișat deja, unde există |
| Finance | Navigare între paginile existente | Sold, scadență, prognoză existentă și registru în două coloane; detaliile rămân accesibile |
| Club | O secțiune selectată | Rezumatul clubului și secțiunea selectată, cu proporție favorabilă conținutului; Campus rămâne accesibil |
| Leagues | Tabel și detalii la cerere | Tabel și obiectiv/statut în paralel |
| Match | Tabelă și acțiuni prioritare | În meci: tabelă, acțiuni și statistici + ultimele 3 evenimente disponibile; analiza completă rămâne accesibilă |
| Home / Inbox | Layout existent cu navigare adaptată | Limitările artificiale de înălțime eliminate pentru ecranele relevante |
| Academy, Scouting, Tactics, Campus | Funcțiile și dialogurile existente | Academy în secțiunea Club lărgită; celelalte folosesc navigarea și componentele originale |

Nu s-a introdus un sistem nou de comparație Scouting, o nouă vizualizare duală de jucători Academy, un editor tactic separat pentru desktop sau o previzualizare simultană a calendarului integral. Aceste funcții pot fi aprofundate după acceptarea pe dispozitive. Nu se pretinde paritate pixel-perfect între teme sau compatibilitate cu orice fereastră sub dimensiunile testate.

### 3. Implementare și protecție

- `js/r25-adaptive-workspace.js` și `css/r25-adaptive-workspace.css`: politică de layout, praguri, panouri de context, redimensionare, stiluri specifice și scroll local. Panourile read-only preiau exclusiv informații deja afișate în rândurile și profilurile existente, nu apelează modele de date suplimentare, nu dezvăluie atribute ascunse și nu dublează formulare. Selectarea jucătorului păstrează profilul complet original și identitatea rândului la revenirea pe desktop.
- `js/r25-ui-workspace.js`: rail implicit adaptiv și pagini alăturate, cu aria-label/aria-selected și navigarea existentă. `js/r23-manager-ui.js`: integrarea selecției desktop și aplicarea politicii după randarea originală. Starea de selecție este temporară și eliberată la închiderea carierei; nu se introduce câmp nou în salvare.
- `index.html` și `start.html` identice, manifest și service worker sincronizate la `r11-3-r25.10.7`, 72 digesturi, inclusiv cele două active noi. PWA reutilizează cache-ul anterior numai după verificarea SHA-256. Se păstrează mecanismul de actualizare explicită.
- Preferințe, 8 teme, RO/EN, 6 monede, 3 sloturi, branding și Campus păstrate. Toate fișierele motorului, economiei, modelelor de date și persistenței sunt identice cu baza. Nu se modifică formulele, formatele salvărilor sau datele carierelor.

### 4. Verificări

- 182/182 teste funcționale; cele 2 teste noi verifică 13 combinații de dimensiuni/pointer și pragurile de separare. Suita completă a trecut pe implementarea inițială; cele două teste dedicate au fost repetate după retușurile finale de prezentare.
- 4/4 grupe statice; 72 digesturi de active. 32/32 stări istorice din 8 arhive, inclusiv pauză și final de meci, restaurate standard și compact, reluare comparativă identică.
- 8 probe de interacțiune adaptivă, 36 măsurători smoke; inclusiv selectare, profil complet, trecere desktop→mobil→desktop, Market, Finance, Club, League, Match, Manage. Verificare byte-for-byte a sloturilor la navigare/redimensionare. Pornirea meciului este o comandă intenționată.
- Regresie tactilă: 16 grupe, 5 zone derulate la ambele capete, 4 măsurători suplimentare; acces la toate vizualizările Market, filtre, Club/Academy, Campus, pregătirea meciului și calendar.
- Worker simulat: 11/11 scenarii. Actualizarea a descărcat 8 din 72 active, inclusiv resursa alterată intenționat în proba de integritate; 467.891 octeți față de inventarul integral 4.771.443 octeți (−90,2%). Nu reprezintă o măsurătoare de rețea reală.

- **Matrice completă: 814 măsurători ale ecranelor, 176 combinații viewport/pointer/limbă/temă, 22 grupuri de viewport/pointer/limbă**, 10 rezoluții distincte, 5 profiluri landscape, 8 teme, RO/EN. Start, Lot, Market, Finance în toate configurațiile; Home, Club, League, Match, Inbox suplimentar în Compact Manager. Toate grupurile finalizate au trecut, 0 erori JavaScript observate. Rularea desktop EN inițială a încetat să progreseze după 3 grupuri; ultimele două rezoluții au trecut în contexte noi. Dovezile păstrează întreruperea și reluările, fără a declara rularea inițială completă.

### 5. Reproducere și limite

`npm test` rulează static + functional. `npm run test:adaptive-ui` rulează matricea completă cu Chromium local (Python Playwright instalat; implicit `/usr/lib/chromium/chromium`, alternativ `MF_CHROMIUM`). `npm run test:adaptive-smoke` rulează probele de interacțiune și subsetul de geometrie. Scriptul acceptă `--matrix-only --shard 0` până la `3` pentru matricea împărțită după pointer și limbă. `node scripts/check-r25-10-5-patch-compat.mjs /cale/arhive` folosește arhivele istorice efective. `node scripts/check-r25-10-6-worker.mjs /cale/R25.10.6 .` rulează worker-ul în VM. Dovezile din Chromium sunt din runtime-ul local injectat, cu stocare sintetică și rețeaua blocată; nu sunt probe de instalare reală PWA. Nu s-au efectuat măsurători noi de FPS, baterie, memorie totală sau latență pe hardware fizic. Versiunea R25.10.6 păstrează benchmark-urile anterioare, fără a le prezenta ca măsurători noi. Nu se adaugă APK nativ, Drive sau sincronizare cloud. Economia externă persistentă și investițiile AI autonome rămân în afara acestei intervenții.

### 6. Acceptare și continuare

Pe Android fizic: test viewport 640×280 / 732×292 și telefon mai mare, safe-area, scroll/touch, rotire, revenire după suspendare, meci lung și ocupare stocare. Pe desktop: mouse/tastatură, zoom, redimensionare, ferestre 1024–3440, acces la profiluri și comenzi. Pe PWA: instalare, revenire offline, actualizare coerentă și backup/restore. Nu declara produsul certificat comercial doar pe baza testelor locale. Candidatul rămâne nepublicat; nicio publicare/merge efectuată. Următorul pas propus: R25.10.8 — Device Acceptance & Launch Polish.
