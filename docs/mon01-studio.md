# MON-01 — World Studio PRO și MF Store

Build `2.9.5-mon01-studio-rc1`. Bază: arhiva de test `manager-football-test-d4146a0.zip` (Club HQ LW33). Destinație: mediul de test; nu reprezintă o lansare comercială.

## Funcționalități

- Magazin Club HQ cu cinci categorii, prețuri orientative și activare demonstrativă FREE/PRO/ULTIMATE (numai în memoria sesiunii). PRO și ULTIMATE oferă momentan același editor; nu se fac plăți și nu se acordă licențe reale.
- Editor cu 12 secțiuni: cluburi, competiții, jucători, creare jucător, finanțe, manager, staff, facilități, scenarii, analiză, jurnal și simulare sezon. Extinderea păstrează aliasurile și fluxul anterior de previzualizare și confirmare. Editarea contractelor și crearea jucătorilor vizează clubul propriu; editarea jucătorilor AI are limite separate. Operațiunile incompatibile cu transferuri, proiecte sau simulări active sunt restricționate.
- Modificările de identitate nu schimbă tipul carierei autentice. Editările care afectează simularea marchează cariera Sandbox. Activarea demo nu modifică starea carierei.
- Jurnalul păstrează până la 50 de editări confirmate. Anularea ultimei editări este disponibilă în aceeași sesiune dacă starea nu s-a schimbat între timp. Backup prin exportul existent al carierei. Scrierea eșuată poate fi reîncercată fără duplicarea jurnalului.
- Trei șabloane Sandbox: Road to Glory, Fallen Giants, Academy Challenge; import/export JSON validat, aplicare doar la începutul carierei. Nu adaugă ligi, țări sau reguli noi.
- Analiză pe până la 30 de sezoane arhivate, în limita datelor existente. Simularea existentă până la sfârșitul sezonului este păstrată.

## Validare

- Motorul `js/engine.js` este identic cu cel din arhiva de bază: SHA-256 `bf9cd391ebcfd43196d3ca709a854ec29e112c9c3057b64760e0cd8750aba010`.
- În checkout-ul Cloud, toate cele 152 de verificări statice și suita `npm run test:unit` au trecut, inclusiv 7/7 teste Studio. Suitele de compatibilitate folosesc istoricul Git complet.
- Audit motor cu seed `2917`, câte un sezon în România (53 de meciuri), Anglia (57) și Canada (15), fără erori sau avertismente de simulare.
- Chromium la 390 px, pe o carieră sintetică cu IndexedDB. Au fost verificate activarea demo, exportul backupului, previzualizarea fără mutații, confirmarea și jurnalul, anularea, persistența markerului Sandbox și revenirea la FREE după reîncărcare.
- Proba PWA de actualizare de la LW33 HQ RC1 păstrează cele trei sloturi. Testul verifică respingerea unei combinații de versiuni și revenirea offline la copia anterioară când lipsește o resursă din cache.
- Workflow-ul GitHub rulează la pull request către `main`. Pentru actualizarea directă a ramurii de test au fost folosite comenzile de verificare în Cloud. Validarea pe telefon fizic și pe un cont Google Drive separat rămâne de făcut.

## Ce rămâne pentru MON-02+

Autentificare, licențe, plăți, restaurarea achizițiilor, protecția server-side, găzduire comercială adecvată. Ediția ULTIMATE distinctă, cosmeticele, pachetele comerciale și extensiile de univers sunt momentan propuneri de catalog. Nu sunt implementate sloturi suplimentare, simulare multisezon, transferuri prin editor sau editarea structurii ligilor. Markerul Sandbox este informativ, nu un sistem anti-cheat. Nu se introduc restricții noi pentru cariera gratuită.

## Import

Suprapune arhiva Ready to Upload peste checkout-ul original de test sau încarcă fișierele cu directoarele lor pe ramura/repository-ul de test bazat pe d4146a0. Nu înlocui main fără verificarea compatibilității cu versiunea curentă și aprobarea testării. Inventarul service workerului a fost regenerat pentru 23 de resurse. Pentru revenire, restaurează commitul anterior; păstrează backupurile carierelor separat.
