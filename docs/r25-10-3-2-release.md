# R25.10.3.2 — Advanced UI/UX Redesign

**Implementat; livrare cumulativă nepublicată — 11 decembrie 2026.** Versiunea reorganizează Start, administrarea carierelor și navigarea interfeței, pe baza completă R25.10.3.1. Motorul, regulile sportive/economice și codec-urile salvărilor sunt păstrate.

## Baza livrării

Arhiva sursă este MF-Football-World-R25.10.3.1-Repo-Complet.zip: **1.935 fișiere**, **57.315.229 octeți**, SHA-256 `43c2ab5ed35d0ad9ac4c650743fd60c6c2880a2555d2d9ea2572094d3ac2cc4d`. Inventarul comparativ din `r25-10-3-2-qa/source-preservation.json` consemnează fișierele păstrate și modificările limitate la interfață, intrări, cache, comenzi QA și documentație. Niciun fișier din arhiva de bază nu este eliminat.

## 1. Interfața implementată

### Start și cariere

Start afișează simultan identitatea vizuală și ilustrația existente, cele trei sloturi, setările globale și footerul. Sloturile folosesc etichete scurte în RO/EN: Continuă, Gestionează, Creează și Restaurează. Numărul carierei este lângă nume, iar rezumatul sportiv rămâne disponibil. Cele două sloturi ocupate și unul gol din proba QA încap fără derulare exterioară la 732×292 și 844×390; compoziția se adaptează și la 1366×768.

Butoanele acțiunilor carierei au minimum 44 px înălțime. Controalele compacte de preferințe din antet au 34 px; verificarea nu pretinde că fiecare control al aplicației are 44 px. Numele lungi folosesc trunchiere vizuală și titlul complet.

### Administrarea carierei

Antetul compact păstrează emblema, clubul, managerul, țara, divizia, sezonul și dimensiunea copiei locale. Pagina Rezumat oferă patru carduri vizibile, în două coloane:

| Card | Comandă | Comportament |
|---|---|---|
| Copie de siguranță | Exportă | Exportul JSON existent pentru slotul curent. |
| Stocare locală | Detalii | Subpagina cu informațiile de stocare, fără scriere în carieră. |
| Reîncepe cariera | Reîncepe | Restartul existent, cu confirmarea sa. |
| Eliberează slotul | Șterge | Ștergerea existentă, cu confirmarea sa. |

Bara laterală organizează Rezumat, Stocare, Advanced și Restaurare. Textele detaliate se derulează intern și nu împing comenzile din Rezumat în afara ecranului. Stocare păstrează inventarul celor trei sloturi și comenzile originale pentru format standard/compact. Advanced prezintă inventarul real al modulelor. Restaurare explică importul unei copii JSON într-un slot liber și efectul restartului/ștergerii.

Copiile deteriorate păstrează recuperarea, exportul brut când este disponibil și ștergerea. Formularul de import într-un slot gol rămâne cel existent. Navigarea nu execută aceste operațiuni implicit.

### Navigare laterală și conținut

Componenta comună are două stări: pictograme cu etichete și numai pictograme. Restrângerea eliberează lățime pentru conținut. Preferința este salvată separat, în `mf.interface.sidebar.v1`, cu valorile `collapsed` și `expanded`; nu este inclusă în salvarea carierei. În lipsa unei preferințe, interfața pornește restrânsă la lățimi de cel mult 900 px și extinsă pe desktop. Redimensionarea actualizează acest comportament implicit.

Integrarea cuprinde:

- Cele opt secțiuni principale: Acasă, Meci, Lot, Piață, Finanțe, Competiții, Club și Mesaje; Export și Meniu principal rămân accesibile în bara laterală.
- Profilurile jucătorilor: prezentare, atribute, dezvoltare și contract; butoanele și handler-ele originale sunt păstrate.
- Lot: filtrele de post și ordonare, lângă lista cu derulare internă.
- Piață: secțiuni și filtre în bara stângă, cu pictograme distincte și butoane de 40 px minimum; lista și profilurile rămân în spațiul principal.
- Finanțe: sold/scadență și tranzacții în subpagini separate; detaliile rămân accesibile.
- Pregătirea meciului, grupurile semantice de informații și Campus: navigare internă reutilizabilă. Ilustrația Campus și comenzile facilităților/personalului rămân cele existente.

Barele lungi se derulează intern. După schimbarea secțiunii, opțiunea activă este adusă în zona vizibilă a barei, fără deplasarea documentului. Subpaginile au roluri și stări ARIA, iar săgețile, Home și End permit navigarea cu tastatura. Focusul este restaurat după selectoare. Selecția subpaginii rămâne în memorie la reafișare și se resetează la deschiderea/închiderea carierei.

La reafișarea unui profil după o schimbare de selecție, componentele sunt reconstruite înainte de redeschiderea dialogului. Pagina părinte este dezvăluită înainte de focus sau deschiderea unui context imbricat. Fluxul a fost verificat prin alegerea și anularea unui jucător de ieșire în profilul unei oferte, fără tranzacție sau scriere în salvare.

### Selectoare globale tematice

Limbă, Monedă și Temă interfață folosesc dialoguri tematice pe Start. Opțiunile provin din controalele originale: două limbi, șase monede și opt teme. Selectarea transmite evenimentele existente, iar alegerea valorii curente nu emite o schimbare redundantă. Dialogurile indică opțiunea selectată, acceptă Escape și navigare cu tastatura și restabilesc focusul pe declanșator. Inițializarea repetată nu dublează controalele.

Temele verificate sunt `classic`, `modern`, `mobile`, `elite`, `minimal`, `retro`, `stadium` și `compact`. RO/EN, cele șase monede, blocarea orientării portret, resursele vizuale și intrarea desktop sunt păstrate.

## 2. Continuitatea carierelor

Modulele noi sunt de prezentare. Administrarea primește datele deja citite și HTML-ul inventarelor existente. Selectoarele și acțiunile păstrează controalele sursă și atributele originale folosite de delegarea evenimentelor; mutarea conținutului rămâne în interiorul containerelor tranzacțiilor.

Politica Advanced implicit din R25.10.3.1 rămâne activă: carierele noi folosesc modulele disponibile, iar cele existente se actualizează la limita sportivă permisă. Administrarea și exportul nu forțează activarea. Nu s-au modificat motorul, RNG-ul, economia, istoricul, cele trei sloturi, formatele standard/compact sau regulile meciurilor începute. Comparația cu arhiva sursă este inclusă separat.

R25.10.3.2 este lucrarea UI/UX cerută de proprietar. Cele zece milestone-uri originale Advanced rămân neschimbate; această versiune nu adaugă un milestone sportiv sau economic.

## 3. Fișiere și integrare

| Fișiere | Rol |
|---|---|
| `js/r25-start-workspace.js`, `css/r25-start-workspace.css` | Start compact și selectoare globale. |
| `js/r25-manage-workspace.js`, `css/r25-manage-workspace.css` | Administrare compactă și subpagini. |
| `js/r25-ui-workspace.js`, `css/r25-ui-workspace.css` | Meniuri comune, filtre, profiluri și detalii. |
| `js/r23-manager-ui.js` | Integrarea modulelor în randarea existentă și restaurarea contextului. |
| `index.html`, `start.html` | Intrări identice, cu toate modulele și stilurile încărcate. |
| `manifest.webmanifest`, `sw.js`, `scripts/pwa-release.mjs` | Versiunea și inventarul resurselor PWA, regenerat. |
| `package.json` și două scripturi browser R25.10.3.2 | Comenzi QA pentru versiunea curentă; scripturile istorice rămân disponibile. |

README, HANDOVER, CHANGELOG, AGENTS, development și advanced-roadmap primesc secțiuni curente, păstrând integral conținutul istoric. Nicio resursă externă nouă nu este necesară pentru interfața livrată.

## 4. Verificări executate

| Probă | Rezultat observat | Dovadă |
|---|---|---|
| `npm run pwa:generate`, apoi `npm test` final | 4/4 grupe statice; 165/165 teste funcționale; 0 eșecuri | `r25-10-3-2-qa/npm-test.log` |
| Start și Administrare: RO/EN × 8 teme × 3 rezoluții | 96 cazuri de geometrie; încă 8 ecrane principale, 104 măsurători în total; 14 grupe trecute | `r25-10-3-2-qa/ui-browser.json` |
| Start după ultimele corecții CSS | 48/48 configurații, 16/16 selecții reale, 12/12 stări resize; fără overflow în elementele măsurate | `r25-10-3-2-qa/start-matrix-results.json` |
| Navigare finală cu mouse/tastatură | 10 grupe trecute, inclusiv reafișarea profilului după schimbarea unei selecții | `r25-10-3-2-qa/navigation-browser.json` |
| Context tactil emulat, DPR 2, atingeri reale Playwright | 12 grupe trecute, inclusiv meniuri, profiluri și selectoare | `r25-10-3-2-qa/touch/report.json` |
| Poziția documentului după schimbarea secțiunii | scroll exterior 0 în 42 cadre mouse și 45 cadre touch; antet la y=6 | Rapoartele finale de navigare/touch |
| Campus: restrângere/extindere | 118 → 44 → 118 px pentru bara internă | Rapoartele finale de navigare/touch |
| Izolarea salvărilor | Valorile brute ale celor trei chei de slot rămân identice în traseele UI verificate | Rapoartele browser |

Rezoluții: **732×292**, **844×390**, **1366×768**. Browser efectiv: **Chromium headless shell 156.0.8078.129**. Rapoartele au zero erori JavaScript observate. Matricea Start separată se suprapune parțial cu raportul principal; rezultatele nu se adună ca teste independente.

Capturile au fost inspectate pentru Start, Administrare, profil de jucător, Piață, Finanțe și Campus. Exemple: `start-matrix-ro-732.png`, `start-matrix-en-732.png`, `start-matrix-theme-picker-732.png`, `manage-ro-732.png`, `player-profile-732.png`, `market-rail-732.png`, `finance-732.png`, `campus-732.png` din directorul QA. Detaliile probei sunt în README-ul acelui director.

### Reproducere

Din rădăcina repository-ului:

```bash
npm run pwa:generate
npm test
npm run test:browser
npm run test:touch
python3 scripts/check-r25-10-3-2-start-browser.py
```

Probe browser: Python cu Playwright și un Chromium instalat. Variabila `MF_CHROMIUM` poate indica executabilul. `test:browser` și `test:touch` scriu implicit în directoarele temporare indicate în package.json; scriptul Start acceptă `MF_START_QA_OUT` pentru directorul dovezilor. Nu este necesară instalarea browserului pentru suita Node `npm test`.

## 5. Limitele verificării și utilizare

Browserul QA încarcă resursele reale locale în ordinea intrării aplicației, într-un document izolat cu localStorage sintetic și cereri de rețea blocate. CSP este eliminat pentru injectare; stability, Drive și cloud-save sunt excluse din harness. Acest cadru verifică layoutul și interacțiunile locale, fără a reprezenta testul HTTP al întregii aplicații sau al instalării PWA.

Nu s-au efectuat verificări pe telefon Android fizic, autentificare Drive, cotă reală de stocare, instalare/actualizare PWA offline sau un audit economic suplimentar. Inventarul static PWA este verificat, iar fișierele motorului sunt identice cu baza. Acoperirea UI raportată este cea a scenariilor concrete de mai sus, fără pretenție de certificare integrală de accesibilitate.

Arhiva este repository-ul complet. Pentru rulare locală, extrage într-un director, servește-l cu un server static, de exemplu `python3 -m http.server 8000`, apoi deschide `http://localhost:8000/start.html`. Păstrează originea existentă dacă folosești salvări deja stocate în browser; o altă origine are spațiu local separat. Exportul/importul JSON existent permite transferul explicit al carierei.

Livrarea nu a fost publicată și nu s-a efectuat merge.
