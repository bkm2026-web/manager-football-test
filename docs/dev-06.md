# DEV-06 · MFW RPG Proiecte

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-dev06) · [Roadmap MFW RPG](mfw-rpg-roadmap.md)

Deschide **Acasă → Campus și stadion** în cariera clubului fondat cu proiecte active și economie pe trei niveluri. Dintr-o clădire apasă **Proiecte** în antet. Dacă ești pe hartă, deschide **Proiecte → Plan și bilanț**. Registrul inițial, scurtăturile și comenzile de recepție rămân disponibile.

## De la propunere la bilanț

1. **Planificare** reunește stadionul, academia, antrenamentul, centrul medical, serviciile pe stadion și cele trei roluri de personal. Selectează un proiect pentru cost, suma rămasă sau lipsă, întreținere, termen și beneficiu. **?** explică restricțiile, riscul specific și deschide accesul la finanțe. O propunere la nivel maxim dispare din listă. Extinderea stadionului pe blocuri rămâne disponibilă până la limita jocului.
2. **În lucru** arată proiectele achitate și timpul rămas. Poți derula simultan o lucrare de infrastructură și una de personal. Finalizează la prima fereastră de administrare după atingerea termenului. Recepția activează beneficiul fără o nouă plată. Comanda și recepția trec prin confirmările existente.
3. **Bilanț** reunește toate recepțiile din jurnal, inclusiv cele din cariere începute anterior. Raportul provizoriu devine anual după 365 de zile sportive de la recepție. Poți verifica întârzierea, costul inițial, întreținerea datorată și totalul. Nu este necesar să ții jocul deschis.

Responsabilul este rolul de la data comenzii. Antrenorul asistent urmărește pregătirea, fizioterapeutul centrul medical, iar scouterul academia. Pentru un post vacant sau alt tip de proiect răspunde managerul clubului. Aceasta este o atribuire informativă. Angajările ulterioare păstrează responsabilitatea inițială. Riscurile sunt explicații pentru deciziile existente. DEV-06 nu introduce întârzieri aleatorii sau penalizări.

## Cum citești rezultatele

- Pentru **serviciile pe stadion**, netul primului an este suma încasărilor din servicii minus investiția și întreținerea aferentă. Pentru **stadion**, vezi totalul biletelor în perioada de utilizare. Registrul nu permite izolarea sumelor datorate exclusiv locurilor noi.
- Celelalte proiecte arată meciurile și victoriile clubului în perioada respectivă. Rezultatele depind de toate deciziile luate la club.
- O scadență chiar în ziua recepției s-a decontat deja. Un meci jucat în aceeași zi după recepție poate aduce încasări. Calculul se oprește înaintea meciurilor din ziua aniversării și include scadența acelei zile. Reducerile sau închiderile intervenite între timp opresc partea de întreținere retrasă, fără să amestece o redeschidere ulterioară cu investiția inițială. Întreținerea arată obligațiile, inclusiv când există restanțe.
- Într-o simulare din România, serviciile au costat 899 € și au fost recepționate în ziua 25. În primele 365 de zile s-au înregistrat 18 meciuri acasă, 1.234 € din servicii și 13 scadențe de câte 15 €. Rezultatul net a fost +140 €. Exemplul descrie o singură carieră.

## Compatibilitate și verificare

[Modulul de prezentare](../js/mfw-projects.js) citește jurnalul clubului și registrul financiar, folosește ofertele și tarifele motorului și păstrează selecția doar în interfață. Nu modifică formatul salvărilor, cheile, progresia sau economia. Se păstrează avertismentele de compatibilitate pentru prima activare a funcțiilor mai vechi.

[Testele DEV-06](../tests/free-dev06.test.mjs) verifică ofertele din România și Canada, restricțiile, costurile, limitele perioadei, redeschiderea serviciilor și arhiva extinderilor. Pentru reluare folosește `node --test --test-isolation=none tests/free-dev06.test.mjs` și `npm test`.

Pe versiunea `r25.10.36-dev06`, `npm test` a trecut verificările statice 4/4, concordanța componentelor motorului, 177 de teste Basic și 65 de teste Free. Cele cinci scenarii DEV-06 au trecut și separat. `scripts/check-mfw-cx-final.py` a atins 24/24 de ținte de vizibilitate. Am verificat în Chromium comenzile simultane, recepția, anularea, persistența și navigarea la finanțe. Actualizarea DEV-05 → DEV-06 a păstrat salvarea din IndexedDB neschimbată la vizualizare, inclusiv offline.
