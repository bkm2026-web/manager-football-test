# MF-LW31 — candidat de lansare RC1

Bază LW29J, SHA-256 engine anterior `6fa313d25bc16263a833421be47aa42db7cbc50a969194b997e6dcf3591cbf94` (validarea de 100 de sezoane din LW30). Candidat `2.9.4-lw31-rc1`, SHA-256 engine `32b4425fa845d2ca6a6aa2a521a4ad21bce659c8d4f668d652ebc8f5b3fc43af`. Nicio publicare. Nu s-au modificat constantele xG, funcțiile de putere, salariile sau formulele economice E2. D3 modifică alegerea planului tactic, astfel că rezultatele meciurilor se pot schimba.

## Clubul propriu
Identificatorul stabil al clubului fondat se păstrează în salvare (`ownedClubLW31`), inclusiv la schimbarea locului de muncă; protecția se aplică numai când utilizatorul conduce clubul său. La eșecul sportiv sau financiar, fondatorul poate rămâne la încredere 0, cu ultimatum, retrogradări, sancțiuni FFP și redresare neschimbate; nu mai este blocat de `fired`. La cluburi preluate, demiterea continuă să existe. Salvările anterioare în care utilizatorul este încă la clubul fondat și este demis sunt deblocate la migrare. Se păstrează reputația, istoricul, jucătorii, bugetul și numărul demiterilor istorice; statutul curent este schimbat în ultimatum. Pentru salvări vechi după plecarea din clubul fondat, originea de proprietate nu poate fi dedusă sigur și nu este inventată.

## Inițializare (decizie de calibrare RC1)
Valorile sunt reputație/încredere, ambele pe 100. Reputația pornește de la zero pentru De la zero și nu depășește 30 la niciun start; plafonul ulterior rămâne 100, podeaua reputației devine 0. Valorile se afișează în rezumatul wizardului. Nu se resetează salvările existente.

| Scenariu | Accesibil | Realist | Expert |
|---|---:|---:|---:|
| De la zero | 0/60 | 0/50 | 0/40 |
| Carieră liberă | 25/70 | 20/60 | 15/50 |
| Salvarea clubului | 15/50 | 10/40 | 5/30 |
| Generația de aur | 20/65 | 15/55 | 10/45 |
| Carieră mondială | 30/65 | 25/55 | 20/45 |

## D3 — diferențiere
Nivelul 3 păstrează politica anterioară. Nivelul 4 adaugă câteva reguli condiționale. Nivelul 5 poate compara mai multe profiluri tactice și formații fezabile, folosind modelul existent, scorul, oboseala, efectele pozițiilor, stilul adversar și costul schimbării. Mai multe momente de analiză, nu schimbări obligatorii. Fără acces la rezultate viitoare, cote impuse sau bonus nou de putere. Păstrează planul dacă avantajul estimat este mic. Prioritatea pentru urgențe și autoritatea manuală/aprobare/auto rămân. Varianta A bazată doar pe reacții mai rapide a fost respinsă (360 probe/nivel, 1,372 vs 1,383 puncte/meci). Varianta B selectată:

| Set | Probe/nivel | Puncte/meci 3 | Puncte/meci 5 | xG AI 3 | xG AI 5 | xGA AI 3 | xGA AI 5 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Seed 8917, 5 profiluri, 3 gapuri | 720 | 1,539 | 1,593 | 1,533 | 1,644 | 1,501 | 1,487 |
| Seed 73129, 7 profiluri, 3 gapuri | 1008 | 1,376 | 1,420 | 1,416 | 1,520 | 1,367 | 1,354 |
| Total | 1728 | 1,444 | 1,492 | 1,465 | 1,572 | 1,423 | 1,409 |

3456 probe detaliate pentru varianta selectată. Perspectiva AI (coloana `l` din JSON este victoria AI, `xga` este xG AI). Seeduri comune în fiecare pereche, loturi standardizate, teren alternat, adversar cu staff tehnic neschimbat; intervalul 1–90 prin `playHalf`, nu un meci live complet. Eșantioanele susțin un avantaj modest, nu o garanție și nu o demonstrație a rentabilității universale. Un sezon complet controlat pe același club matur de la S77, nivel decizional fixat, staff real și salarii nemodificate: nivel 3 locul 3 (55 meciuri), nivel 5 locul 2 (53 meciuri), zero erori sau încălcări manuale. Un singur sezon nu stabilește superioritate pe termen lung.

## Teste
- 26/26 verificări dedicate pentru fiecare dintre checkpointurile reale sintetice LW30 demise (Accesibil S17 și Expert S70): matricea 15 combinații, trei inițializări reale, protecția fondatorului, criza financiară, reputația 0, identitatea clubului, migrare și roundtrip compact, intrare în sezonul următor. 52 execuții, nu 52 teste distincte.
- Cariera recuperată Accesibil: S18 finalizat, locul 2, 25 meciuri, 167 execuții delegate, zero încălcări ale modului manual, fără demitere și fără erori. Un avertisment de salarizare în reconstrucție.
- Verificări statice 117/117. Suita unitară standard 29/35; șase teste de migrare istorice blocate de absența istoricului Git (git show). Standard engine România 1/1 (53 meciuri, zero erori/avertismente); limita de execuție a întrerupt comanda înaintea finalizării tuturor țărilor. Audit nativ direct separat Anglia 1/1 (57), Canada 1/1 (15), zero erori/avertismente; nu este aceeași execuție VM standard. Plus cele două sezoane controlate staff de mai sus.
- Browser: server local a răspuns HTTP 200, Chromium headless a expirat fără DOM. Browser/IndexedDB real/PWA offline/telefon/OAuth-Drive NOT VALIDATED. Catalogul are 152 clasificări rurale în așteptare. Nu s-a repetat testul de 100 sezoane după D3; LW30 validează baza, nu RC1 integral.
- Actualizat manifest, ambele pagini active, inventarul SHA-256 PWA; păstrate intrările vechi, formatul și cheile de salvare, index1.0.html și configurația Drive. Nu se modifică main sau deploymentul.

## Reproducere
Din rădăcina aplicației. Extrage checkpointurile respective din MF-LW30-validare.zip, fără a folosi salvări personale:
- `node tests/lw31.test.mjs /cale/lw30/accesibil/ro-l4-accesibil-8917-direct.json.checkpoint` și analog pentru `lw30/expert-2917/ro-l4-expert-8917-direct.json.checkpoint`.
- `KIND=decision N=48 PROBE_SEED=8917 PROBE_SET=first ORIGIN=/cale/lw30/actual-3/ro-l4-accesibil-8917-direct.json.checkpoint OUT=probe-d3b.json node validation/lw31/probe.mjs d3`.
- Pentru al doilea set `PROBE_SEED=73129 PROBE_SET=heldout OUT=probe-heldout.json`, restul identic.
- `node validation/lw31/full-season.mjs /cale/checkpoint 3` și analog 5 pentru origine actual-3. Fără nivel pentru recuperarea fondatorului. `node validation/lw31/full-season.mjs Anglia` și analog Canada.
- `npm run check:static`, `npm run test:unit`, `npm run test:engine`, `npm run test:browser` într-un checkout complet și mediu de browser funcțional.

## Decizie
RC1 este candidat de producție, nu release certificat. Închidem intervențiile de design cerute; rămân porțile de validare browser, salvări reale și offline, plus regresii istorice și anduranță pe buildul nou. Nu recomand modificarea suplimentară a formulelor sportive doar pentru a forța o diferență mai mare între nivelurile staffului.
