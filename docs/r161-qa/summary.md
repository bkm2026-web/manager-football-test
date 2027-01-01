# R16.1 — Rezumatul simulărilor

Canada, De la zero, dificultate Accesibil, seed 2917; un singur traseu per profil; Node VM, Node 22.16.0. Nu sunt rezultate pe dispozitive sau date economice reale.

| Profil | Sezon | Cluburi | Salarii >70% | Datorii | Numerar negativ | Transferuri | Valoare tranzacții (EUR) | Salvare compactă (bytes) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| original | 1 | 2590 | 0 | 55 | 0 | 1235 | 697338000 | 24405875 |
| original | 2 | 2590 | 0 | 116 | 0 | 1317 | 2082888000 | 28531529 |
| original | 3 | 2590 | 4 | 158 | 0 | 1326 | 2717674000 | 28519011 |
| master | 1 | 2590 | 25 | 85 | 0 | 1070 | 538428000 | 25233057 |
| master | 2 | 2590 | 34 | 127 | 0 | 1081 | 1155072000 | 30050285 |
| master | 3 | 2590 | 41 | 166 | 0 | 1174 | 1826464000 | 30409703 |

Ambele probe: 3/3 sezoane, 46 meciuri ale utilizatorului și 119.972 AI fiecare, 0 erori, 0 avertismente în audit; toate cele 79 de asociații, 174 de divizii și 2.590 cluburi au eșantion financiar în fiecare sezon.

## Semnale, nu defecte confirmate

- Master: AND|2 salarii peste 70%: 2/8, 3/8, 5/8; SMR|1: 7/16, 7/16, 6/16; AND|1: 4/10 în fiecare sezon.
- Master: JPN|2 cluburi îndatorate: 2/20, 4/20, 6/20; JPN|3: 5/12, 5/12, 3/12.
- Original: FRA|4 cluburi îndatorate: 3/12, 3/12, 4/12.
- Numerar/venit median AND|2 scade de la 3,53 la 2,28 în Original, respectiv de la 3,25 la 2,22 în Master. Nu se dovedește acumulare accelerată din aceste trei observații.
- Valoarea nominală a tranzacțiilor crește în ambele probe. Nu este inflație pură: numărul, mixul de rating/vârstă, componența loturilor și primele de transfer pot varia. Verifică `normalizedValue298`, `transferPremium298` și mărimea eșantionului.
- Salvarea compactă MF177 crește între S1 și S3; nu reprezintă dimensiunea gzip și nu izolează costul telemetriei. Rândurile anuale R16.1 au circa 126 kB JSON (toate câmpurile, inclusiv cele vechi). Limita de 100 sezoane a istoricului a rămas neschimbată. Măsoară pe 10/25 sezoane și pe telefon.

## Dovezi

- [Original, JSON](original-can-3.json), [log](original-can-3.log).
- [Master, JSON](master-can-3.json), [log](master-can-3.log).

Datoria include și restructurarea; ponderea cluburilor cu datorie nu este o rată a insolvenței. Datele sunt descriptive pentru cele două traiectorii, nu un efect cauzal demonstrat al profilului. Nicio ajustare financiară nu se propune înainte de replicare.
