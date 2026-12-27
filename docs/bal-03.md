# BAL-03 · Cum măsurăm echilibrul carierelor

Evaluăm fiecare carieră, țară și divizie separat. Simularea raportează ce s-a întâmplat. Seria de titluri, banii cluburilor, golurile și egalurile nu mai produc verdicte pe baza pragurilor universale BAL-01. O eroare de motor, un parcurs întrerupt sau o arhivă inconsistentă rămân probleme tehnice.

## Rulare

| Comandă | Sezoane pe carieră |
|---|---:|
| `npm run bal:balance:quick` | 10 |
| `npm run bal:balance:25` | 25 |
| `npm run bal:balance` | 50 |
| `npm run bal:balance:100` | 100 |

Implicit se simulează România, cu valorile inițiale 7 și 42. Rularea scrie un rezumat la fiecare orizont atins, plus rezultatul final. Pentru un raport complet, adaugă `-- --json <cale>`. Păstrează fișierele generate în afara repository-ului.

```sh
node scripts/bal-balance.mjs --country AND --seeds 7 --seasons 2 --compare --json ../andorra.json
```

- `delegated` deleagă titularii, antrenamentele, contractele, transferurile și academia.
- `--compare` adaugă un parcurs `recommended` pe aceeași valoare inițială. Folosește setările inițiale și cere un prim 11 recomandat înaintea fiecărui meci de campionat. Ambele variante simulează meciurile. Un test cu manageri umani rămâne separat.
- În GitHub Actions, verificarea rapidă rulează la modificările relevante din Test. Cea programată și opțiunea full folosesc 50 de sezoane. Codul de ieșire semnalează probleme tehnice. Opțiunea `--strict` nu mai este necesară pentru balanța carierelor. BAL-02 păstrează verificările tactice proprii.

## Cum se citește raportul

Formatul JSON `BAL-03` conține `summary[].checkpoints` pentru intervalele cumulative și `careers[].rows` pentru fiecare sezon. Procentele din JSON sunt fracții. Când nu există observații, ratele sunt `null`.

| Indicator | Metodă |
|---|---|
| Titluri | Citim clasamentul fiecărei divizii din arhiva de la schimbarea sezonului. Urmărim ID-ul clubului pe ani consecutivi în aceeași divizie. O promovare nu lipește două serii. |
| Goluri și egaluri | Însumăm golurile marcate. Împărțim la doi totalurile de partide jucate și de remize din clasamente, fiindcă apar la ambele cluburi. Calculăm ratele pe totalul meciurilor. `active` și `background` arată separat anii cu și fără clubul condus în acea divizie. |
| Mobilitate | Comparăm componența ligilor la începutul și după încheierea sezonului. Dintre nou-promovate, se mențin cele care nu retrogradează. Urmărim și revenirea imediată după retrogradare. Primul an nu are cohortă anterioară. |
| Favorite și surprize | În liga activă, favorită e echipa cu valoarea medie mai mare a celor mai buni 11 jucători la începutul sezonului. Înfrângerea ei este o surpriză. Echipele egale valoric se numără separat. Aceste frecvențe observate nu sunt predicții pentru următorul meci. |
| Diferențe de lot | `firstLastPowerGap` compară valorile de început ale echipelor clasate prima și ultima. `userPower` și `leaguePower` compară clubul cu rivalii la final. |
| Bani AI | Comparăm soldul mediu, salariile și cheltuielile lunare medii cu cele din sezonul 1. Soldurile negative, restanțele și soldurile sub valoarea restanțelor sunt contoare distincte. Datele sunt instantanee la sfârșit de sezon. |
| Rezerva clubului | Scădem restanțele salariale și operaționale din sold, limităm disponibilul la minimum zero și împărțim la costurile următoarei perioade de 30 de zile. Folosim cheltuielile proiectate din `accountView` fără venituri viitoare. Raportăm mediana și numărul cluburilor sub 3 luni, între 3 și 12 inclusiv și peste 12. Intervalele sunt orientative. |
| Academia și piața | Pentru clubul condus numărăm promovările din academie, cumpărările și vânzările. Volumul însumează valorile absolute ale sumelor din tranzacții, în unitățile interne ale jocului. |

## Limite și interpretare

Două cariere pot scoate la iveală situații de investigat. Pentru generalizare sunt necesare alte țări, valori inițiale și date istorice comparabile. În BAL-04 urmează fundamentarea profilurilor de campionat. Până atunci nu există un prag universal de realism.

Exemplu de control pe arhivele românești de la `0e52e7e`, 50 de sezoane fiecare. În fiecare carieră am numărat 12 000 de meciuri de Liga 1.

| Valoare inițială | Campioane distincte | Serie maximă în Liga 1 | Goluri / meci | Egaluri |
|---|---:|---:|---:|---:|
| 7 | 12 | 15 | 2,74 | 24,55% |
| 42 | 9 | 7 | 2,79 | 23,84% |

Tabelul este o recalculare a arhivelor. Acestea nu conțin toate detaliile lunare necesare pentru noile măsurători financiare. Valorile rezultate din simulări noi trebuie raportate separat.
