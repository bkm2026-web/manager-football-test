# MFW — Manager Football World | R25.10.4.2
## Brand Identity & Immersion

Candidat cumulativ nepublicat, derivat exclusiv din arhiva completă R25.10.4.1. Cerința proprietarului: identitate recognoscibilă și recurentă, integrată în joc, fără a sacrifica ergonomia landscape. Nu este un milestone nou al fazei Advanced; cele zece etape originale rămân implementate în domeniul documentat. Următoarea etapă: R25.10.5 Advanced Final Audit & Validation.

### 1. Identitatea vizuală și punctele de contact

- Brandul canonic: **MFW – Manager Football World**; abrevierea MFW pentru spațiul restrâns. Titlul browserului, `apple-mobile-web-app-title`, manifestul PWA (`name`, `short_name`) și ecranul de rotire folosesc această identitate. Start URL, scope, cheile preferințelor și identitatea instalării rămân neschimbate.
- Toate patru pictogramele launcher/manifest au fost actualizate la MFW: 192, 512, 512 maskable și 180 px Apple touch. Paleta geometrică existentă și fontul Barlow inclus sunt păstrate. `scripts/generate-mfw-brand-icons.py` permite regenerarea; zona textuală este în cercul sigur maskable. Nu se introduc fonturi sau servicii externe.
- Start: wordmark-ul existent folosește pictograma MFW lângă MANAGER FOOTBALL WORLD, cu sloganul original. Manage Career: denumirea completă în antetul existent, fără a readuce inventarul tehnic Advanced.
- În carieră: MFW în subtitlul antetului, alături de secțiune și eșalon. Acoperă Acasă, Meci, Lot, Piață, Finanțe, Competiții, Club și Mesaje. Nu schimbă sigla, denumirea, identitatea sau statisticile clubului jucătorului; etichetele de navigare rămân scurte. În dialogurile de detalii, semnătura MFW folosește același rând cu titlul și butonul Înapoi. Culorile textului se adaptează temei, inclusiv temele luminoase.
- Meci: semnătura MFW lângă etapa/competiția din tabela de scor (pregătire, live, pauză, final, inclusiv traseele comune pentru cupă), cu două panouri publicitare fictive într-un strat SVG independent peste artwork-ul existent al tunelului. Tabela poate fi fotografiată împreună cu marca. Nu se introduce partajare automată, tracking sau reclamă interstițială.
- Denumiri contextuale pentru funcții reale: MFW · Academia U20, Rețeaua de scouting, Explorează fotbalul, Povestea clubului, Finanțe și Statistici meci; se păstrează Campus MFW. Nu numim o proiecție de competiție World Rankings sau un jurnal Hall of Fame dacă acestea ar sugera funcționalități inexistente. Niciun nume de competiție sau club nu este suprascris.
- Export JSON: doar denumirea fișierului propus de descărcare devine `MFW-slot-<n>-career.json`. Conținutul exportului, codec-ul, formatul și acceptarea copiilor vechi nu sunt modificate. Nu se introduc watermark-uri în date.
- Principiu permanent: branding vizibil, discret și consecvent; fără stimuli ascunși, suprapuneri, noi carduri, ecrane publicitare sau interferențe cu controalele.

### 2. Retușuri UI constatate la verificare

- În ecranul de start, sincronizarea selectorului temei actualizează și eticheta vizibilă RO/EN (în unele contexte rămânea în română după inițializare). Selectoarele native și comenzile existente rămân sursa de adevăr.
- Tabela la pauză/final pe landscape scund: zona scorului se poate comprima până când siglele acoperă antetul sau formațiile intersectează progresul. În candidat, elementele rămân în flux, au înălțime intrinsecă, sigle compacte la max. 350 px înălțime și fallback de derulare verticală în tabloul existent. Nu se adaugă panouri. Scriptul nou verifică separarea dreptunghiurilor fiecărui rând și încadrarea echipelor în zona scorului.

### 3. Domeniul și compatibilitatea

Modificări strict de prezentare, integrare cache și documentație: `js/r23-manager-ui.js`, `js/r25-start-workspace.js`, titlul documentului din `js/ui.js`, CSS, pictograme, manifest, intrările identice index/start, inventarul PWA și fișiere QA. Nu se schimbă `js/r23-career.js`, `js/r23-match.js`, `js/r24-finance.js`, `js/r24-market.js`, `js/r24-core.js`, `js/r24-local-session.js`, sloturile sau codec-ul. Politica economică domestică și limitările R25.10.4.1 rămân aceleași; nu se introduce migrare suplimentară de format. Versiunea cache este `3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.4.2`, cu 70 de digesturi de active. Păstrează RO/EN, cele opt teme, șase monede, trei sloturi, meniurile retractabile și artwork-ul Campus.

### 4. Probe efectiv executate

- 4/4 grupe statice trecute pe versiunea finală (38 scripturi active, 70 digesturi cache). `npm run check:static`.
- Suita funcțională 176 teste: prima comandă `npm test` a fost întreruptă de timeout-ul instrumentului după 150 teste marcate OK, fără `not ok` în log. Cele 26 rămase (fișierele world, global-currency, mf-interface, r2483-unified) au fost rulate separat cu `node --test` și au trecut toate. După retușul selectorului global, 7/7 teste de interfață/monedă au fost repetate cu succes. Ultimul retuș CSS nu modifică logica testelor de motor. Nu prezentăm prima comandă întreruptă ca ieșire globală normală.
- Chromium izolat cu atingere emulată: matricea RO/EN × 8 teme × 3 rezoluții (732×292, 844×390, 1366×768), verificări pe Start, Manage, antet Market și antet/tablă Match. Navigare reală prin cele 8 secțiuni, dialog de pregătire, pagina Academia, restrângerea barei laterale, stările pauză și final obținute prin comenzi reale de joc. Compararea octeților salvării înainte/după navigare; scrierea intenționată la meci este distinctă. Probe geometrice de nesuprapunere a rândurilor și siglelor. Rezultat final: **48/48 configurații, 13/13 grupe PASS, 0 erori JavaScript observate**. Vezi `docs/r25-10-4-2-qa/browser/report.json` și `browser/*.png` pentru capturile reale.
- Reproducere: `npm run pwa:generate`, `npm run check:static`, `npm run test:basic`, `npm run test:brand`. Ultimul necesită Python Playwright și Chromium; `MF_CHROMIUM` permite calea executabilului. Iconițele se pot regenera cu Python/Pillow, fără necesitate pentru joc.

### 5. Limite și decizii

Nu pretindem că marca a fost testată psihologic sau că garantează memorabilitate; am crescut vizibilitatea naturală fără stimuli ascunși. Nu s-au creat funcții de știri globale, clasament nou, Hall of Fame sau distribuire socială automată. Proba browser injectează resursele locale, cu stocare sintetică, network blocat și CSP/Drive/stability excluse conform helper-ului istoric. Validarea instalării și actualizării PWA reale, a ecranului fizic Android și a Drive rămâne deschisă. Nu s-au schimbat formulele sportive sau economice și nu s-a publicat ori făcut merge.
