# DEV-02 · MFW RPG Staff

[Deschide jocul de Test](https://bkm2026-web.github.io/manager-football-test/) · [Roadmap](mfw-rpg-roadmap.md) · [Analiza promovărilor](bal-08.md)

## Cum verifici într-o carieră

1. Deschide clubul fondat de tine și intră în **Acasă → Staff** înaintea unei etape de campionat. Dacă ești pe telefon, ține-l orizontal. Într-o carieră cu postul liber intervine secundul interimar.
2. Verifică numele adversarului și planul propus. Apasă **?** pentru diferența estimată dintre titulari, instrucțiuni și riscuri.
3. Alege ce vrei să facă stafful la începutul partidei. Poți reveni asupra alegerii înainte de start.
4. Joacă sau simulează etapa. După raportul meciului continuă până la pregătirea următoarei etape. În **Staff**, deschide rândul cu scorul pentru a vedea cine a propus planul și ce ai decis.
5. În **Personal și contracte** poți recruta antrenorul asistent. După finalizarea recrutării, compară specialiștii, costul și termenul contractului. Alegerea unei tactici este gratuită.

| Control | Efect în campionat | Durată |
| --- | --- | --- |
| Aprobă | Folosește planul propus în momentul aprobării. Păstrează formația, titularii, lățimea și construcția. | O etapă |
| Refuză | Pornește cu tactica ta, inclusiv atunci când titularii și antrenamentul sunt delegate. | O etapă |
| Deleagă | Recalculează instrucțiunile înaintea fiecărei etape, inclusiv în simulările rapide. | Până la preluare manuală, schimbarea tactică sau plecarea de la club |
| Reconsideră / Preia manual | Retrage decizia pentru etapa următoare sau oprește delegarea tactică. Restul delegărilor rămân cum le-ai setat. | Imediat |

Planul de bază rămâne disponibil în ecranul tactic. Schimbarea planului sau a formației de campionat îți redă controlul. Asistentul live poate interveni după start conform modului selectat. Cupele și mandatele la alte cluburi au propriile comenzi.

## Cine face recomandarea

În lipsa unui specialist, recomandarea folosește prioritatea staffului tehnic. Dacă nu ai recrutat încă un antrenor, secundul interimar are un profil analitic. Specialistul aflat sub contract are prioritate până la expirarea contractului. Numele, salariul și data expirării provin din registrul clubului. Caracterul derivă din specializare, fără o tragere la sorți suplimentară.

| Specializare | Caracter | Efect |
| --- | --- | --- |
| Tineri | Curajos | Propune atacul și la un avantaj mai mic. |
| Lot complet | Analitic | Păstrează echilibrul când echipele au valori apropiate. |
| Seniori | Prudent | Cere un avantaj mai mare pentru atac și recomandă mai devreme apărarea. |

Motorul compară media valorilor din primul 11 ales cu cea a titularilor probabili ai adversarului. La diferența în favoarea clubului adaugă 1 pentru profilul curajos sau scade 1 pentru cel prudent. Acest ajustaj influențează doar selecția planului. Nu schimbă atributele sau puterea echipei.

- Peste +2 propune atac cu linie înaltă, presing sus și ritm rapid. Dacă cel puțin doi titulari de câmp au energia sub 76%, propune în schimb echilibru.
- Sub −2 propune apărare cu linie joasă, presing redus și ritm lent.
- În celelalte situații propune echilibru, linie medie, ritm și presing echilibrate.

Acest calcul folosește primul 11 ales și energia curentă. În [experimentul BAL-08](bal-08.md) scriptul compara cei mai buni 11 jucători din fiecare lot indiferent de post. Rezultatele acelui experiment nu reprezintă o rată de promovare garantată pentru DEV-02.

## Compatibilitate și verificări

Funcția folosește carierele clubului fondat cu sistemul de management, motorul unificat, instrucțiunile avansate și contextul tactic BAL-02 active. Carierele fără acești indicatori continuă cu regulile anterioare. Nu există activare automată la încărcare sau la import. Cheile de stocare și formatul exterior rămân aceleași.

În urma deciziei se păstrează opțional în `managementBasic` instrucțiunea `tacticalDuty`, iar la start se reține `lastStaffPlan`. Se păstrează numai ultima decizie din sezonul curent. Scorul este citit din rezultatele existente. O comandă venită de la o revizie veche se respinge. Păstrează un export JSON înainte de actualizare.

```sh
node --test --test-isolation=none tests/free-dev02.test.mjs
npm run bal:depth:quick
npm test
```

[Testele dedicate](../tests/free-dev02.test.mjs) acoperă sesiunea de salvare, acceptarea, refuzul, delegarea, editarea manuală, plecarea de la club, lipsa contextului tactic și contractele de antrenor.

## Comparație în România · Primul sezon în D5

Am reluat cele cinci starturi din [BAL-08](bal-08.md) cu aceleași delegări pentru titulari, pregătire, contracte, transferuri și academie. Am adăugat doar delegarea planului de campionat. Fiecare parcurs are 38 de etape. Coloanele de mai jos numără planurile de start, indiferent de intervențiile ulterioare.

| Start | Staff anterior, puncte (loc) | Cu DEV-02, puncte (loc) | Atac | Echilibru | Apărare |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 53 (10) | 59 (3) | 5 | 17 | 16 |
| 2 | 47 (12) | 69 (2) | 4 | 22 | 12 |
| 3 | 54 (10) | 59 (6) | 3 | 16 | 19 |
| 7 | 58 (5) | 69 (1) | 11 | 18 | 9 |
| 42 | 64 (6) | 60 (5) | 10 | 20 | 8 |

Media a crescut de la 55,2 la 63,2 puncte. În patru cariere echipa a obținut mai multe puncte, iar în a cincea a pierdut patru. Două cluburi au promovat din prima încercare. Aceste cinci exemple nu stabilesc dificultatea pentru toate țările sau probabilitatea unei promovări în trei sezoane.

Într-o rulare separată cu motorul public și doar tactica delegată, am verificat 38 de etape de campionat, două meciuri de cupă, reîncărcări și intrarea în sezonul doi. Fără noua delegare, două cariere BAL-07 au păstrat salvări identice la nivel de octet după aceleași 8 și respectiv 4 comenzi.

## Regresie și balans

Am rulat `npm run bal:depth:quick` pe versiunea anterioară (`4010d73`) și pe DEV-02, fără a activa noua delegare. Rezultatele celor 15 variante pe 4 cariere în două stadii sunt identice în ambele rapoarte. În fiecare rulare, 3 din 5 ținte BAL-02 sunt atinse.

| Indicator | Înainte | După | Țintă |
| --- | ---: | ---: | --- |
| Avantajul celei mai bune alegeri fixe (4-5-1) | +7,8 | +7,8 | Cel mult +3 puncte |
| Alegeri fixe sub −8 puncte | 0 | 0 | 0 |
| Adaptare la adversar peste cea mai bună alegere fixă | +11,9 | +11,9 | Cel puțin +4 puncte |
| Mentalități care câștigă cel puțin un context | Atac și apărare | Atac și apărare | Toate trei, inclusiv echilibrul |
| Efectul unui prim 11 slab | −26,4 | −26,4 | Cel mult −8 puncte |

Avantajul formației 4-5-1 și lipsa unui context câștigător pentru mentalitatea echilibrată rămân de analizat la BAL-02.

Verificarea `npm test` a trecut toate cele 4 controale statice, verificarea părților motorului, 177 de teste Basic și 61 de teste Free. Rularea separată `node --test --test-isolation=none tests/free-dev02.test.mjs` a trecut cele 5 scenarii DEV-02. În Chromium am verificat fluxul până la scor și revenirea la control manual, la 844 × 390 (România) și 1440 × 900 (Canada).
