# BAL-08 · Drumul din D5

[Încearcă demonstrația pe site-ul de test](https://bkm2026-web.github.io/manager-football-test/docs/drumul-din-d5.html)

**Prima evaluare pe Test** · [Roadmap MFW RPG](mfw-rpg-roadmap.md) · [DEV-01](dev-01.md) · Motor `r25.10.36-bal07`

În primele trei sezoane au promovat **14 din 20** de cluburi cu cinci sarcini delegate staffului și **20 din 20** când un script a adaptat și tactica la fiecare adversar. Am urmărit aceleași 20 de starturi și pe piața BAL-06. Toate cele 60 de cariere au încheiat cinci sezoane, fără erori tehnice. Este un prim diagnostic pentru D5. Motorul, interfața și salvările rămân neschimbate.

## Prima promovare

| Scenariu | S1 | S2 | S3 | S4–5 | Fără promovare după S5 | Retrogradări în toate ligile |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Staff | 5 | 6 | 3 | 1 | 5 | 1 |
| Tactică adaptată | 11 | 6 | 3 | 0 | 0 | 2 |
| Staff BAL-06 | 9 | 3 | 4 | 3 | 1 | 2 |

Retrogradările se numără separat. În Brazilia, startul 42 cu staff a promovat în S3, a retrogradat în S4 și a încheiat S5 pe locul trei în D5. Prima promovare rămâne înregistrată în S3.

| Țară | Disponibil la fondare | Staff până în S3 | Adaptat până în S3 | BAL-06 până în S3 | Staff fără promovare după S5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| România | 19.000 € | 2/5 | 5/5 | 3/5 | 3/5 |
| Anglia | 27.500 € | 4/5 | 5/5 | 5/5 | 1/5 |
| Brazilia | 20.500 € | 3/5 | 5/5 | 3/5 | 1/5 |
| Gibraltar | 18.500 € | 5/5 | 5/5 | 5/5 | 0/5 |

## Ce a făcut diferența în primul sezon

| Media pe scenariu | Puncte | Față de locul 2 | Directe din 12 | Salarii | Achiziții | Jucători cumpărați | Calitatea achizițiilor |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Staff | 60,85 | −7,90 | 4,30 | 4.681 € | 18.955 € | 1,45 | 54,66 |
| Tactică adaptată | 69,50 | +0,15 | 5,70 | 4.676 € | 19.513 € | 1,50 | 53,97 |
| Staff BAL-06 | 62,90 | −5,60 | 5,10 | 4.701 € | 18.488 € | 1,40 | 55,50 |

**Tactica.** În 15 perechi planul adaptat a adus mai multe puncte, într-una același punctaj și în patru mai puține. Diferența medie a fost de +8,65 puncte. În startul 7 din România, ambele scenarii actuale au plătit 21.400 € pentru doi jucători de aceeași calitate medie (47) și 4.213 € pentru salarii. Punctajul a crescut de la 58 la 64, iar prima promovare a venit în S2 în loc de S3. În startul 7 din Anglia, stafful a promovat în S1 cu 68 de puncte. Cu tactică adaptată clubul a făcut doar 56 și a promovat în S2.

**Piața.** Cu staff, regula BAL-07 a produs mai multe puncte decât BAL-06 în opt starturi, același punctaj în trei și mai puține în nouă. Trei cluburi au promovat în intervalul țintă numai cu vechea piață, unul numai cu cea nouă. Este prea devreme să atribuim întârzierile exclusiv protejării titularilor. În toate scenariile costul proiectelor noi ale managerului a fost zero. Efectul investițiilor rămâne de măsurat.

**Cele cinci cluburi rămase în D5.** La începutul S5, trei aveau un prim 11 peste media rivalilor. În România, startul 42 a terminat S2 pe locul trei, la egalitate de puncte cu locul doi, apoi S3 pe locul 18 deși pornea cu un avantaj de 2,6 la valoarea primului 11. În startul 3 din aceeași țară, clubul a rămas sub media adversarelor în toate cele cinci sezoane. Merită urmărite separat departajările, selecția titularilor și planul de joc.

## După D5

Fiecare celulă arată **promovări / retrogradări / perioade încă deschise** la prima ședere neîntreruptă în divizia respectivă. Numărăm doar cluburile care au jucat efectiv cel puțin un sezon acolo. O promovare din D2 la finalul S5 poate fi observată fără să știm încă rezultatul din D1.

| Scenariu | D4 | D3 | D2 | Au jucat în D1 |
| --- | ---: | ---: | ---: | ---: |
| Staff | 5 / 1 / 9 | 5 / 0 / 0 | 4 / 0 / 0 | 1 |
| Tactică adaptată | 11 / 1 / 8 | 5 / 1 / 2 | 5 / 0 / 0 | 3 |
| Staff BAL-06 | 6 / 2 / 8 | 4 / 0 / 1 | 3 / 0 / 0 | 2 |

**Toate promovările din D2 au venit din Gibraltar.** Acolo, diferența dintre valoarea medie a primului 11 al cluburilor AI din D1 și cea din D5 la fondare este 20,01. În Brazilia este 34,85, în Anglia 35,92 și în România 37,37. În Gibraltar, toate cele cinci cluburi cu staff au promovat din D4 la prima încercare. În celelalte trei țări niciunul dintre cele zece cluburi cu staff care au jucat în D4 nu a promovat de acolo în timpul observației. Diferența de valoare între ligile țării este o posibilă explicație. Trebuie verificată alături de recrutare și bugete.

**Ce urmează.** În DEV-02 propunem să testăm o recomandare tactică explicată de staff, cu alegere între acceptare, refuz și delegare. În BAL-08 extindem numărul de starturi și durata observației pentru D4, D3 și D2. Separăm testele cu investiții, adăugăm sesiuni manuale reale și verificăm cât de des se repetă parcursul din Gibraltar. Pentru BAL-09 avem nevoie de mai multe țări și de zece sezoane efective în D1. Nu impunem rezultate sau termene de promovare.

## Cum reproducem verificarea

```sh
npm run bal:promotion -- --annual --json ../bal-08.json
npm run bal:promotion -- --countries ROU --seeds 7 --seasons 1 --annual --json ../bal-08-rapid.json
node --test tests/free-bal08.test.mjs
```

[Simularea](../scripts/bal-promotion.mjs) pornește 60 de cariere noi cu motorul jocului, fără să citească salvări. Folosim România, Anglia, Brazilia și Gibraltar, câte cinci inițializări (1, 2, 3, 7, 42), trei scenarii și cinci sezoane. Același număr în două țări poate produce loturi similare. Rezultatele sunt comparații pe aceleași starturi, cu doar cinci observații pe țară și scenariu. Nu estimează șansele tuturor jucătorilor.

| Scenariu | Piață | Ce face managerul |
| --- | --- | --- |
| Staff | BAL-07 | Deleagă titularii, antrenamentul, contractele, transferurile și academia. Păstrează planul tactic de pornire. |
| Tactică adaptată | BAL-07 | Păstrează aceleași delegări. Un script alege înainte de fiecare etapă unul dintre cele trei planuri de mai jos. |
| Staff BAL-06 | BAL-06 | Folosește aceleași delegări ca în primul scenariu, cu regula anterioară privind vânzarea titularilor. |

**Decizia tactică.** Dacă avantajul de valoare față de adversar depășește 2, scriptul alege atac, pressing sus, ritm rapid și linie avansată. Dacă dezavantajul depășește 2, alege apărare, pressing jos, ritm lent și linie retrasă. În rest păstrează echilibrul. Folosește comanda publică de schimbare a planului. Nu cunoaște rezultatele viitoare. Este o aproximare a unei singure decizii manuale. Un jucător real poate interveni și la transferuri, schimbări sau antrenament. Nu am măsurat încă acest comportament.

**Ce comparăm.** În S1 toate echipele fondate joacă în D5. Comparația pe perechi verifică aceeași valoare inițială a lotului și același buget în cele trei scenarii. După promovare, echipele pot întâlni adversari diferiți. Comparăm momentul promovării și păstrăm separat datele fiecărei divizii. Un rezultat mai bun poate schimba și traseul financiar și sportiv ulterior.

- Valoarea primului 11 este media celor mai buni 11 jucători după indicatorul motorului la începutul sezonului. Nu ține cont de posturile ocupate în meci. Diferența față de rivali folosește toate celelalte 19 cluburi.
- Rezultatele directe sunt punctele din cele patru partide cu cele mai bine clasate două adversare la finalul sezonului (maximum 12). Aceste echipe pot diferi între scenarii. Diferența față de locul 2 este calculată în puncte. La egalitate folosim locul efectiv din clasament pentru a constata promovarea.
- Bugetul disponibil este cel de la început de sezon. Salariile și achizițiile sunt plăți pe parcursul sezonului, care pot fi finanțate și din încasările ulterioare. Calitatea achizițiilor este media abilității la cumpărare, ponderată pe jucător. Un sezon fără achiziții nu introduce o calitate zero.
- Proiectele noi ale clubului fondat se măsoară la comandă. Investițiile automate în campus și în staff sunt oprite în toate scenariile. Pentru AI însumăm cheltuielile academiei și ale campusului, separat de proiectele managerului.
- În fiecare an [registrul BAL-05](../scripts/bal-ledger.mjs) verifică soldurile. Reconciliem punctele cu toate cele 38 de rezultate și verificăm două partide împotriva fiecărui rival. Divizia activă are 19 adversare AI. Celelalte patru ligi însumează 80 de cluburi AI în fundal. Aceste observații repetate nu se adună la numărul carierelor managerului.

**Fișierul JSON.** [Raportul](../scripts/bal-promotion-report.mjs) păstrează parcursurile și datele AI în `runs`, rezultatele D5 în `promotions`, prima perioadă în fiecare divizie și fluxurile AI anuale în `divisions`, plus comparațiile complete în `pairs`. O eroare tehnică apare separat și exclude parcursul incomplet din statistici. O promovare neobservată are valoarea `null`. Parametrul `--annual` folosește copierea optimizată din QA și validarea completă la trecerea dintre sezoane. Fără el se validează prin motorul public la fiecare comandă. Testul de paritate compară cele două trasee pentru România, inițializarea 7, primul sezon cu tactică adaptată.
