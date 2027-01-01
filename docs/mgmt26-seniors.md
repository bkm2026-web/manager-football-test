# MGMT-26 · Dezvoltarea anuală a seniorilor AI

Două variante pe aceleași 27 de cluburi din 9 țări. Fiecare carieră pornește din ultima divizie și rulează 25 de sezoane. [Referința MGMT-25](https://github.com/bkm2026-web/manager-football-test/commit/28193a03f40e40cd4912ffd4eeb73e8e3099381c) reproduce toate cele 675 de rezultate anuale MGMT-24. Varianta testată reproduce integral primul sezon al fiecărui club, până la prima aplicare a regulii.

## Decizie · Regula rămâne experimentală

Declinul anual al veteranilor AI folosiți constant s-a apropiat de cel al clubului delegat. În schimb, mai puține cluburi au promovat în primele cinci sezoane, iar ponderea titlurilor câștigate de cluburile delegate în S21–25 a crescut. Varianta a schimbat și traseul de calificare urmărit de testul WLIVE-12B.4C. Nu activăm regula în joc.

## Regula evaluată

După un sezon cu minimum 1.350 de minute de campionat, un jucător AI în vârstă de 30–34 de ani pe parcursul sezonului poate păstra un punct din atributul principal la schimbarea anului. Portarii păstrează la intervenții, fundașii la apărare, mijlocașii la pase și atacanții la finalizare. Celelalte atribute își păstrează declinul normal. Jucătorii managerului, împrumuturile returnate, echipele inactive și carierele fără sistemul actual de antrenament sunt excluse. Nu există schimbări în motorul de meci, economie sau regulile de promovare.

## Efect direct

Pentru 24216 observații eligibile, comparația cu declinul normal al acelorași jucători a găsit 16379 cazuri cu un punct OVR păstrat. În rest, rotunjirea sau limitele atributelor nu modifică OVR. Fiecare jucător AI de 30+ ani păstrat la club a fost verificat pe toate cele șase atribute în varianta testată. Niciunul nu a primit un OVR mai mare decât înainte de îmbătrânire.

## Evoluția anuală a jucătorilor cu minimum 1.350 de minute

OVR la începutul sezonului următor minus OVR la începutul sezonului analizat. Grupele folosesc vârsta din sezonul analizat. Grupa 30+ include și jucătorii de 35 de ani, cărora li se aplică declinul obișnuit.

| Vârsta | Delegat inițial | AI inițial | Delegat test | AI test | Observații AI inițial / test |
|---|---:|---:|---:|---:|---:|
| ≤23 | 2,08 | 1,37 | 2,05 | 1,38 | 34819 / 33323 |
| 24–27 | 0,50 | 0,69 | 0,47 | 0,70 | 31637 / 30506 |
| 28–29 | -0,35 | -0,49 | -0,32 | -0,50 | 15099 / 14537 |
| 30+ | -0,55 | -1,52 | -0,54 | -0,94 | 25264 / 26605 |

## Verificarea echilibrului sportiv

| Indicator | Inițial | Test |
|---|---:|---:|
| Sezoane | 675 | 675 |
| Meciuri de campionat | 19192 | 18884 |
| Meciuri de cupă | 2860 | 2901 |
| Prima promovare până în S5 | 26 | 22 |
| Fără promovare în 25 de sezoane | 0 | 1 |
| Promovări | 77 | 74 |
| Retrogradări | 31 | 30 |
| Acces D1 până în S17 | 19 | 19 |
| Acces D1 până în S25 | 20 | 19 |
| În D1 după S25 | 20 | 19 |
| Cluburi campioane | 17 | 18 |
| Serii de minimum cinci titluri (cluburi) | 14 | 13 |
| Cea mai lungă serie de titluri | 19 | 18 |
| Titluri / sezoane în D1 | 177 / 330 | 179 / 315 |
| Titluri / sezoane D1 în S21–25 | 70 / 97 (72,2%) | 75 / 94 (79,8%) |
| Puncte pe meci în D1 | 2,13 | 2,15 |
| Diferență xG pe meci în D1 | 1,48 | 1,48 |
| Cluburi AI cu restanțe / observații la sfârșit de sezon | 0 / 9596 | 0 / 9442 |

La finalul S25, 2 cluburi sunt într-o divizie superioară față de referință, 23 în aceeași divizie și 2 într-o divizie inferioară. Cluburi fără promovare în test — Costa Azul.

9 cluburi au câștigat mai multe titluri, 10 au câștigat mai puține. Schimbarea mediei nu implică o schimbare uniformă a dificultății pentru fiecare club.

### Aceleași 9 cluburi prezente continuu în D1 din S11 în ambele variante

Această selecție favorizează cluburile stabile. Ponderea titlurilor pentru toate cluburile din D1 este afișată separat mai sus.

| Interval | Titluri inițial / test | XI delegat inițial / test | XI AI inițial / test | Cel mai bun rival inițial / test | Δ xG pe meci inițial / test |
|---|---:|---:|---:|---:|---:|
| S11–15 | 26 / 22 din 45 | 87,20 / 85,86 | 82,36 / 82,39 | 88,78 / 88,63 | 1,82 / 1,58 |
| S16–20 | 34 / 39 din 45 | 89,52 / 89,41 | 83,13 / 83,34 | 88,69 / 88,92 | 2,24 / 2,27 |
| S21–25 | 43 / 43 din 45 | 90,63 / 90,46 | 83,52 / 83,67 | 88,56 / 89,29 | 2,42 / 2,43 |

## Parcursul fiecărui club

Fiecare pereche compară referința cu varianta testată. Accesul în D1 se înregistrează la promovare. Titlul este numărat numai pentru un sezon efectiv jucat în D1.

| Țară | Club | Seed | Prima promovare | Acces D1 | După S25 | Titluri | Serie maximă |
|---|---|---:|---|---|---|---:|---:|
| ROU | Viitorul Arges | 123 | S1 → S1 | S9 → S8 | D1 → D1 | 5 → 6 | 5 → 3 |
| ROU | Stejarul Teghes | 509 | S1 → S1 | S11 → S9 | D1 → D1 | 1 → 13 | 1 → 12 |
| ROU | Olimpia Sud | 2027 | S2 → S3 | S11 → S13 | D1 → D1 | 12 → 11 | 11 → 6 |
| ENG | Hillford Athletic | 123 | S1 → S1 | — → — | D6 → D5 | 0 → 0 | 0 → 0 |
| ENG | Eastbridge Town | 509 | S1 → S1 | — → — | D5 → D5 | 0 → 0 | 0 → 0 |
| ENG | Westmere Rovers | 2027 | S2 → S2 | — → — | D6 → D5 | 0 → 0 | 0 → 0 |
| BRA | União das Pedras | 123 | S2 → S2 | — → — | D3 → D3 | 0 → 0 | 0 → 0 |
| BRA | Estrela do Vale | 509 | S1 → S1 | — → — | D4 → D4 | 0 → 0 | 0 → 0 |
| BRA | Aurora do Sul | 2027 | S4 → S3 | S14 → — | D1 → D4 | 0 → 0 | 0 → 0 |
| GER | Grünwald Adler | 123 | S4 → S6 | S11 → S17 | D1 → D1 | 9 → 0 | 9 → 0 |
| GER | Nordtal 04 | 509 | S2 → S2 | S20 → S15 | D1 → D1 | 0 → 1 | 0 → 1 |
| GER | Rotstein 09 | 2027 | S2 → S3 | S16 → S13 | D1 → D1 | 0 → 1 | 0 → 1 |
| ESP | Sierra Norte | 123 | S17 → S22 | — → — | D2 → D3 | 0 → 0 | 0 → 0 |
| ESP | Costa Azul | 509 | S2 → — | — → — | D4 → D4 | 0 → 0 | 0 → 0 |
| ESP | Unión del Parque | 2027 | S4 → S9 | S14 → S15 | D1 → D1 | 2 → 6 | 2 → 4 |
| JPN | Minato Stars | 123 | S4 → S7 | S7 → S12 | D1 → D1 | 16 → 9 | 16 → 9 |
| JPN | Aoba United | 509 | S3 → S5 | S8 → S11 | D1 → D1 | 16 → 10 | 10 → 5 |
| JPN | Sakura Hills | 2027 | S4 → S4 | S6 → S6 | D1 → D1 | 15 → 11 | 15 → 10 |
| POR | Vale Verde | 123 | S5 → S3 | S6 → S8 | D1 → D1 | 12 → 8 | 11 → 8 |
| POR | Atlético do Rio | 509 | S2 → S2 | S6 → S6 | D1 → D1 | 11 → 4 | 7 → 2 |
| POR | União da Praia | 2027 | S1 → S1 | S5 → S7 | D1 → D1 | 12 → 14 | 5 → 10 |
| DEN | Søpark IF | 123 | S2 → S2 | S2 → S2 | D1 → D1 | 1 → 14 | 1 → 12 |
| DEN | Nordhavn Boldklub | 509 | S1 → S1 | S1 → S1 | D1 → D1 | 12 → 11 | 7 → 10 |
| DEN | Havblik BK | 2027 | S2 → S3 | S2 → S3 | D1 → D1 | 6 → 15 | 6 → 12 |
| RSA | Coastal Stars | 123 | S2 → S3 | S2 → S3 | D1 → D1 | 19 → 18 | 19 → 18 |
| RSA | Valley Strikers | 509 | S3 → S4 | S3 → S4 | D1 → D1 | 14 → 11 | 13 → 8 |
| RSA | Highland United | 2027 | S2 → S2 | S2 → S2 | D1 → D1 | 14 → 16 | 14 → 16 |

## Metodă și limite

Primul 11, antrenamentul, contractele, listarea, transferurile și academia sunt delegate la fiecare pas. Asistent automat în campionat și cupe. La fiecare trecere de sezon se verifică punctajul, divizia și restaurarea în memorie.
Comparația individuală cere același jucător la același club la început, la final și la deschiderea sezonului următor, inclusiv după promovare sau retrogradare. Jucătorii transferați în afara clubului la aceste momente, retrași și eliberați nu intră în medie. O observație este un jucător într-un sezon, nu o persoană unică.
Pentru XI se folosesc titularii reali din campionat contra clubului delegat, în ambele manșe. Cel mai bun rival este cel cu cea mai mare medie anuală în aceste meciuri. Fiecare sezon are pondere egală în mediile XI. Punctele și xG sunt raportate la numărul de partide.
După prima trecere de sezon, evoluția competițiilor și transferurile pot diverge. Diferențele dintre cariere nu izolează efectul asupra fiecărui rezultat. Trei cluburi pe țară nu estimează frecvențele la nivel național.

## Reproducere

Node 24. Rulați din rădăcina proiectului MGMT-26, care păstrează jocul MGMT-25. Scriptul creează și șterge o copie temporară pentru fiecare simulare experimentală.

~~~sh
tmp=$(mktemp -d)
mkdir "$tmp/base" "$tmp/trial"
for arm in base trial; do
  root="."
  for country in ROU ENG BRA GER ESP JPN POR DEN RSA; do
    for seed in 123 509 2027; do
      node scripts/audit-mgmt26.mjs "$root" "$arm" "$country" "$seed" > "$tmp/$arm/$country$seed.json" || exit 1
    done
  done
done
node scripts/report-mgmt26.mjs "$tmp"
node --test tests/basic-current-mgmt26.test.mjs
~~~
