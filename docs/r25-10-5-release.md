# MFW — Manager Football World | R25.10.5
## Advanced Final Audit & Validation

Candidat cumulativ nepublicat pe baza exactă R25.10.4.2 (2.047 fișiere, SHA-256 `058acfc4cc3e5903b44a3f88e4c656c0a26816955e9e495df522513e1a8a2671`). Auditul încheie verificarea locală a fazei Advanced; nu certifică distribuția pe dispozitive reale. Cele zece milestone-uri originale rămân implementate în domeniul documentat.

### 1. Intervenții în cod

- Integrare actualizări PWA în interfața curentă: `js/stability.js` și `js/r25-start-workspace.js` expun starea instalării/actualizării prin dialogul existent Salvări și ajutor. Butonul existent devine Actualizare MFW numai când există un worker în așteptare. Textele RO/EN sunt clare; stările offline, verificare, eroare, disponibil și activare sunt distincte. Fără card/bandă nouă în Start sau carieră. Bannerul istoric este păstrat doar pentru interfața de recuperare explicită.
- Activarea are confirmare explicită și este permisă numai dintr-un context sigur, fără carieră/dialog deschis sau simulare în curs. Verificarea scrierilor anterioare precede mesajul de activare. Eșecul verificării locale nu activează worker-ul; după transmiterea mesajului sunt blocate scrierile până la confirmare sau timeout. Nicio comandă sportivă sau actualizare de format nu este introdusă.
- `sw.js`: un cache al versiunii curente este disponibil numai dacă markerul de finalizare corespunde semnăturii și toate resursele există. Dacă markerul lipsește ori nu corespunde, toate resursele sunt reverificate criptografic înaintea revalidării; solicitările directe nu primesc octeți neverificați din cache-ul neconfirmat. Instalarea cu fișier de altă versiune este refuzată; fallback-ul la versiunea precedentă păstrează separarea resurselor versionate. Textul de recuperare folosește marca MFW și RO/EN. Inventarul celor 70 de active este regenerat pentru `r11-3-r25.10.5`.
- Toate motoarele sportive/economice, regulile, codec-urile, sloturile și API-ul local al carierei sunt identice la nivel de fișier cu baza; nu există migrare de format nouă. Păstrate cele opt teme, RO/EN, cele șase monede, trei sloturi, Campus, brandingul și meniurile retractabile.

### 2. Verificări funcționale și compatibilitate

- `npm test` executat integral pe bază și candidat: 176/176 teste funcționale, 0 eșecuri; 4/4 grupe statice. După ultima întărire SW (fără schimbări ale motorului), probele worker și verificarea inventarului au fost repetate cu succes.
- 30 de stări din 10 arhive R25.1–R25.10, apoi 32 de stări din 8 arhive R25.10.1–R25.10.4.2: create, Advanced, pauză, final (pentru setul de 8). Restaurare standard/compact exactă, fără migrare la simpla citire. În toate cele opt patch-uri testate, comenzile de continuare de la pauză produc aceiași octeți ca runtime-ul arhivei originale.
- 10 scenarii worker în Node VM, cu CacheStorage și fetch simulate, folosind resursele reale ale celor două versiuni și SHA-256 real: instalare anterioară, offline, refuz fișier amestecat, activare explicită, alias și versiuni separate, marker absent/fișier neverificat, revalidare, fallback la resursă lipsă, reparare verificată și izolare cache-uri. Nu sunt teste de instalare într-un browser real.
- Chromium izolat: 21 grupe de regresie și 192 măsurători (8 teme × 2 limbi × 3 rezoluții × 4 ecrane); 5 zone de scroll tactil până la capăt și înapoi; 9 grupe noi de actualizare și 24 combinații ale dialogului (8 teme × 3 rezoluții în RO; probe EN separate). Anularea/eroarea salvării nu transmit mesajul de activare; confirmarea transmite exact unul după verificare, cu blocarea scrierilor. Salvările de test rămân identice. 0 erori JS observate în cele două probe. Browser: resurse injectate, API worker/lock simulate în testul nou; storage sintetic, network blocat.

### 3. Sustenabilitate și cariere mature

Același motor ca R25.10.4.2; simulările sunt verificări, nu recalibrare. Două trasee, opt sezoane executate efectiv în candidat, 630 comenzi, 168 meciuri de campionat și 14 de cupă. Fiecare sezon este validat și restaurat. AND continuă fixture-ul sintetic de 50 de sezoane din R25.10.4 (inclus pentru reproducere); politica AI domestică se activează automat la ziua 18.251, fără rescrierea soldului sau a registrului financiar anterior. BRA este carieră nouă cu politică prudentă.

| Traseu | Sezoane candidat | Cash inițial | Cash final | Restanțe manager/AI | Cash AI inițial → final | Cluburi AI |
|---|---:|---:|---:|---:|---:|---:|
| AND, seed 42, steady, S51–53 | 3 | 64.913 € | 70.431 € | 0 / 0 € | 2.974.993 → 3.359.819 € | 18 |
| BRA, seed 73, prudent, S1–5 | 5 | 26.000 € | 13.894 € | 0 / 0 € | 3.282.000 → 5.874.143 € | 64 |

BRA: o achiziție, șase proiecte, o promovare de junior; zece acțiuni refuzate de politica prudentă a scriptului, nu de motor. Acumularea cash la AI (BRA +79,0% în cinci sezoane) confirmă că echilibrul investițiilor autonome rămâne deschis. Nu există egalitate de costuri facultative între User și AI. Pentru AI extern există proiecții, nu registre persistente, conform R25.10.4.1.

### 4. Persistență și limită de stocare

Salvarea finală cu 53 de sezoane: 4.948.627 octeți standard, 2.733.667 octeți compact; economisire de 44,76% în octeți. 7/7 verificări de stocare pe un adaptor cu cotă sintetică 5.242.880 unități de cod (5 Mi-unități): restore standard, compactare, egalitate exactă la export, al doilea fișier matur compact refuzat, revenirea la standard refuzată când spațiul este ocupat, comandă cu referință veche refuzată și toate copiile intacte. Dimensiunile măsurate nu sunt cota reală a unui browser sau a unui telefon. Nu am eliminat istoric și nu am compactat automat salvările. Recomand exporturi periodice și monitorizarea spațiului, în special pentru cariere foarte lungi.

### 5. Criterii de distribuție rămase deschise

- Două încercări de pornire Chromium pe origine HTTP localhost și origine HTTPS cu route local au fost blocate cu `ERR_BLOCKED_BY_ADMINISTRATOR`. Nu am putut valida efectiv instalarea, update-ul sau relansarea offline cu un worker real, cota localStorage reală sau pe Android fizic. VM/Chromium izolat nu substituie acceptarea pe dispozitiv.
- Codul curent al carierei indică explicit că sincronizarea cloud nu este disponibilă pentru aceste cariere (`r23-manager-ui.js`, Salvări și ajutor). `cloud-save.js` este infrastructura carierelor legacy, nu un serviciu Drive funcțional demonstrat pentru Advanced. Nu s-au introdus sincronizare nouă sau autentificare și nu s-a accesat niciun cont Google. Pentru portabilitate, se utilizează export/restore JSON în slot liber.
- Economie globală: regulile de bază sunt comune User/AI domestic; registrele persistente externe și investițiile autonome AI rămân în afara domeniului implementat. Nu certificăm toate țările, toate strategiile sau paritate globală completă.
- Acceptare înainte de publicare: backup din toate cele 3 sloturi; testare reală Android landscape și desktop; instalare PWA curată, actualizare de la R25.10.4.2 la R25.10.5, refuz la cache mixt, redeschidere offline și continuare; verificare export/restaurare și sloturi intacte; testare cotă reală fără date personale. Lansare numai cu aprobarea proprietarului și după închiderea criteriilor obligatorii. Fără merge/publicare efectuate.

### 6. Reproducere

```
npm run pwa:generate
npm test
npm run test:final-worker -- /path/to/exact/R25.10.4.2 .
node scripts/check-r25-10-1-compatibility.mjs /path/to/archives
npm run test:final-compat -- /path/to/archives
npm run test:patch-browser
npm run test:final-update-ui
node scripts/check-r25-10-4-economy.mjs . AND 42 53 steady /tmp/mfw-final-and docs/r25-10-5-qa/fixtures/and-50-input.json
node scripts/check-r25-10-4-economy.mjs . BRA 73 5 prudent /tmp/mfw-final-bra
npm run test:final-storage -- /tmp/mfw-final-and/S53.json
```

Browser: Python Playwright și Chromium; `MF_CHROMIUM` pentru calea executabilului. Dovezi în `docs/r25-10-5-qa/` (loguri, rapoarte, capturi reale ale probei izolate, fixture sintetic). Testele istorice rămân arhivate, nu sunt prezentate ca rezultate noi.
