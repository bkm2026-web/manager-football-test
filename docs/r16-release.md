# R16 — candidat de stabilizare

**Data:** 8 decembrie 2026  
**Bază:** arhiva `Manager-Football-World-v1.0-Beta-R15.9.zip` (comentariu ZIP: `36ec5b362a1d5d2064e09d77542da42021e4db07`). Nu este un checkout Git complet și nu s-a verificat ramura remote.  
**Build PWA:** `3.1-seven-worlds-rc8-master-integration-r11-3-r16`  
**Stare:** candidat local; nepublicat, fără tag sau merge.

## Ce s-a schimbat

- **QA:** `test:unit:archive` include toate suitele unitare neistorice, inclusiv cloud resilience, offline și Master. `test:migration` conține cele șase teste Git istorice. `test:unit` și `npm test` păstrează migrarea obligatorie. `test:archive` este o cale explicită pentru ZIP, nu o validare completă de release. Testul MON04 care cumula 20 de activări și un sezon U23 este împărțit în probe cu limite de timp independente; aserțiunile sunt păstrate.
- **Master AI:** personalul specializat este îmbătrânit o singură dată pe sezon, pensionat la 68 de ani și reînnoit la expirare când există resurse. Identitatea, nivelul, experiența și salariul se păstrează la reînnoire. Rolurile esențiale au prioritate. Se respectă plafonul de 5% din venit pentru specialiști, 70% pentru salariile totale și rezerva de șase luni. Contractele active rămân valabile; specialiștii care nu pot fi reînnoiți sunt eliberați. Reînnoirea nu consumă singura angajare nouă anuală. Nivelul de recrutare și formulele sportive nu se modifică.
- **Manual:** două capitole esențiale, 7 lecții și 21 texte explicative sunt disponibile în EN; titlurile și căutarea în acestea sunt bilingve. Nu este o localizare integrală. Modul De la zero descrie ultima divizie disponibilă a țării alese; sunt clarificate sloturile și accesul PRO.
- **Disponibilitate:** README separă modul catalog, exportul drepturilor, activarea/restaurarea suspendată, instrumentele PRO cu drepturi anterioare și editorul suspendat. Nu se activează plățile sau produsele demo.
- **Compatibilitate:** versiune PWA nouă și inventar regenerat. Nicio modificare a cheilor de salvare, formatului codec, versiunii 1.0, configurației Drive/OAuth sau a catalogului de cluburi.

## Verificări

SHA-256 arhivă bază: `5d4d5e57c0f9f3142918eca51f6230544fcb87e52ba55f8cd02db8aa3925fe86`.  
SHA-256 motor R15.9: `6f2836fff5a2cfedf1eb1c0328a4625c08c2b47e3176965e2bb3d96913c9dfd5`.  
SHA-256 motor R16: `e04fef9d36eef3c50b0cdfe7cc63af1f836e57e76697ba0fd431b9922c6898dd`.

Rezultatele detaliate sunt în secțiunea QA de mai jos. Toate datele utilizate sunt sintetice.

## Rezultate QA R16

Mediu Node.js 22.16.0, npm 10.9.2; repository-ul recomandă Node 24, care rămâne de verificat. Logurile nu includ salvări ale utilizatorului. `npm test` complet și `npm run test:archive` complet NU sunt verzi. Nu se transformă timeout-ul într-un PASS. Testele noi au trecut 7/7 în rularea țintită, incluse și în grupele de mai jos (nu sunt numărate de două ori).

| Verificare | Rezultat | Dovadă |
| --- | --- | --- |
| Static (`npm run check:static`) | PASS 299/299 | [static.log](r16-qa/static.log) |
| Prima execuție `npm run test:archive` | PASS 189 cazuri TAP; FAIL 1 caz (timeout MON04; lanț oprit înainte de MON07/Master/offline/motor). LW31: 22/22 verificări. | [archive-first-run.log](r16-qa/archive-first-run.log) |
| MON04: 20 de activări și codec | PASS 20/20 subprobe în prima execuție; testul combinat a expirat înainte de validarea sezonului. Gruparea separată a activărilor nu a fost rerulată integral. | [archive-first-run.log](r16-qa/archive-first-run.log) |
| MON04: sezon U23 după separare | PASS | [u23-season.log](r16-qa/u23-season.log) |
| MON07 separat | PASS 8/8 | [mon07.log](r16-qa/mon07.log) |
| Master (concurență 2) | PASS 80/80 | [master.log](r16-qa/master.log) |
| Offline separat | PASS 8/8 | [offline.log](r16-qa/offline.log) |
| Original, ROU/ENG/CAN, un sezon fiecare | PASS 3/3; seed 2917, Accesibil, 54/55/17 meciuri; zero erori/avertismente | [original-seasons.log](r16-qa/original-seasons.log) |
| Master, Canada, un sezon + trecere în sezonul 2 | PASS: 16 meciuri, 39.990 meciuri AI, codec valid, zero erori/avertismente | [master-season.log](r16-qa/master-season.log) |
| Migrare exactă din R15.9 Original și Master | PASS 2/2; Canada, seed 2917, după un meci, fingerprint păstrat | [migration-r15.9.log](r16-qa/migration-r15.9.log) |
| Șase migrări istorice din Git | BLOCKED: arhiva nu conține `.git` | [git-history-blocked.log](r16-qa/git-history-blocked.log) |
| Browser Chromium / Playwright din proiect | BLOCKED: dependența fixată nu poate fi descărcată (DNS); smoke Python Playwright/Chromium pornește dar navigarea locală este blocată de administrator. Nu sunt rezultate de browser. | [browser-blocked.log](r16-qa/browser-blocked.log) |
| Android fizic, Google Drive/OAuth real, 10–25 sezoane | NOT RUN: necesită mediu/cont/dispozitive și simulări suplimentare. | — |

Total distinct din grupele cu rezumate TAP executate: **286 cazuri PASS**, fără dublarea rulării țintite; timeout-ul inițial este raportat separat. Verificările LW31 și cele statice sunt distincte de TAP. Au fost inspectate și 58/58 referințe ale fișierelor de test în comenzile npm. Manualul a trecut și o probă de generare HTML în VM RO/EN (nu browser).

### Porți de acceptare înainte de publicare

| ID | Scenariu | Rezultat așteptat | Stare |
| --- | --- | --- | --- |
| QA-01 | Checkout Git complet: `npm ci`, `npm test` (Node 24) | Toate suitele trec inclusiv migrările istorice și browser | Deschis |
| QA-02 | R15.9 instalat pe Android, trei cariere de test (una Master); export înainte de actualizare | După actualizare: aceleași sloturi, club, sezon, lot, buget și profil | Deschis |
| QA-03 | R16 în Chromium/Android, pornire online și apoi offline, reîncărcare | Meniu, fonturi, manual, meci, salvare și reluare funcționale; fără eroare | Deschis |
| QA-04 | Salvare locală, export `.json.gz`, import într-un slot liber, reîncercare la eroare, două file | Nicio pierdere sau suprascriere tăcută; copie anterioară recuperabilă | Deschis |
| QA-05 | Drive real cu două dispozitive, conexiune, cont schimbat, sesiune expirată, revizii concurente | Copiile divergente rămân disponibile; salvarea locală independentă de cloud | Deschis |
| QA-06 | RO/EN pe ecran mic și desktop; caută în manual, începe o carieră De la zero în Canada | Lecțiile și căutarea funcționează; ultima divizie este corect descrisă; schimbarea limbii păstrează datele | Deschis |
| QA-07 | Cariere Master de 10 și 25 de sezoane, mai multe seed-uri și economii | Reguli invariabile, staff viabil și distribuții financiare acceptate | Deschis |

**Nu șterge datele site-ului pentru actualizare.** Exportă mai întâi carierele importante. Testează pe un profil separat; nu folosi salvarea principală pentru QA. La revenire, păstrează exportul R16 și folosește un backup anterior compatibil dacă versiunea veche nu acceptă salvarea nouă. Proprietarul aprobă merge, tag și publicare.

## Următoarele priorități

1. Închide QA-01–06 pe dispozitive și cont Drive de test. Dacă apare risc de pierdere a progresului, oprește lansarea.
2. Extinde auditul de piață de la 17 la toate asociațiile din fiecare univers, cu tratarea corectă a primului sezon parțial. Nu modifica multiplicatorii economici înainte de măsurare.
3. Termină traducerea manualului, traseele de onboarding și măsurătorile pe telefon.
4. Calibrează nivelurile și efectele staffului în Master numai după simulări multianuale; nu adăuga bonusuri neverificate în acest patch.
