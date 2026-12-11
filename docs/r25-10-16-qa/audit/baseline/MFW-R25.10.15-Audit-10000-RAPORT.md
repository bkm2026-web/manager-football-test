# MFW — audit sportiv 10.000 de meciuri

Versiune testată: **R25.10.15** · motor nemodificat · asistent Automat · audit local, nu release.

## Metodologie și reproducere

Motorul și generatorul de loturi au fost comparate SHA-256 cu fișierele din ZIP-ul exact R25.10.15. S-au simulat 10.000 de partide de 90 de minute, cu 10.000 de seed-uri distincte. Fiecare jurnal a trecut `M.validateBasic`, care reexecută determinist simularea. Nu s-au numărat replay-urile de validare drept meciuri suplimentare. Nu s-a modificat repository-ul.

Cohortele controlate utilizează loturi de 18 jucători, atribute uniforme pe echipă, vârsta 25, stamina 65, energie 100 (exceptând cohorta de oboseală). Calitatea inițială este 55 sau 60/65/75 pentru echipa mai puternică; partea mai puternică este echilibrată acasă/deplasare. În cohorta tactică, 20 de perechi ordonate între cele cinci profiluri compuse, câte 100 partide, 50 cu manager acasă și 50 cu manager în deplasare. Motorul resetează parametrii avansați inițiali ai adversarului la valorile sale implicite; profilurile nu sunt, deci, cinci politici autonome noi. Reacțiile din timpul jocului sunt cele originale R25.10.15.

Loturile AND/ROU sunt generate de `C.create` în cinci cariere per țară, seed-uri 42, 73, 101, 271, 509; se exclud cluburile create de manager. Se selectează două cluburi distincte din același eșalon, se reproduc regulile de selecție inițială AI pentru loturi disponibile la începutul carierei și se rulează motorul direct. Nu sunt cariere complete, nu se propagă oboseala, forma, accidentările, transferurile sau rezultatele între meciuri. Distribuția eșaloanelor este aproape uniformă și nu este ponderată după numărul real de meciuri ale unui campionat.

Prima rulare exploratorie a fost înlocuită integral cu rularea finală, pentru a decorela perechea tactică de partea managerului și pentru a valida toate jurnalele, nu doar un eșantion. Tabelele de mai jos provin exclusiv din rularea finală. Durată locală: 36.1 s, patru workers (nu este benchmark Android).

```sh
node audit.cjs /cale/repo-r25.10.15 ./rezultate 4
python3 summarize.py ./rezultate/matches.csv ./rezultate/summary.json
```

## Rezultate

| Cohortă | Meciuri | Gazde | Egaluri | Oaspeți | Egaluri % | Goluri/meci | Șuturi/meci | xG/meci |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Echipe identice (55/55) | 1000 | 304 | 384 | 312 | 38.40 | 3.233 | 30.40 | 3.251 |
| Diferență calitate 5 | 1000 | 322 | 364 | 314 | 36.40 | 3.306 | 30.48 | 3.321 |
| Diferență calitate 10 | 1000 | 365 | 269 | 366 | 26.90 | 3.594 | 31.42 | 3.551 |
| Diferență calitate 20 | 1000 | 446 | 118 | 436 | 11.80 | 4.145 | 32.54 | 4.122 |
| Stiluri și formații diferite | 2000 | 594 | 829 | 577 | 41.45 | 2.577 | 26.42 | 2.623 |
| Energie 65 vs 100 | 1000 | 340 | 342 | 318 | 34.20 | 3.340 | 29.65 | 3.261 |
| Loturi generate AND | 1500 | 463 | 580 | 457 | 38.67 | 2.680 | 26.01 | 2.682 |
| Loturi generate ROU | 1500 | 460 | 598 | 442 | 39.87 | 2.881 | 27.36 | 2.881 |
| **Total** | 10000 | 3294 | 3484 | 3222 | 34.84 | 3.111 | 28.74 | 3.110 |
| **Subset loturi generate** | 3000 | 923 | 1178 | 899 | 39.27 | 2.780 | 26.68 | 2.782 |

### Scoruri de egalitate

| Scor | Număr | % din 10.000 |
|---|---:|---:|
| 0–0 | 766 | 7.66% |
| 1–1 | 1403 | 14.03% |
| 2–2 | 904 | 9.04% |
| 3–3 | 341 | 3.41% |
| 4–4 | 63 | 0.63% |
| 5–5 | 7 | 0.07% |

### Calitate relativă

| Diferență | Victorie favorit | Egal | Înfrângere favorit |
|---|---:|---:|---:|
| 5 | 44.6% | 36.4% | 19.0% |
| 10 | 63.1% | 26.9% | 10.0% |
| 20 | 87.0% | 11.8% | 1.2% |

### Loturi generate pe eșalon

| Țară/eșalon | Meciuri | Egaluri | % | Goluri/meci | Diferență medie absolută calitate XI |
|---|---:|---:|---:|---:|---:|
| AND:1 | 750 | 261 | 34.80% | 2.932 | 7.22 |
| AND:2 | 750 | 319 | 42.53% | 2.428 | 4.67 |
| ROU:1 | 380 | 146 | 38.42% | 3.150 | 4.65 |
| ROU:2 | 380 | 146 | 38.42% | 3.108 | 4.43 |
| ROU:3 | 370 | 131 | 35.41% | 2.835 | 3.35 |
| ROU:4 | 370 | 175 | 47.30% | 2.416 | 2.80 |

## Interpretare

- S-au înscris 31113 goluri. 1–1 și 2–2 reprezintă 2.307/3.484 egaluri (66,2%); nu este doar o problemă de 0–0.
- Subsetul cu loturi generate: 1178/3000 egaluri (39,27%), România eșalon 4: 175/370 (47,30%). Nu este o estimare directă a frecvenței unei ligi în carieră.
- Pentru echipe identice, rata observată 38,4% depășește 25,99% obținut prin produsul distribuțiilor empirice marginale de goluri: sum_k P(gazde=k)P(oaspeți=k). Corelația golurilor celor două echipe este 0.421. Această comparație ipotetică rupe dependența dintre scorurile din același meci; nu este un etalon al fotbalului real și nu identifică singură cauza.
- Prima echipă care marchează câștigă 5194/9234 (56,25%); 2718 se termină egal. Echipa care conduce la pauză câștigă 3759/5768 (65,17%).
- Victorii gazde vs. oaspeți: 32,94% vs. 32,22%, diferență +0,72 puncte procentuale în amestecul testat. Nu demonstrează avantajul terenului în toate ligile.
- Schimbări per echipă: manager 1.5074, adversar 1.5106; nu apare diferența mare de acces la delegare din auditul .14.

## Ipoteze de investigat și următorul pas

Politica comună `spatialProposal` din `js/r23-match.js` reacționează la diferența de scor: echipa condusă trece pe atac și, dacă energia permite, pressing ridicat/tempo rapid; echipa care conduce devine defensivă cu linie joasă începând de la minutul 60 și poate trece la 4–5–1 la 75. Este un candidat de investigat împreună cu mecanica posesiei, nu o cauză demonstrată. Pentru a izola efectul, se recomandă un experiment A/B separat cu aceleași loturi, seed-uri și planuri, reacție comună actuală vs. strategii autonome distincte și control fără adaptare; măsurarea hazardului de marcare în funcție de starea scorului și un benchmark public pe ligi reale. Nu se impune un procent artificial de egaluri și nu se modifică scoruri. Nu s-au verificat în acest audit meciuri reale externe, cariere persistente, Android, PWA sau balans universal. R25.10.15 rămâne nemodificată și nepublicată.

## Dovezi

- `matches.csv`: toate cele 10.000 de rezultate, seed, loturi, planuri inițiale efective, goluri, xG, șuturi, schimbări, cartonașe, accidentări, scor la pauză și alte câmpuri.
- `run.json`: număr simulări, validări, configurare, hash-uri.
- `summary.json`: agregări brute, inclusiv perechi de formații și eșaloane.
- `run.log`: logul final complet.
- `audit.cjs`, `summarize.py`: reproducere fără modificarea repository-ului.

SHA-256 motor: `8138c347b42a93260b9f575a437bc1c53d6422ee2e691370b5752a3020e1de25`

SHA-256 generator carieră: `b3bc2d91a23bf9e75b2ec18001b6f786f492db61583b8f2c153d8fef0ef6b762`
