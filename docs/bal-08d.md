# BAL-08d · Forța ligilor

[Compară două țări](https://bkm2026-web.github.io/manager-football-test/docs/forta-ligilor.html) · [Jocul de Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-bal08d) · [Analiza precedentă](bal-08c.md) · [Primul deceniu în D1](bal-09.md)

În [BAL-08b](bal-08b.md), toate cele 18 cluburi din Gibraltar au promovat din D4 la prima încercare. În România, Anglia și Brazilia, doar două din 50 au făcut același pas în primul sezon de D4. BAL-08d ajustează forța inițială a adversarilor. Clasamentul și rezultatele meciurilor continuă să decidă promovarea.

## Schimbarea pentru manager

Alege o carieră nouă. Țările păstrează identitățile, bugetele de start, cele cinci ligi de câte 20 de echipe și cele două locuri de promovare. Clubul tău și rivalele din D5 au aceleași loturi de pornire la aceeași inițializare. D1 rămâne reperul propriu al fiecărei țări. Piața, salariile și meciurile pot evolua diferit încă din primul sezon, deoarece loturile cluburilor din ligile intermediare se schimbă.

În [grafic](forta-ligilor.html) poți selecta două țări și saltul care te interesează, apoi comuta între „Înainte” și „Acum”. Fiecare medie folosește 20 de cluburi din catalog, înainte ca locul 20 din D5 să fie ocupat de clubul fondat. Un punct de valoare în catalog este o unitate de forță la generarea fotbaliștilor. Punctele din clasament se câștigă în meciuri.

| Țară | D5 | D4 înainte → acum | D3 înainte → acum | D2 înainte → acum | D1 |
| --- | ---: | ---: | ---: | ---: | ---: |
| România | 30,35 | 39,20 → 37,20 | 47,85 → 47,85 | 56,65 → 57,65 | 68,10 |
| Anglia | 43,35 | 52,20 → 50,20 | 60,85 → 59,85 | 69,65 → 70,65 | 80,30 |
| Brazilia | 37,35 | 46,20 → 44,20 | 54,85 → 53,85 | 63,65 → 62,65 | 72,50 |
| Canada | 29 | 37 → 36 | 45 → 44 | 53 → 53 | 61,35 |
| Gibraltar | 27 | 31 → 34 | 35 → 38 | 39 → 43 | 47,30 |
| San Marino | 26,50 | 29,50 → 31,50 | 32,50 → 34,50 | 35,50 → 37,50 | 41,10 |

## Cum se calculează

1. Calculăm mediile inițiale din D5 și D1. Diferența dintre ele stabilește spațiul de progres disponibil în țară.
2. Pentru D4 alegem un pas de cel mult șapte puncte peste D5, limitat la o treime din diferența totală. Șapte este un reper experimental ales între diferențele observate în Gibraltar și în ligile mari. Limita lasă loc celorlalte trei promovări în țările cu o plajă mai mică de valori.
3. Împărțim distanța rămasă între D4 și D1 în trei pași egali pentru a obține mediile dorite din D3 și D2. Rotunjim ajustarea fiecărei divizii la cel mai apropiat număr întreg și o aplicăm tuturor cluburilor din divizie. Păstrăm astfel ordinea și diferențele interne dintre echipe.

Aceeași formulă se aplică tuturor țărilor. În 77 din 79, distanța dintre D5 și D4 este între 6,5 și 7,5 după rotunjire. În Andorra este 5,8, iar în San Marino 5. În 74 de țări se schimbă cel puțin o divizie intermediară.

## Verificarea loturilor

Am fondat câte un club în fiecare țară cu inițializarea 11 în ambele variante. Am verificat aceleași loturi din D1 și D5, același sold al managerului și același capital inițial al celorlalte 99 de cluburi din țară. În fiecare divizie am măsurat și media celor mai buni 11 fotbaliști ai fiecărei rivale la fondare. Diferența observată între D4 și D5 a variat de la 2,92 la 9,55 înainte și de la 4,90 la 8,04 după. Valorile jucătorilor diferă de mediile de catalog prin generarea atributelor și selecția primului 11.

`leagueStrengthVersion: 1` se aplică la fondare. O salvare fără marcaj folosește aceeași distribuție ca înainte de update. Am păstrat cheile de stocare, exportul, formatul de import și profilul inițial la repornire. Valorile istorice `annualGrant` rămân calculate din forța cluburilor. Carierele noi folosesc contabilitatea unificată din prima zi și încasează premiile de clasament.

## Comparația pe cinci sezoane

Am pornit aceleași 18 cariere în ambele variante. Pentru fiecare dintre cele șase țări am folosit inițializările 2, 7 și 11. Stafful gestionează primul 11, antrenamentele, contractele, transferurile și academia. Tactica rămâne cea implicită. Fiecare pereche începe cu aceeași valoare a primului 11 și același buget. După fondare, loturile și parcursul pot diverge.

Tabelul arată câte cluburi din trei au reușit fiecare pas, înainte → acum. Contabilizăm promovarea la încheierea sezonului, inclusiv în sezonul cinci. O retrogradare ulterioară nu anulează o promovare deja obținută.

| Țară | Din D5 în cel mult 3 sezoane | Din D4 la prima încercare | Promovate în D3 până la finalul S5 | Promovate în D1 până la finalul S5 |
| --- | ---: | ---: | ---: | ---: |
| România | 3 → 2 | 0 → 1 | 0 → 1 | 0 → 0 |
| Anglia | 3 → 3 | 0 → 0 | 0 → 1 | 0 → 0 |
| Brazilia | 2 → 2 | 0 → 0 | 0 → 1 | 0 → 0 |
| Canada | 3 → 3 | 1 → 0 | 2 → 1 | 0 → 0 |
| Gibraltar | 3 → 3 | 3 → 2 | 3 → 3 | 3 → 1 |
| San Marino | 3 → 3 | 3 → 2 | 3 → 3 | 2 → 2 |
| Total din 18 | 17 → 16 | 7 → 5 | 8 → 10 | 5 → 3 |

În România, cariera 2 a promovat din D5 abia în sezonul patru, apoi a terminat pe locul doi în D4. Cariera 7 a retrogradat la prima încercare în D4 și a revenit un sezon mai târziu. În Gibraltar, toate cele trei echipe au ajuns cel puțin în D2, iar în San Marino o echipă a câștigat deja titlul în sezonul cinci.

Toate cele 18 perechi au loturi identice la fondare. Raportul anual măsoară primul 11 după delegare. Am reluat separat fiecare operație și am găsit trei perechi în care valoarea primului 11 diferă imediat după delegarea academiei, înainte de primul meci (Gibraltar 11, România 11 și Brazilia 7).

Cele 180 de sezoane arată că promovarea în D3 a devenit posibilă în mai multe țări din eșantion. Trei starturi pe țară sunt prea puține pentru a estima șansele unui jucător. Două cluburi au depășit reperul de trei sezoane în D5. Mai avem de verificat parcursurile manuale, stabilizarea în D1 și influența cupelor externe pe termen lung.

### Reproducere

```sh
BAL_08C=1 npm run bal:promotion -- --annual --modes staff --countries GIB,ROU,ENG,BRA,SMR,CAN --seeds 2,7,11 --seasons 5 --json /tmp/bal08c.json
npm run bal:promotion -- --annual --modes staff --countries GIB,ROU,ENG,BRA,SMR,CAN --seeds 2,7,11 --seasons 5 --json /tmp/bal08d.json
```

## Verificări tehnice

- `npm test` a trecut toate controalele statice (4/4), verificarea părților motorului și suitele Basic (177/177) și Free (70/70).
- `node --test --test-isolation=none tests/free-bal08d.test.mjs` a trecut 3/3 teste pentru catalog, salvare, repornire, arhivă și promovări.
- `node scripts/catalog-pyramid.mjs --check` a confirmat catalogul generat. Am rulat `npm run pwa:generate` și am verificat că `index.html` și `start.html` sunt identice.
- În Chromium am verificat fondarea și redeschiderea unei cariere în România și Gibraltar, importul unei salvări BAL-08c din D4 și graficul la 320 × 640, 390 × 844, 844 × 390 și 1440 × 900.

### Tactici

Am rulat `npm run bal:depth:quick` pe versiunea anterioară (`c91f6bc`) și pe BAL-08d. Fiecare rulare compară 15 variante, patru inițializări și două momente de carieră. Pentru scenariul matur, simularea a ales sezoanele 3, 2, 6 și 2 înainte, respectiv 6, 2, 5 și 2 acum. Componența ligii și valoarea adversarilor pot diferi. Comparația nu izolează efectul unei tactici între versiuni.

| Reper BAL-02 | Înainte | Acum | Țintă |
| --- | ---: | ---: | ---: |
| 4-5-1 față de bază | +7,8 | +8,8 | cel mult +3 pentru orice alegere fixă |
| 3-5-2 față de bază | −0,1 | −10,1 | cel puțin −8 pentru orice alegere fixă |
| Adaptarea față de cea mai bună alegere fixă | +11,9 | +7,8 | cel puțin +4 |
| Mentalități care câștigă într-un context | 2 | 2 | 3 |
| Primul 11 slăbit față de bază | −26,4 | −25,1 | cel mult −8 |

Au fost atinse 3 din 5 ținte orientative înainte și 2 din 5 acum. Atacul a obținut cele mai multe puncte pe meci împotriva rivalelor mai slabe și egale, iar apărarea în fața celor mai puternice. Mentalitatea echilibrată nu a condus în niciun context. În eșantionul nou, 5-3-2 a avut un efect redus (+0,4 puncte pe sezon). Pentru 3-5-2 și 4-5-1 merită repetată măsurarea pe mai multe loturi și sezoane comparabile înainte de a ajusta tacticile.
