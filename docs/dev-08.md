# DEV-08 · MFW RPG Dynasty

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-dev08) · [Roadmap](mfw-rpg-roadmap.md) · [Finanțarea proiectelor](dev-07.md)

Deschide **Acasă → Agenda managerului → Dynasty**. În ecranul de manager găsești și un buton **Dynasty** lângă **Profil și palmares**. Funcția este disponibilă în cariere cu economie globală, motor unificat și proiecte active. Deciziile se iau între meciuri, când conduci clubul fondat. Poți continua întreaga carieră cu același manager.

## Relații

Poți accepta explicit câte un angajament din fiecare categorie pe sezon. Înainte de confirmare, apasă **?** pentru condiții. Consultarea și anularea dialogului lasă salvarea intactă.

| Angajament | Dovadă | Ce se întâmplă la plecare |
| --- | --- | --- |
| Promisiunea ta către un jucător de cel mult 21 de ani | Încă 90 de minute în campionat între confirmare și finalul sezonului curent. Se verifică identificatorul jucătorului și diferența față de minutele deja jucate. | Plecarea ta, transferul jucătorului sau o accidentare activă la închiderea sezonului închid fără penalizare o promisiune încă neîndeplinită. |
| Angajamentul clubului față de academie | Cel puțin o promovare din academie în lotul de seniori pe parcursul sezonului următor. Se acceptă și o promovare delegată. | Angajamentul și termenul rămân la club. Arhiva arată autorul și managerul responsabil la închiderea sezonului scadent. |

Un debut în meci și promovarea la seniori sunt evenimente distincte. Pentru academie am ales promovarea în lot, urmărită deja în registru. Dacă la termen conduci alt club, angajamentul rămâne în memoria clubului fondat și rezultatul nu se atribuie personal. O promisiune cu date lipsă apare ca atare, fără sancțiune automată.

Încrederea jucătorilor și cea a academiei se calculează separat pentru persoana curentă. Mai multe promisiuni respectate decât ratate înseamnă încredere ridicată, egalitatea înseamnă neutru, iar mai multe ratări înseamnă încredere scăzută. Această evaluare are rol informativ. Rezultatele meciurilor, bugetul și criteriile de promovare rămân independente.

## Succesiune

1. Alege **Fost căpitan**, **Director** sau **Membru al familiei** și introdu numele. Creezi un personaj. Niciun jucător din lot nu este retras prin această alegere.
2. Verifică soldul, proiectele, restanțele și scadențele active. Confirmă desemnarea sau continuă cu managerul actual. Poți retrage desemnarea până la schimbarea sezonului. Demisia și acceptarea unei oferte la alt club o anulează.
3. La trecerea în sezonul următor începe noul mandat. Managerul pornește cu reputația inițială de 15/100. Ofertele sale țin cont de propriile rezultate. Schimbarea clubului de către aceeași persoană păstrează reputația și istoricul acelei persoane.

Clubul păstrează lotul, activele, personalul, proiectele, creditele, sponsorizările, obligațiile, palmaresul și istoria. Se aplică în continuare decontările și actualizările obișnuite de la schimbarea sezonului. Predarea în sine nu generează o înregistrare financiară.

## Memorie și presă

În **Memorie** găsești promisiunile, rezultatele lor și schimbările de conducere. Selectează un manager pentru rezultatele sale în campionat, cupe, mandatele la alte cluburi și evoluția reputației. După o decizie, **Agenda managerului → Știri → Presa locală** oferă o scurtă relatare și acces la memorie. Relatările sunt generate local din datele carierei.

## Compatibilitate și verificare

Exportă o copie JSON înainte de prima decizie. Marcajul opțional `dynasty.version = 1` apare numai după confirmare. Carierele anterioare păstrează istoricul, fără promisiuni atribuite retroactiv. Folosește DEV-08 sau o versiune compatibilă după activare. Versiunile vechi nu gestionează predarea și separarea palmareselor.

- `node --test --test-isolation=none tests/free-dev08.test.mjs` verifică importul, reluarea, comenzile expirate, retragerea desemnării, demisia, transferul jucătorului și toate cele trei variante de succesiune pornind de la același final de sezon. Compară lumea și finanțele cu o trecere de sezon fără predare.
- În simularea din România, fondatorul a încheiat S1 cu 13 victorii, 9 egaluri, 16 înfrângeri și reputație 48/100. La începutul S2, noul manager avea 15/100 și o rată a clubului de 539 €. La începutul S3, istoricul celei de-a doua persoane cuprindea separat 17 victorii, 9 egaluri și 12 înfrângeri.
- Pragurile de 90 de minute și o promovare sunt alegeri de calibrare pe Test. Verificările pe 50–100 de sezoane și dimensiunea arhivelor rămân pentru DEV-11 și BAL-18.
