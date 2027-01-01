# PYR-01 · Cinci divizii în fiecare țară

Într-o carieră fondată din interfața `r25.10.36-pyr01`, fiecare dintre cele 79 de țări are cinci divizii de câte 20 de echipe. Este o regulă de joc. Datele istorice BAL-04 rămân repere pentru analiză.

| Indicator | Valoare |
|---|---:|
| Divizii | 395 |
| Cluburi, inclusiv cel fondat | 7.900 |
| Meciuri de campionat pe echipă | 38 |
| Meciuri într-o divizie | 380 |
| Echipe care promovează din D2–D5 | 2 din fiecare |
| Echipe care retrogradează din D1–D4 | 2 din fiecare |

## Cum se construiește lumea

- `Catalog.forCareer(s)` selectează structura după `pyramidVersion`. Versiunea 1 are 100 de locuri pe țară. În țara managerului, 19 cluburi automate și clubul fondat completează D5. Celelalte 78 de țări joacă cu toate cele 100 de cluburi automate.
- În D1 păstrăm distribuția forței din catalogul anterior prin selecția a 20 de poziții la distanțe egale. Pentru D2–D5 pornim de la forța primului club din vechea D2. Unde aceasta lipsea, folosim forța ultimului club din D1 plus 3. Scăderea este liniară pe patru divizii, până la cel mult 35 de puncte sub valoarea de pornire, cu prag inferior 25. Aceste valori sunt alegeri de simulare.
- Etichetele noi folosesc [localități GeoNames](../catalog/README.md) din aceeași țară. Cluburile sunt fictive. În țările cu puține localități disponibile pot exista mai multe cluburi din aceeași localitate.
- Bugetele inițiale și coeficienții veniturilor centrale folosesc modelele GSCM existente, recalculate pentru noul catalog. Se păstrează factorii naționali și regulile tactice.
- Cupa și competițiile continentale rămân separate de cele 38 de etape. Criteriul existent pentru locurile continentale se aplică acum unei prime divizii cu 20 de cluburi în fiecare țară.

## Compatibilitate

Fără marcaj, jocul citește catalogul anterior și tabelele financiare vechi. Continuarea, importul și repornirea unei cariere păstrează regula acelei cariere. Sloturile, cheile, formatul de export și salvările existente rămân neschimbate. O carieră nouă poate fi deschisă într-un slot liber. Versiunile jocului anterioare acestui patch nu cunosc structura nouă.

## Întreținere și verificări

1. Rulează `node scripts/catalog-pyramid.mjs` pentru a reface extensia din catalogul geografic local. Proiecția istorică R22 trebuie păstrată.
2. Rulează `node scripts/pyramid-economy.mjs` pentru tabelele financiare. Ambele comenzi acceptă `--check` pentru verificare fără rescriere.
3. Rulează `npm run pwa:generate` și `npm test`. Testele din `tests/basic-current-pyramid.test.mjs` acoperă înființarea în toate țările, calendarul, sloturile, componența și trecerea dintre sezoane.
4. Rulează `npm run bal:depth:quick` și `npm run bal:balance:quick` pentru profilul din interfață. Păstrează separat rezultatele pentru vechea structură.

## Echilibru observat

În România, pe patru semințe și două stadii de carieră, BAL-02 a trecut de la 5/5 la 2/5 criterii. Cele trei abateri privesc avantajul unei alegeri fixe, pierderile excesive pentru anumite alegeri și avantajul adaptării la adversar. Formația 4-5-1 a obținut în medie cu 7,3 puncte peste tactica de bază. Adaptarea a rămas cu 0,5 puncte sub 4-5-1. Formația 3-5-2 a pierdut 16,3 puncte față de bază. Calitatea lotului și efectul diferit al mentalității în funcție de adversar au trecut verificarea.

Pragurile inițiale se exprimă în puncte pe sezon. Calendarul vechi din ultima divizie a României avea 24 de meciuri pentru manager, iar cel nou are 38. Înainte de publicare, se recomandă compararea punctelor pe meci și extinderea eșantionului. Pragurile și simularea meciurilor au rămas neschimbate.

## Verificări de carieră

Cele două simulări BAL-03 cu administrare delegată în România au încheiat câte zece sezoane. În fiecare sezon al fiecărei cariere, clubul a jucat exact 38 de meciuri de campionat. Fiecare divizie a înregistrat 3.800 de partide pe zece sezoane.

| Valoare inițială a generatorului | Primul sezon în D4 | Primul sezon în D3 | Puncte pe meci | Sezoane cu restanțe AI |
|---|---:|---:|---:|---:|
| 7 | 3 | 9 | 1,61 | 0 |
| 42 | 5 | 8 | 1,57 | 0 |

În ambele simulări soldul mediu al cluburilor automate a crescut de 2,61 ori, iar costurile de 1,04 ori. Este un aspect de urmărit în analiza economiei pe termen lung.

Am verificat în Chromium crearea și redeschiderea după reîncărcare pentru Anglia la 844 × 390, cu atingere simulată, și pentru Canada la 1440 × 900. Am comparat și salvări create cu versiunea `8c4f18e` pentru România, Anglia, Canada, Argentina și Gibraltar. Atât exportul reîncărcat, cât și rezultatul următoarei comenzi au fost identice cu cele ale versiunii anterioare.

Pe ambele ecrane, clasamentul activ a avut 20 de rânduri. În „Explorează fotbalul”, Gibraltar a avut cinci opțiuni pentru divizie și 20 de echipe în D5. În carierele vechi, Gibraltar avea o singură divizie.
