# BAL-07 · Când își poate permite un club să cedeze un titular

În [BAL-06](bal-06.md), cluburile AI își protejau titularii la schimburile dintre ele. Pentru piața managerului, fiecare rivală din liga activă prezenta însă cel mai bun jucător disponibil de pe fiecare post. În S61, o rivală a cedat un atacant de 94. Cel mai bun înlocuitor de pe bancă avea 80, iar jucătorul liber semnat avea 78.

## Ce se schimbă în joc

La fondarea unei cariere, interfața activează `retentionVersion: 1` împreună cu `recruitmentVersion: 1`. O carieră mai veche își păstrează regulile la încărcare, import sau repornire cu regulile curente. Cheile de stocare rămân aceleași.

- Clubul evaluează separat portarii, fundașii, mijlocașii și atacanții. Pentru fiecare post păstrează numărul mai mare de titulari dintre formația preferată de echipă la recrutare și sistemul 4-3-3. Jucătorii indisponibili nu pot acoperi o plecare.
- Un titular poate apărea pe piață dacă prima rezervă disponibilă sau cel mai bun jucător liber eligibil pe acel post are cel mult trei puncte sub valoarea lui. O rezervă poate fi oferită chiar dacă titularul de pe post rămâne la echipă. Pragul de trei puncte este o alegere de calibrare pentru Test. Stafful caută deja un câștig de cel puțin trei puncte când recrutează.
- Când un club își păstrează titularul, poate propune alt jucător. Urmărirea și observarea nu obligă clubul să vândă. Pentru împrumuturile reciproce se verifică și valoarea jucătorului trimis în schimb. La ofertă, negociere și confirmare se recalculează eligibilitatea.
- Regula se aplică pe piața managerului, inclusiv la delegare și pentru ofertele din alte divizii și țări. Schimburile automate între cluburile AI păstrează protecțiile lor. Prețurile, salariile, bugetele, tactica și simularea meciului rămân neschimbate.

## Piața la fondare în 79 de țări

Am creat câte o carieră de test cu valoarea de inițializare 7 în fiecare țară și am comparat ofertele cu și fără marcajul BAL-07. Fiecare piață din Divizia 5 a păstrat 16 oferte din liga proprie, pentru toate cele patru posturi. Prețurile celor 16 jucători, luate individual, se încadrau în bugetul inițial. Salariile și eligibilitatea la semnare se verifică separat.

Dintre cele 1.264 de oferte locale, 1.167 ar fi lăsat clubul vânzător cu o scădere de peste trei puncte pe post în BAL-06. În BAL-07 au fost zero. Verificarea descrie lista disponibilă în prima zi, înainte de semnare. În fiecare țară, lista jucătorilor liberi a rămas identică, iar managerul și stafful au văzut aceiași jucători la start.

## Primele opt sezoane în România

Am comparat două cariere noi cu toate deciziile principale delegate. Fiecare echipă a cumpărat opt jucători în opt sezoane în ambele variante. În aceste comparații, liga în care joacă echipa influențează piața accesibilă în sezonul următor.

| Carieră și reguli | Prima promovare | Loc la final de S8 | Valoarea medie la cumpărare |
| --- | --- | --- | ---: |
| 7 · BAL-06 | După S1 | 18 în D4 | 59,75 |
| 7 · BAL-07 | După S3 | 14 în D4 | 59,63 |
| 42 · BAL-06 | După S5 | 1 în D4 | 60,00 |
| 42 · BAL-07 | Nicio promovare în S1–8 | 7 în D5 | 49,88 |

În cariera 42, valoarea medie la cumpărare a scăzut cu peste zece puncte. Echipa a terminat de două ori pe locul trei în D5. În cariera 7, media a rămas aproape identică. Este de verificat pe un eșantion mai mare dacă recrutarea din D5 întârzie sistematic prima promovare.

## Cluburi deja dezvoltate în România

Am reluat cele două simulări sintetice BAL-05 de la sfârșitul S60. Din aceeași stare inițială, în memorie, am rulat S61–65 cu recrutarea BAL-06 și apoi cu recrutarea plus protecția BAL-07. În fiecare caz am delegat lotul, antrenamentul, contractele, transferurile și academia. Această comparație folosește un eșantion separat de carierele noi.

| Rezultat pe cele zece sezoane cumulate | BAL-06 | BAL-07 |
| --- | ---: | ---: |
| Jucători cumpărați de la cluburi din țară | 12 | 5 |
| Vânzări cu pierdere de peste 3 puncte pe post | 9 | 0 |
| Pierdere medie pe vânzare | 9,42 | 2,40 |
| Titlurile clubului fondat în cariera 7 | 5 din 5 | 3 din 5 |
| Titlurile clubului fondat în cariera 42 | 5 din 5 | 5 din 5 |

În cariera 7, clubul fondat a terminat pe locurile 5 și 2 în ultimele două sezoane. În cariera 42 a rămas campion în fiecare sezon. Scăderea numărului de transferuri merită urmărită pe un eșantion mai mare. Aceste rezultate nu stabilesc dificultatea pentru un manager care joacă manual.

## Cum se măsoară pierderea pe post

În raportul de economie, `rows[].recruitment.retention` identifică politica activă. `salesToManager` înregistrează cumpărările definitive ale clubului fondat. Pentru vânzătorii din țară, `loss` măsoară scăderea sumei valorilor titularilor pe postul respectiv într-un 4-3-3 standard la momentul transferului. Folosim o formație comună pentru comparație, chiar dacă fiecare club poate alege o altă formație la meci.

Pentru a reface linia înainte de vânzare, scoatem jucătorul liber primit și introducem jucătorul cedat. Dacă rezerva internă poate prelua postul mai bine decât jucătorul liber, în calcul contează rezerva. Valorile negative sunt plafonate la zero. În exemplul atacantului de 94, pierderea este 94 − 80 = 14. Pentru cluburile străine, raportul marchează `foreign` și omite pierderea, fiindcă nu urmărește toate loturile străine.

## Reproducere

În profilul de analiză, `BAL_06=1` păstrează recrutarea fără protecția nouă. `BAL_PYR01=1` păstrează profilul anterior recrutării. Pentru carierele noi și experimentul separat, rapoartele pot fi generate în afara repository-ului.

```sh
BAL_06=1 npm run bal:economy -- --country ROU --annual --seeds 7,42 --seasons 8 --json ../start06.json
npm run bal:economy -- --country ROU --annual --seeds 7,42 --seasons 8 --json ../start07.json
BAL_06=1 npm run bal:economy -- --country ROU --annual --seeds 7,42 --seasons 65 --adopt-after 60 --json ../matur06.json
npm run bal:economy -- --country ROU --annual --seeds 7,42 --seasons 65 --adopt-after 60 --json ../matur07.json
```

`--adopt-after` operează exclusiv în simulare. Am verificat comutarea cu `npm run bal:economy -- --country ROU --seeds 7 --annual --seasons 2 --adopt-after 1`. În S1 am regăsit bilanțurile anterioare, iar în S2 ambele politici erau active.

## Verificări tehnice

- `npm test` a trecut toate cele patru grupe statice, verificarea părților motorului, 177/177 teste Basic și 58/58 teste Free.
- `node --test --test-isolation=none tests/free-bal07.test.mjs` a trecut toate cele cinci teste dedicate. Ele acoperă marcajul și repornirea, urmărirea și ofertele directe, limita de trei puncte, împrumuturile reciproce și calculul pierderii de calitate.
- Am comparat cu `267d575` zece salvări sintetice PYR-01 și BAL-06 din România, Anglia, Canada, Argentina și Gibraltar. Datele au rămas identice după încărcare și fiecare dintre cele 12 comenzi per salvare.
- În Chromium, la 844 × 390 cu emulare tactilă în România și la 1440 × 900 în Canada, am creat și redeschis carierele locale. IndexedDB a păstrat marcajul și piața a afișat 186 de oferte în fiecare caz. Nu am testat pe un dispozitiv fizic.

## Evaluarea tactică BAL-02

Am folosit rezultatul `npm run bal:depth:quick` înregistrat pentru baza BAL-06 și am rulat aceeași comandă cu BAL-07. Fiecare evaluare acoperă 15 variante în patru cariere la început și după dezvoltare. Pragurile sunt aceleași.

| Criteriu | BAL-06 | BAL-07 |
| --- | ---: | ---: |
| Avantajul maxim al unei alegeri fixe, cel mult +3 puncte | 4-5-1 la +5,1 | 4-5-1 la +7,8 |
| Variante sub −8 puncte, țintă zero | 5 | 0 |
| Adaptare peste cea mai bună alegere fixă, minimum +4 | +3,3 | +11,9 |
| Mentalități care câștigă într-un context, țintă 3 | 2 | 2 |
| Primul 11 slăbit, cel mult −8 puncte | −34,4 | −26,4 |
| Criterii îndeplinite | 1/5 | 3/5 |

Atacul și apărarea au câștigat fiecare într-un context. Jocul echilibrat nu a câștigat în niciunul. Trei dintre cele patru cariere dezvoltate au avut cel puțin patru rivale mai slabe, față de una în BAL-06. Grupa de adversari și momentul de evaluare diferă între versiuni. Rezultatele nu izolează efectul unei tactici.
