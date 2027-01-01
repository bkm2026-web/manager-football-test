# MON-02 — produse premium funcționale

Build `2.9.5-mon02-products-rc1` · candidat TEST · bază `d4146a0` + MON-01.

## Principii

- FREE păstrează motorul complet, toate țările și dificultățile existente, stafful, recomandările și funcțiile normale. Nu există plăți, conturi comerciale, licențe reale sau date de card. Activările demo sunt numai în sesiune; salvările personalizate rămân.
- Editor individual: funcțiile Studio MON-01. PRO: Studio + editare în masă OVR pentru lot/academie, analiza tuturor sezoanelor încă arhivate, indicatori și export CSV, simulare avansată. ULTIMATE: PRO + cele 4 provocări și 4 colecții vizuale. Pachetele de capital sunt separate și reutilizabile în demo; PRO permite și editarea directă a capitalului. Activarea unui produs individual nu acordă întreaga ediție PRO.
- Cele patru provocări au condiții inițiale distincte și obiective urmărite din datele carierei. Se aplică numai înaintea primei etape, fără redresare/proiecte active, și marchează cariera Sandbox. Road to Glory: titlu în prima ligă; Fallen Giants: titlu/cupă internă; Academy Challenge: cinci absolvenți în lot; World Tour: minimum două țări antrenate. World Tour înlocuiește propunerea World Expansion (nu adaugă țări ori campionate). Nu forțează promovări, trofee sau transferuri de manager.
- Cele patru colecții oferă 3 modele premium și modelul standard: tricouri, embleme, accente cromatice și finisaje pentru planul stadionului. Se previzualizează și se salvează în carieră. Nu modifică bugetul, capacitatea, ratingul sau bonusurile. Stilul clubului este asociat identității clubului curent; tema este la nivelul carierei. Personalizarea unui alt club înlocuiește setul vizual de club anterior; nu este o bibliotecă multi-club.
- Capital demo: +500.000/+2.000.000/+10.000.000/+50.000.000 EUR. Confirmare obligatorie, intrare în registru de capital propriu, nu venit recurent, marker Sandbox. Se păstrează verificările de integritate și restricțiile editorului.
- Simularea PRO folosește funcțiile existente `runStep()` și `newSeason()` într-o copie Worker. Limite de 1–100 meciuri sau 1–3 sezoane; obiective promovare/trofeu cu limită de maximum 3 sezoane. Ofertele și aprobările staffului opresc simularea; demiterea o oprește. Trecerea de sezon este opțională și folosește expirările și regulile normale. Anularea aruncă copia neaplicată. Nu este necesar să folosești editorul Sandbox pentru simulare sau analiză.

## Verificări executate

- SHA-256 `js/engine.js`: `bf9cd391ebcfd43196d3ca709a854ec29e112c9c3057b64760e0cd8750aba010`, identic cu baza MON-01 și arhiva originală. Resursele PWA regenerate.
- 152/152 verificări statice; Studio 10/10 (7 MON-01 + 3 MON-02); LW31/LW32 27/27; HQ 8/8.
- Chromium cu DOM real, carieră sintetică România, seed 2917 și stocare simulată prin codec-ul real: toate cele 12 pachete individuale (4 vizuale, 4 capital, 4 provocări) au fost aplicate și salvate. Verificată anularea previzualizării, diferența dintre ediții, editarea în masă a academiei, controalele de analiză și simulare, recitirea metadatelor, lățimile 320/390/768/1536 px. Zero erori JavaScript observate în probă. Capturile sunt realizate din acest test.
- Motor real prin Node VM: Canada seed 2917, un meci, apoi o probă distinctă de trecere de sezon + un meci. Fixture-ul finalului de sezon a fost pregătit explicit fără oferte/propuneri restante; produsul nu le elimină. Salvările rezultate trec `validateSave`. Script reproductibil `node scripts/check-mon02-worker.mjs`. În teste unitare cu motor simulat: 3 sezoane, opriri la obiectiv/oferte/aprobări și fără autorizarea trecerii de sezon.
## Verificări la instalarea în Cloud

- Bază `4fd3a53`. Au trecut `npm run check:static` (152/152), `npm run test:unit` și simularea unui sezon în România (53 de meciuri), Anglia (57) și Canada (15) cu seed `2917`. Scriptul Worker a verificat un meci în Canada și trecerea de sezon urmată de încă un meci.
- Chromium a descărcat și verificat fișierul CSV, a pornit Worker-ul pentru un meci și a verificat rezultatul în salvarea locală. Au trecut exportul de backup, persistența personalizărilor în IndexedDB și resetarea ediției demo după reîncărcare.
- Proba PWA de actualizare de la MON-01 a păstrat toate cele trei sloturi și a verificat revenirea offline la copia anterioară când lipsește o resursă din cache.
- Workflow-ul GitHub rulează la pull request către `main`. Verificările pentru actualizarea directă a ramurii de test au rulat în Cloud. Validarea pe telefon fizic și cu un cont Google Drive separat rămâne de făcut.

## În afara acestei livrări

Sloturile active suplimentare, noi țări/ligi, editarea structurii competițiilor, crearea cluburilor noi prin Studio, licențierea comercială și plățile reale nu sunt implementate și nu sunt promovate ca beneficii disponibile în magazin. Prețurile sunt orientative. Nu există protecție comercială în codul local. Nu publica pe main înainte de verificarea TEST.
