# R25.10.35 — Native Storage Acceptance & Release Gate

**Status inițial: HOLD. Nu publica pe originul utilizatorilor.** Această procedură separă verificarea browserului local de acceptarea pe HTTPS și Android fizic. Nu schimba regulile sportive pentru a trece testele. Păstrează arhivele .33 și .34 și exporturile JSON independente.

## 1. Codex / verificare locală, fără publicare

Preia repository-ul complet, nu doar copia de staging. Într-un mediu cu Node, Python Playwright și Chromium autorizat să acceseze loopback HTTP:

```sh
npm test
npm run test:storage-release-gate
npm run test:storage-release-browser
npm run test:storage-mature
npm run test:storage-native -- . /path/to/MF-Football-World-R25.10.33-Repo-Complet.zip /path/to/MF-Football-World-R25.10.34-Repo-Complet.zip /tmp/mfw135-native.json
```

`MF_CHROMIUM` sau `--chromium` poate indica executabilul local aprobat. Scriptul creează un profil Chromium temporar și un server **doar pe 127.0.0.1**, cu trei copii ale aplicației, inventarele verificate SHA-256 și fără fișiere QA servite. Nu utilizează profilul personal, conturi, domeniul de producție sau GitHub Pages. Cod ieșire 0: verificări native locale trecute; 1: eșec; 2: restricție a mediului (BLOCKED). Nu confunda 0 cu aprobarea Android/HTTPS. Un rezultat BLOCKED nu înseamnă PASS și nu trebuie ocolite politicile de acces. În această livrare, navigarea inițială a fost blocată; verificările ulterioare ale scriptului sunt pregătite, dar neexecutate nativ.

Secvența intenționată: .33 real + fișiere compacte S10/S25/S50; upgrade explicit .34 și migrare nativă; dacă a treia copie nu încape în localStorage, import după migrare; .34→.35 real; blocare al doilea tab; acces S50; offline reload; comandă sportivă bye; restart proces/profil; export și recuperare copie anterioară. Raportul JSON trebuie păstrat. Nu simula API-ul IndexedDB în această probă.

## 2. Acceptare pe HTTPS și Android fizic, numai cu aprobarea proprietarului

Creează un origin HTTPS de staging distinct, pe care nu există date de producție. Folosește profil separat sau telefon de test. Construiește copia de aplicație cu generatorul existent `node scripts/build-r25-10-27-staging.mjs . /path/to/new-stage-directory`; nu urca repository-ul QA întreg pe un site public. Nu executa publicare sau merge fără acord.

| ID | Probă | Criteriu obligatoriu |
|---|---|---|
| A01 | Export independent al fiecărui slot .33 | JSON importabil, verificat în profil de test separat |
| A02 | Upgrade .33→.34→.35 și migrare | Același club, sezon, revizie, trofee și export; marker/pointer valide |
| A03 | Întrerupere migrare și retry | Nicio suprascriere; fie datele confirmate, fie blocare explicită, fără sloturi fictive |
| A04 | Sloturile S10/S25/S50 | Trei cariere independente accesibile, exporturi valide; măsurare cotă și timpi |
| A05 | Meci live și simulare rapidă | Confirmarea tranzacției, reload și export păstrează rezultatul |
| A06 | Două file + suspendare/revenire | Un singur scriitor, progresul confirmat păstrat |
| A07 | Eroare de stocare, import invalid | Copia anterioară intactă; fără progres fictiv; retry controlat |
| A08 | Export/restaurare copie anterioară | Confirmare explicită; celelalte două sloturi intacte |
| A09 | PWA instalată, offline și restart | Jocul se reîncarcă offline, comanda se confirmă, datele persistă |
| A10 | Actualizare și rollback de test | Resurse coerente, exporturi păstrate; fără ștergere date site |
| A11 | Mobil landscape, text mărit, teme | Acces la retry/export, Match Center, Competition Center, fără comenzi ascunse |
| A12 | Performanță S50 | Notează timpul de încărcare/validare, memorie, fluiditate, răspuns UI pe telefon; acceptare de către proprietar |

Pentru fiecare probă notează PASS/FAIL/BLOCKED, modelul telefonului, OS/browser, versiunea aplicației, tipul conexiunii, timpul, spațiul disponibil, captură/log și observația. Nu umple deliberat telefonul cu fișiere pentru a testa cota. Încearcă erorile distructive doar pe date QA.

## 3. Rollback și decizie

- .35 și .34 utilizează aceeași schemă IndexedDB, aceleași chei, marker și indicatori, același codec și aceleași reguli sportive. .33 nu citește indicatorii IndexedDB.
- Dacă migrarea este blocată, nu șterge datele site-ului și nu recrea carierele. Folosește retry și exporturile de urgență când sunt disponibile; acestea sunt copii vechi și pot să nu fie ultima revizie. Dacă baza confirmată devine accesibilă, exportă toate sloturile curente.
- Pentru revenire la .33 folosește un profil/origin de test separat și importul exporturilor JSON portabile; nu elimina indicatori sau baze de date pe originul de producție.
- GO doar cu toate probele critice executate și trecute, backup independent verificat, lipsa pierderii de progres, acceptare de performanță și acord explicit de la proprietar. FAIL/BLOCKED/NEEXECUTAT la o probă critică => HOLD. Nu deschide un nou patch fictiv de acceptare dacă lipsesc datele fizice; urmează testul efectiv și feedback-ul.
