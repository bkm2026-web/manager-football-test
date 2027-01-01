# UX-01 — Centru de comandă compact

Build `2.9.5-ux01-centru-rc1`, candidat TEST. Bază: `b80dfd09edc0f25ea9abd98a2c65dd2a295b5987`, MON-03.

## Modificări

- Patru panouri, fără listele redundante ale centrului vechi. Cardul meciului păstrează comenzile existente și ajutorul contextual. Rutele către secțiunile meciului rămân accesibile.
- Lista unică de priorități deduplică după categorie: buget, salarii, sponsor, aprobări staff, presă, lot, contracte, oferte, academie. Primele trei elemente sunt vizibile; restul se pot extinde. Avertismentele despre titulari și rotație sunt reunite cu starea lotului.
- Rezumatul clubului afișează clasarea, încrederea și obiectivul, lotul și o scurtătură către Finanțe detaliate. Bugetul apare în antet. Raportul salarial și calculele financiare se văd în Finanțe detaliate.
- Ultimul rezultat este prezentat compact, alături de navigarea către ecranele dedicate. Pe mobil, antetul centrului ascunde detaliile lungi și butoanele redundante; Joc și Ghid rămân accesibile din meniul complet. Datele de sezon rămân în conținut. Alte ecrane, meciul live și finalul de sezon păstrează comportamentul anterior.
- Tutorialul este integrat în centrul meciului. Panoul provocării și opțiunile de identitate premium sunt grupate în rezumatul clubului. Nu schimbă produsele sau drepturile de acces.
- Nicio modificare a motorului sau formatului salvărilor. SHA-256 engine.js: `d6dcafdd14467c4731b1af35e2b233b3181858551a8dd8943ed47ff5d1c9834c`.

## Verificări

- Static: 167/167; Club HQ: 11/11, inclusiv deduplicare, aprobări staff și avertismente de titulari/rotație. Sintaxa testului browser verificată cu Node.
- Chromium, resurse inline, carieră sintetică România, seed 2917, cu 3 contracte și o ofertă. La 390 px, înălțimea conținutului #view a scăzut de la 3092 la 1040 px (66,4%); antetul 85 la 66 px; panourile 10 la 4. Rezultatele sunt măsurate pe această carieră, nu reprezintă o garanție pentru orice salvare.
- La 320/390/768/1536 px: fără depășire orizontală. Navigare contracte, tactică, analiză, tutorial, Joc și ajutor contextual: trecută. Starea carierei nu s-a modificat la schimbarea rezoluției. Test de stres: șapte categorii unice, trei vizibile, toate accesibile după extindere. Zero erori JavaScript observate.
- Test browser de regresie adăugat pentru CI. Inventarul PWA regenerat și validat static.

## Verificări la instalarea în Cloud

- Au trecut verificările statice (167/167), testele unitare și simularea unui sezon în România, Anglia și Canada cu seed `2917`.
- Chromium a verificat afișarea centrului la 320, 390, 768 și 1536 px, alertele unice, afișarea primelor trei alerte și extinderea listei, meniul Joc și rutele către contracte și analiză. Probele au folosit cariere sintetice.
- Actualizarea PWA de la MON-03 a păstrat toate cele trei sloturi de test. Testul verifică și revenirea offline la copia anterioară când lipsește o resursă din cache.
- Validarea pe telefon fizic și pe un cont Google Drive real rămâne separată.

Pe site-ul de test am verificat Tactică, Calendar, simularea rapidă, ultimul rezultat, pornirea și redeschiderea offline a unui meci live și ecranul după încheierea sezonului.
