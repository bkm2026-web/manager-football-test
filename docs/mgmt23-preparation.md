# MGMT-23 · Pregătirea și planul de meci pe Delegate

Versiunea pentru Test folosește programele săptămânale existente și adaptează o singură setare tactică la start. Nu modifică motorul de meci, formulele de creștere, bugetele sau schema salvărilor. Se aplică și în carierele curente compatibile, la următoarea pregătire sau la startul unui meci nou.

## Cum decide asistentul

- **Antrenament colectiv delegat.** Înaintea unei etape, asistentul păstrează regulile existente de recuperare. Pentru un program standard, ia în calcul energia, ritmul și încărcarea titularilor eligibili. Alege Basic pentru recuperare, Advanced când echipa este proaspătă și are nevoie de ritm, Medium în celelalte situații. O săptămână personalizată este păstrată. Modificarea manuală a programului sau a antrenamentului colectiv preia controlul. Antrenamentul individual rămâne independent.
- **Plan de meci.** Adaptarea cere delegarea titularilor și antrenamentului, asistent automat și planul implicit 4-3-3. Se aplică la campionat și cupe. Păstrează primul unsprezece și planurile personalizate. La oboseală scade pressingul, iar în fața atacanților rapizi poate coborî linia defensivă. Dacă energia și rezistența permit, poate urca pressingul. Pentru pase scurte verifică mijlocașii proprii față de cei mai buni trei pasatori de la mijlocul advers și cei mai buni patru fundași la apărare. Nu citește titularii secreți ai adversarului. Alegerea se aplică numai meciului curent.
- **Interfață.** Selectorul nativ de transferuri împarte rândul, dimensiunile și stilul acțiunilor vecine. Păstrează opțiunile Manual, Asistat și Automat. Pe ecrane înguste acțiunile se așază pe două coloane. În editorul de siglă, blocul de culori urmează conținutul siglei în aceeași coloană derulabilă. În landscape scund, textul și simbolul ocupă primul rând. Testul Chromium din CI introduce BKM și verifică previzualizarea și accesul la câmp.

## Comparația pe cariere complete

Am folosit câte două cluburi în România, Anglia, Spania, Brazilia, Japonia și Danemarca. Fiecare dintre cele cinci configurații acoperă aceleași 12 porniri, câte șase sezoane. În total sunt 360 de sezoane simulate. Toate deciziile disponibile au fost delegate, inclusiv listarea rezervelor și contractele. Personalul și facilitățile au rămas la nivelul de pornire. Scriptul verifică delegarea la fiecare pas, scorurile, punctele, divizia următoare și restaurarea anuală.

| Configurație | Meciuri de ligă | Pct./meci | Promovări | Retrogradări | Energie titulari la start | Accidentări în ligă / 100 meciuri |
|---|---:|---:|---:|---:|---:|---:|
| MGMT-22 | 1.770 | 1,445 | 14 | 3 | 98,40 | 20,9 |
| Antrenament adaptat | 1.702 | 1,512 | 17 | 7 | 98,31 | 20,0 |
| Prima variantă tactică | 1.746 | 1,404 | 12 | 5 | 98,16 | 18,7 |
| A doua variantă tactică | 1.768 | 1,457 | 13 | 5 | 98,15 | 21,3 |
| **Antrenament și tactică finale** | **1.742** | **1,452** | **17** | **3** | **97,98** | **19,6** |

Cele două variante exploratorii au modificat 1.744 din 1.746 și 1.549 din 1.768 de planuri. Am eliminat comparația dintre mijlocașii titulari și media întregului lot advers. Versiunea finală a adaptat planul în 468 din 1.742 de meciuri de ligă (26,9%). A folosit pressing ridicat de 244 de ori, pase scurte de 219 ori și linie joasă de 5 ori. Ramura de pressing redus nu a fost necesară în aceste meciuri și este verificată separat pe date sintetice.

**Interpretare.** În varianta finală, trei cluburi au încheiat mai sus și nouă în aceeași divizie ca la pornirile MGMT-22 comparabile. În România, Viitorul Arges a terminat în D2 în loc de D3. Sierra Norte a rămas în D4. Două cluburi au încheiat în D1 în ambele configurații. La inițializarea 123, punctajul a trecut de la 1,439 la 1,432. La 509 a trecut de la 1,450 la 1,472. Diferența medie de goluri așteptate a coborât de la +0,05 la −0,01 pe meci. Nu rezultă un avantaj universal.

Sezoanele sunt corelate, iar promovările schimbă adversarii și lungimea campionatului. Cele trei promovări suplimentare sunt observații pe acest lot de test. Două inițializări pe țară și șase sezoane nu dovedesc echilibru pe termen lung. Următoarea verificare utilă este o serie de 10–17 sezoane cu alte inițializări, inclusiv cluburi care pornesc deja aproape de D1.

## Reproducere

[Date pe sezon](mgmt23-results.json) · [Script](../scripts/audit-mgmt23.mjs) · [Teste](../tests/basic-current-mgmt23.test.mjs)

Pentru baza de referință, folosiți o copie separată a [MGMT-22](https://github.com/bkm2026-web/manager-football-test/commit/a1282e23311a94ad99ffdbb1df7170a8a7e07fa2) în directorul indicat prin MGMT22. Din rădăcina MGMT-23 executați pentru fiecare țară ROU, ESP, ENG, BRA, JPN, DEN și fiecare inițializare 123, 509.

```sh
node scripts/audit-mgmt23.mjs "$MGMT22" base ROU 123
node scripts/audit-mgmt23.mjs . training ROU 123
node scripts/audit-mgmt23.mjs . final ROU 123
node --test tests/basic-current-mgmt23.test.mjs
```

Varianta training dezactivează numai adaptarea la start într-o copie temporară. Etichetele combined și candidate identifică cele două prototipuri respinse din arhiva de rezultate. Codul lor nu este activ în joc. Datele publicate nu includ salvări. Câmpurile week și light numără etapele începute cu programul Advanced, respectiv Basic. Accidentările sunt evenimente din meciurile de ligă ale clubului delegat.
