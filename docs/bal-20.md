# BAL-20 · Manual sau delegat?

[Compară strategiile pe Test](https://bkm2026-web.github.io/manager-football-test/docs/bal-20.html) · [Jocul de Test](https://bkm2026-web.github.io/manager-football-test/)

**În 53 din 54 de cariere, clubul a promovat din D5 în primele trei sezoane.** Excepția a fost startul 7 din Brazilia cu delegare extinsă. După locurile 4, 3 și 3, clubul a promovat de pe locul 2 în al patrulea sezon. Nimeni nu a primit promovarea automat.

Am comparat 18 starturi identice între variante, 54 de cariere, 270 de sezoane și 10.260 de meciuri de campionat ale cluburilor urmărite. Pentru fiecare start am jucat o strategie manuală simulată, una cu responsabilitățile sportive delegate și una cu delegarea extinsă la campus și staff.

## Ce arată comparația

- **Locul în piramidă.** La final, în 13 din 18 perechi, cluburile conduse manual și prin delegare extinsă erau în aceeași divizie. Manualul a terminat mai sus de două ori și mai jos de trei ori. A păstrat în medie cu 21.657 € mai mult, dar a adus și mai puțini jucători.
- **Costul proiectelor.** Față de delegarea strict sportivă, delegarea extinsă a terminat mai sus în 2 perechi, la egalitate în 7 și mai jos în 9. Diferența medie a soldului a fost de −5.360 € pe club, calculată înainte de rotunjirea mediilor. Niciun profil nu avea restanțe la verificările anuale.
- **Academia.** Toate cele 18 cluburi manuale au dus academia cel puțin la nivelul 2, obiectiv explicit al strategiei. Cu delegare extinsă, unul singur a făcut-o. Totuși, în cele cinci sezoane delegarea extinsă a promovat 83 de juniori la seniori, față de 67 în varianta manuală. Nivelul clădirii și numărul juniorilor promovați măsoară lucruri diferite.
- **Diferențele dintre țări.** Toate cele șapte cariere care au ajuns în D1 au fost în San Marino, pe trei starturi distincte. În Gibraltar toate cele nouă cluburi au ajuns cel puțin în D3. În celelalte patru țări, 4 din 12 cluburi manuale, 10 din 12 cu delegare sportivă și 5 din 12 cu delegare extinsă au atins D3.

## Ce merită recalibrat

Dintre cele 122 de proiecte începute cu delegare extinsă, 36 au vizat antrenorul, 35 fizioterapia și 29 scoutingul. Au mai fost 18 proiecte pentru servicii, două pentru centrul medical, unul pentru pregătire și unul pentru academie. Contractele temporare sunt contabilizate separat.

În [regula de investiții](../js/r23-career.js), `investmentPlan` verifică mai întâi rezerva și limitează bugetul unei decizii la 40% din disponibilul rămas după rezervă. Verifică și întreținerea viitoare. Un proiect mare poate avea prioritate ridicată fără să fie eligibil.

**Următorul experiment recomandat** este să comparăm cu politica actuală o variantă în care stafful pune deoparte bani pentru academie când aceasta are prioritate. Urmărim și transferurile, nivelul noilor juniori, minutele și retrogradările pe o perioadă mai lungă. Pentru San Marino repetăm pe alte starturi înainte să schimbăm forța ligilor. BAL-20 măsoară comportamentul actual și păstrează regulile din BAL-19.

## Prima promovare și parcursul sportiv

| Indicator | Manual | Sportiv | Extins |
| --- | ---: | ---: | ---: |
| Din D5 la prima încercare | 12 | 11 | 12 |
| La a doua | 5 | 5 | 5 |
| La a treia | 1 | 2 | 0 |
| După sezonul 3 | 0 | 0 | 1 |
| Nicio promovare din D5 | 0 | 0 | 0 |
| Au atins D3 | 10 | 16 | 11 |
| Au atins D2 | 4 | 5 | 3 |
| Au atins D1 | 2 | 3 | 2 |
| Retrogradări | 0 | 2 | 3 |
| Puncte pe sezon | 64,2 | 66,7 | 64,5 |
| Puncte din 12 cu primele două rivale | 4,7 | 4,9 | 5 |
| Forța lotului la final | 52,9 | 58,8 | 56,6 |

Numărăm fiecare club o singură dată la prima atingere a unei divizii. O retrogradare ulterioară nu anulează promovarea. Retrogradările sunt evenimente și pot apărea de mai multe ori. Punctele sunt medii pe sezon. Rivalele sunt cele mai bine clasate două adversare la încheierea fiecărui campionat. Forța lotului este media celor mai buni 11 jucători, indiferent de post.

## Rezultate pe țări

Fiecare celulă arată câte cluburi din cele trei au promovat din D5 în cel mult trei sezoane, apoi câte au ajuns în D3 până la finalul sezonului 5. Ultima coloană arată de câte ori profilul manual a încheiat mai sus, egal sau mai jos decât cel extins, comparând același club la același start.

| Țară | Manual | Sportiv | Extins | Mai sus / egal / mai jos |
| --- | ---: | ---: | ---: | ---: |
| România | 3 / 1 | 3 / 2 | 3 / 2 | 0 / 2 / 1 |
| Anglia | 3 / 1 | 3 / 3 | 3 / 0 | 1 / 2 / 0 |
| Brazilia | 3 / 1 | 3 / 3 | 2 / 1 | 0 / 3 / 0 |
| Canada | 3 / 1 | 3 / 2 | 3 / 2 | 0 / 2 / 1 |
| Gibraltar | 3 / 3 | 3 / 3 | 3 / 3 | 0 / 3 / 0 |
| San Marino | 3 / 3 | 3 / 3 | 3 / 3 | 1 / 1 / 1 |

## Banii clubului

Valori medii în euro pe club pentru întreaga perioadă, cu excepția minimului și a numărului de cluburi cu restanțe.

| Indicator | Manual | Sportiv | Extins |
| --- | ---: | ---: | ---: |
| Sold final | 46.556 | 30.258 | 24.899 |
| Fonduri disponibile la final | 46.556 | 30.258 | 24.899 |
| Cel mai mic sold observat | 3.314 | 4.030 | 3.632 |
| Taxe de transfer | 21.781 | 76.911 | 62.575 |
| Salarii jucători | 27.679 | 29.239 | 28.597 |
| Investiții și taxe de angajare | 33.424 | 0 | 22.621 |
| Întreținere cumulată | 6.239 | 0 | 4.583 |
| Salarii specialiști temporari | 1.874 | 0 | 1.571 |
| Cluburi cu restanțe la cel puțin o schimbare de sezon | 0 | 0 | 0 |

## Staff și academie

| Indicator | Manual | Sportiv | Extins |
| --- | ---: | ---: | ---: |
| Proiecte începute | 90 | 0 | 122 |
| Contracte de specialiști | 84 | 0 | 134 |
| Cluburi cu postul de antrenor la nivelul 2 sau mai sus | 18 | 0 | 18 |
| Cluburi cu academia la nivelul 2 sau mai sus | 18 | 0 | 1 |
| Juniori promovați la seniori | 67 | 87 | 83 |
| Minute în sezonul promovării | 181.090 | 211.715 | 199.350 |
| Jucători aduși | 41 | 94 | 87 |
| Valoarea medie a jucătorilor aduși | 51,9 | 62 | 57 |

Numerele de proiecte, contracte, juniori, minute și jucători aduși sunt totaluri. Nivelurile dotărilor sunt cele vizibile după ultima trecere de sezon.

## Reperele pe divizii

Urmărim numai prima ședere în fiecare divizie. În ordine, fiecare celulă arată **promovări în interval / promovări târzii / retrogradări / șederi încă deschise**. Dacă un club ajunge într-o divizie abia după ultimul sezon, încă nu are un sezon observat acolo.

| Traseu | Manual | Sportiv | Extins |
| --- | ---: | ---: | ---: |
| D5 → D4 · maximum 3 sezoane | 18 / 0 / 0 / 0 | 18 / 0 / 0 / 0 | 17 / 1 / 0 / 0 |
| D4 → D3 · maximum 4 sezoane | 10 / 0 / 0 / 8 | 15 / 0 / 2 / 1 | 11 / 0 / 2 / 5 |
| D3 → D2 · maximum 5 sezoane | 4 / 0 / 0 / 5 | 5 / 0 / 0 / 3 | 3 / 0 / 1 / 5 |
| D2 → D1 · maximum 6 sezoane | 2 / 0 / 0 / 1 | 3 / 0 / 0 / 1 | 2 / 0 / 0 / 1 |

## Controlul ligilor simulate

Promovări ale celorlalte cluburi / participări de club pe sezon. Separăm divizia activă de celelalte patru. Însumăm cele trei profiluri doar pentru verificarea structurii. Aceleași cluburi pot reapărea în mai multe sezoane sau profiluri. Numărul locurilor disponibile limitează mecanic aceste raporturi.

| Divizie | Adversare în liga managerului | Cluburi din fundal |
| --- | ---: | ---: |
| D5 | 107 / 1558 | 376 / 3760 |
| D4 | 220 / 2451 | 282 / 2820 |
| D3 | 72 / 798 | 456 / 4560 |
| D2 | 17 / 228 | 516 / 5160 |

## Cum am jucat

Am folosit cluburi sintetice din România, Anglia, Brazilia, Canada, Gibraltar și San Marino. Pentru fiecare țară am repetat starturile 2, 7 și 11 din BAL-08d. Am verificat că salvarea inițială este identică pentru toate cele trei strategii din fiecare grup. Profilul de fondare include BAL-19 și RPG-01. Cele trei strategii joacă din D5 câte cinci sezoane, cu meciurile de cupă prevăzute de calendar, același plan de sponsorizare locală și asistentul automat pe durata partidei. Comparația sportivă numără doar campionatul.

| Profil | Deciziile managerului |
| --- | --- |
| Manual | O strategie scriptată acceptă recomandările pentru primul 11, refacere, reînnoiri și juniori. La meciurile de ligă alege atac, echilibru sau apărare în funcție de diferența estimată între titulari, cu pragul de două puncte din BAL-19. Verifică propunerea de transfer și păstrează o rezervă de trei perioade de cheltuieli. Nu pune rezerve pe lista de vânzări. |
| Sportiv | Managerul deleagă titularii, antrenamentul, contractele, transferurile și promovarea juniorilor. Nu comandă proiecte și nu angajează specialiști. |
| Extins | Cele cinci responsabilități sportive plus delegarea investițiilor în campus și staff. Motorul decide proiectele și angajările pe baza banilor și nevoilor clubului. |

În varianta manuală, managerul recepționează întâi lucrările terminate. În prima parte a sezonului poate angaja un antrenor specializat în tineri. La proiecte urmărește, în această ordine, postul de antrenor, academia, antrenamentul și medicalul, până la nivelul vizibil 2. Comandă cel mult două lucrări pe sezon, una în lucru la un moment dat. Înainte de investiție păstrează cel puțin patru perioade de cheltuieli, inclusiv noul cost recurent. Intervențiile au loc înaintea etapelor de ligă. La cupă folosește primul 11 recomandat.

**Limita comparației.** Profilul manual reprezintă un singur stil posibil de joc. Rezultatele lui combină decizii tactice, investiții și selecția jucătorilor. Doar comparația Extins cu Sportiv pornește cu aceleași delegări sportive și schimbă exclusiv delegarea investițiilor. După primele decizii, loturile, adversarii, bugetele și parcursul pot evolua diferit. Trei starturi pe țară nu permit estimarea șanselor unui jucător.

## Cum am verificat datele

- Pentru fiecare sezon am confruntat punctele din cele 38 de rezultate directe cu istoricul carierei și clasamentul arhivat. Locul ocupat și divizia de destinație trebuie să corespundă. Raportul respinge perechile incomplete.
- Soldul este reconciliat cu fiecare înregistrare financiară. Costul comenzilor și taxele de angajare trebuie să coincidă cu investițiile din registru. Soldul de la trecerea la sezonul următor include tranzacțiile executate chiar în acel pas. O comandă plasată atunci poate fi încă în lucru.
- La fiecare scadență folosim calendarul real de întreținere. Scoatem componenta specialiștilor temporari din întreținere și o arătăm separat. Raportăm obligațiile la scadență și verificăm restanțele la schimbarea sezonului. Minimul de numerar este calculat după fiecare operațiune.
- Fiecare sezon este validat cu motorul public. Modul rapid folosește `annualEngine` doar pentru aceste cariere de probă. Am repetat primul sezon din România, startul 2, cu validare completă la fiecare comandă pentru cele trei strategii. Toți indicatorii salvați în raport au coincis.
- Raportul nu citește salvările jucătorilor și nu adaugă reguli de promovare. Jocul de Test păstrează versiunea `r25.10.36-bal19`.

## Reproducere

În rădăcina repository-ului de Test, după instalarea dependențelor, rulează următoarele comenzi. Ultima generează o copie a raportului cu datele obținute.

```sh
npm run bal:20 -- --countries ROU,ENG,BRA,CAN,GIB,SMR --seeds 2,7,11 --seasons 5 --json /tmp/bal20.json
npm run bal:20 -- --strict --countries ROU --seeds 2 --seasons 1 --json /tmp/bal20-control.json
npm run bal:20:report -- /tmp/bal20.json /tmp/bal20.html
```

## Verificări tehnice

- `npm test` a trecut cu verificările statice 4/4, părțile motorului sincronizate, Basic 178/178 și Free 85/85.
- `node --test tests/free-bal20.test.mjs` a verificat inclusiv respingerea perechilor necorespunzătoare, contabilitatea, retrogradarea urmată de revenire și un sezon cu fiecare profil.
- În Chromium am verificat cele șapte selecții geografice și cele trei tabele la 320 × 600, 390 × 844, 768 × 308 și 1440 × 900. Dimensiunile de telefon sunt emulate.
