# BAL-08b · Drumul spre D1

[Compară strategiile pe Test](https://bkm2026-web.github.io/manager-football-test/docs/promovari.html) · [România, startul 7](https://bkm2026-web.github.io/manager-football-test/docs/promovari.html?tara=ROU&din=4&start=7) · [Roadmap MFW RPG](mfw-rpg-roadmap.md)

**D4 este primul obstacol major.** În România, Anglia și Brazilia, doar 12 dintre cele 50 de cluburi care au jucat în D4 au urcat în D3 în primele patru sezoane consecutive. În Gibraltar, toate cele 18 au promovat din prima încercare. Recomandarea pentru următorul test este să verificăm recrutarea după promovare și valoarea loturilor pe țări înainte de a schimba bugetele.

Am simulat 24 de starturi în câte trei variante pe versiunea `r25.10.36-dev08`. Cele 72 de cariere au încheiat 720 de sezoane, fără erori rămase. Pentru cele 40 de parcursuri comune cu [BAL-08](bal-08.md), locul, punctele, divizia, bugetul, salariile și achizițiile coincid în primele cinci sezoane. Jocul și regulile promovării rămân neschimbate.

## Prima ședere în fiecare divizie

| Traseu | Reper | Au jucat | În termen | Promovare târzie | Retrogradare | Rămase după atingerea limitei | Încă în termen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| D5 → D4 | 1–3 ani | 72 | 63 | 6 | 0 | 3 | 0 |
| D4 → D3 | 1–4 ani | 68 | 30 | 14 | 15 | 7 | 2 |
| D3 → D2 | 1–5 ani | 39 | 21 | 2 | 7 | 2 | 7 |
| D2 → D1 | 1–6 ani | 23 | 19 | 0 | 0 | 0 | 4 |

La finalul celor zece sezoane, unele cluburi încă aveau timp să atingă reperul. De exemplu, din cele 23 de cluburi observate în D2, patru mai aveau sezoane până la limita de șase. Nu le considerăm eșecuri. Cele 72 de trasee includ starturi repetate cu alte strategii. Aceste proporții descriu doar lotul simulat.

## Diferențele dintre țări

| Țară | D4 → D3 în termen | Din prima | Primul 11 față de rivali | Puncte față de locul 2 | Achiziții club / rival | Au jucat în D1 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| România | 6/17 | 2 | −3,99 | −20,71 | 8.226 / 4.226 € | 0/18 |
| Anglia | 2/17 | 0 | −4,76 | −30,12 | 6.879 / 5.185 € | 1/18 |
| Brazilia | 4/16 | 0 | −3,44 | −27,50 | 8.300 / 4.487 € | 0/18 |
| Gibraltar | 18/18 | 18 | +1,99 | +6,56 | 3.986 / 3.176 € | 18/18 |

Valorile din mijlocul tabelului sunt medii pentru primul sezon efectiv în D4. Comparăm cei mai buni 11 jucători la începutul anului cu media celor 19 rivale. Achizițiile sunt sumele plătite pe transferuri pe tot parcursul sezonului, pe club. În fiecare țară, clubul fondat a cheltuit în medie mai mult decât o rivală. În Anglia a început însă cu cel mai mare dezavantaj de lot și a încheiat la aproximativ 30 de puncte de locul 2. Merită verificat ce posturi acoperă banii investiți și câte minute joacă fotbaliștii aduși.

## Cum se schimbă parcursul

| Strategie | D5 în S1 / S2 / S3 | D5 în termen | D4 în termen | D3 în termen | D2 în termen | Retrogradări în 10 ani |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Staff | 8 / 7 / 3 | 18/24 | 7/22 | 6/9 | 6/6 | 5 |
| Tactică | 14 / 7 / 3 | 24/24 | 15/24 | 9/18 | 7/11 | 4 |
| Proiecte | 9 / 7 / 5 | 21/24 | 8/22 | 6/12 | 6/6 | 18 |

**Tactica.** La startul 7 din România, stafful a ajuns în D3 la finalul S9. Cu tactică adaptată clubul a ajuns acolo la finalul S4. În 16 dintre cele 24 de perechi, clubul cu tactică adaptată a urcat în D3 mai devreme sau a fost singurul care a ajuns acolo în deceniul urmărit. În trei perechi au promovat în același an, în două stafful a fost mai rapid, iar în trei niciuna dintre variante nu a ajuns în D3. Aici măsurăm anul promovării de la fondare, inclusiv revenirile după retrogradare.

**Investițiile.** În cele 24 de cariere cu proiecte, stafful a comandat 191 de proiecte în valoare de 587.247 € și a plătit 285.950 € la semnarea contractelor de specialitate. Doar patru proiecte au vizat academia și patru antrenamentul. În S1, clubul a plătit în medie 17.154 € pentru transferuri, față de 18.204 € cu staff fără investiții delegate. Numărul mai mare de retrogradări justifică o comparație separată între campus, personal și păstrarea banilor pentru lot. Acest experiment nu izolează contribuția fiecărei decizii.

**Competițiile externe.** Cluburile au jucat 104 meciuri externe. Gibraltar a furnizat 102, iar celelalte două au fost disputate în S8 de [clubul din Brazilia aflat în D4](https://bkm2026-web.github.io/manager-football-test/docs/promovari.html?tara=BRA&plan=adaptive&start=7). Cele 93 de sezoane de D1 provin din Gibraltar (92) și Anglia (1). Nu putem încă evalua stabilizarea pe zece sezoane de D1 sau ritmul internațional al tuturor țărilor.

## Următoarea verificare

[Rezultatele BAL-08c](bal-08c.md) acoperă prima campanie în D4. Raportul interactiv de mai sus păstrează rezultatele anterioare acestei schimbări.

1. În BAL-08, comparăm lotul la promovare cu cel de la prima etapă din D4, pe posturi. Măsurăm minutele achizițiilor și diferența față de rivale. Separăm proiectele de angajări și includem sesiuni manuale reale.
2. Pentru BAL-09, extindem numărul de țări și urmărim zece sezoane **după** intrarea în D1. Păstrăm distincte calificările externe prin cupă și campionat. Nicio promovare sau recompensă automată nu depinde de aceste repere.

## Cum citim rezultatele

- Un start este o combinație între o țară și o inițializare a motorului. Am reluat fiecare start cu trei strategii. În fiecare pereche am verificat același buget disponibil și aceeași valoare a primului 11 la fondare. După primele decizii, cluburile pot avea alți adversari și alte resurse.
- **Staff** deleagă titularii, antrenamentul, contractele, transferurile și academia. **Tactică** adaugă alegerea planului înaintea fiecărei etape după diferența de valoare față de adversar, la fel ca în [prima evaluare](bal-08.md). **Proiecte** păstrează tactica inițială și deleagă în plus investițiile în campus și în personal. Acest profil testează efectul combinat al celor două delegări. Costurile includ proiectele comandate și primele la semnarea contractelor de specialitate. Plățile periodice rămân separate.
- Măsurăm prima ședere neîntreruptă în fiecare ligă. La egalitate de puncte folosim locul efectiv și schimbarea de divizie. O revenire după retrogradare se vede în traseul sezon cu sezon. O promovare în D1 la sfârșitul S10 contează la ieșirea din D2, fără a înregistra un sezon fictiv în D1.
- La schimbarea anului, comanda de sezon poate include o investiție în prima zi a noului calendar. Folosim poziția din registru la începutul simulării anului și includem toate operațiunile până la încheierea comenzii de schimbare a sezonului. Am refăcut cele patru simulări cu proiecte de la startul 7 după ce verificarea inițială pe zile a semnalat o diferență. Testul pentru Anglia, startul 7, verifică și egalitatea dintre modul rapid și comenzile publice în primul sezon.
- Fiecare sezon include 38 de meciuri de campionat, câte două cu fiecare rival. Verificăm rezultatele, soldurile și mișcările celor 100 de cluburi. Cele 19 adversare din liga activă și cele 80 de cluburi simulate în fundal rămân separate de eșantionul carierelor. Meciurile externe sunt cele disputate de club în competițiile din arhiva mondială, în afara cupei și supercupei naționale.

## Reproducere

Din rădăcina repository-ului de Test, după verificarea versiunii `r25.10.36-dev08`, rulează comenzile de mai jos. Rapoartele complete rămân în afara repository-ului.

```sh
BAL_08B=1 npm run bal:promotion -- --annual --countries ROU,ENG,BRA,GIB --seeds 1,2,3,7,11,42 --seasons 10 --modes staff,adaptive,projects --json ../bal-08b.json
node scripts/bal-progress-report.mjs docs/promovari.html ../bal-08b.json
node --test tests/free-bal08.test.mjs tests/free-bal08b.test.mjs
```

[Generatorul](../scripts/bal-progress-report.mjs) acceptă și mai multe fișiere obținute separat pe aceleași țări, câte unul pentru fiecare inițializare. Respinge parcursurile incomplete, dublurile și comparațiile cu bugete sau loturi inițiale diferite ca valoare. Pentru a compara fișierele în aceeași ordine cu pagina publicată, trece inițializările în ordinea de mai sus. Argumentul `--annual` activează copierea optimizată din QA și validarea completă la fiecare schimbare de an. Motorul instalat și salvările utilizatorilor rămân intacte.
