# MGMT-25 · Competitivitatea adversarilor AI pe 25 de sezoane

Reproducerea [MGMT-24](https://github.com/bkm2026-web/manager-football-test/commit/3015da059d10f2a14b7c141b9b294abce7abdb0a) pe Test. 27 cariere în 9 țări, 675 sezoane, 19192 meciuri de campionat și 2860 de cupă. 9596 observații club AI × sezon în divizia activă. Fiecare sezon reproduce toate câmpurile sportive, tactice și de pregătire din auditul precedent.

## Concluzie

În acest eșantion, adversarii AI devin mai puternici în medie. Cluburile delegate stabile în D1 cresc mai repede, iar cei mai buni rivali stagnează în medie. În S21–25, lotul AI are o medie OVR mai mare, dar un prim 11 mai slab decât clubul delegat. Loturile au dimensiuni diferite, iar selecția celor mai buni 11 jucători disponibili nu a fost simulată separat. Vârsta și restanțele de final de sezon nu susțin ipoteza unei crize generale a adversarilor.

Prioritatea pentru o comparație controlată este dezvoltarea seniorilor și efectul formei, urmate de calitatea recrutării. Păstrăm neschimbate regulile de promovare. Observațiile nu stabilesc câte titluri a produs fiecare mecanism.

## Aceleași 12 cariere prezente continuu în D1 din S11

Diferența medie dintre titularii clubului delegat și adversarii săi a trecut de la 5,41 la 7,12 puncte OVR. Modificări între intervale, în puncte OVR — club delegat 3,09, adversari 1,38. Media adversarilor a scăzut în 3 din 12 cariere. Valoarea maximă anuală a adversarilor, mediată pe cinci ani, a scăzut în 6 din 12.

| Sezoane | Titluri / 60 | XI delegat | XI AI | Cel mai bun XI AI | XI AI permanent | Diferență xG/meci |
|---|---:|---:|---:|---:|---:|---:|
| S11–15 | 37 | 87,92 | 82,51 | 88,75 | 84,36 | 1,89 |
| S16–20 | 48 | 90,06 | 83,50 | 88,90 | 85,43 | 2,29 |
| S21–25 | 58 | 91,01 | 83,89 | 88,99 | 85,63 | 2,45 |

Grupul permanent compară aceiași adversari prezenți în D1 în fiecare sezon din S11 până în S25. Include 123 adversari în 12 cariere, numărați separat pe carieră. Selecția favorizează echipele care au rezistat în D1.

## Lot, pregătire, recrutare și finanțe

Fiecare celulă arată clubul delegat / media adversarilor AI. Același grup de 12 cariere.

| Indicator | S11–15 | S16–20 | S21–25 |
|---|---:|---:|---:|
| OVR lot la final de sezon | 73,66 / 79,07 | 74,53 / 80,11 | 75,11 / 80,69 |
| Jucători în lot | 22,85 / 18,00 | 22,88 / 18,00 | 23,10 / 18,00 |
| Vârsta titularilor | 29,03 / 26,03 | 29,03 / 26,93 | 29,49 / 26,59 |
| Titulari de maximum 23 ani | 8,1% / 28,1% | 9,1% / 25,7% | 8,1% / 30,8% |
| Titulari de minimum 30 ani | 50,2% / 20,7% | 48,8% / 31,6% | 53,7% / 29,1% |
| Energie la start | 97,00 / 95,98 | 96,82 / 96,08 | 96,66 / 96,22 |
| Ritm de joc | 96,46 / 95,83 | 96,58 / 96,03 | 96,64 / 95,84 |
| Factor de condiție | 1,0481 / 1,0000 | 1,0495 / 1,0000 | 1,0515 / 1,0000 |
| Δ OVR în sezon per jucător păstrat | 2,14 / 0,14 | 2,15 / 0,09 | 2,16 / 0,09 |
| Nivel academie | 1,00 / 4,98 | 1,00 / 4,99 | 1,00 / 5,00 |
| Absolvenți proprii în lot | 0,37 / 9,85 | 0,18 / 11,68 | 0,33 / 12,09 |
| Titularizări ale absolvenților proprii | 0,9% / 66,0% | 0,3% / 71,9% | 0,4% / 71,0% |
| Sosiri din piață pe sezon | 1,50 / 0,93 | 1,10 / 0,91 | 1,22 / 0,94 |
| Titularizări ale jucătorilor sosiți prin piață în sezon | 10,3% / 2,5% | 8,3% / 2,4% | 9,3% / 2,5% |
| OVR la final al jucătorilor noi față de start | 88,44 / 72,95 | 89,23 / 73,86 | 89,94 / 74,68 |
| Sold la final, unități interne | 40135 / 150106 | 81842 / 210879 | 132708 / 270781 |
| Cluburi cu restanțe salariale sau operaționale | 0,0% / 0,0% | 0,0% / 0,0% | 0,0% / 0,0% |

În S21–25, 65,7% dintre observațiile AI nu au avut achiziții în tranzacții AI–AI ca parte cumpărătoare. 32,5% nu au avut nicio sosire înregistrată prin piață, incluzând jucătorii primiți la schimb și tranzacțiile cu managerul. Soldul de final nu este bugetul disponibil în timpul ferestrei.

## Când sunt câștigate titlurile în D1?

În toate sezoanele jucate în D1, gruparea folosește media OVR a titularilor clubului delegat față de mediile rivalilor din același sezon. Cele două întâlniri per rival acoperă doar o parte din meciurile lui. Diferențele dintre grupe nu izolează efectul antrenamentului sau al tacticii.

| XI delegat | Sezoane D1 | Titluri | Puncte/meci | Δ xG/meci |
|---|---:|---:|---:|---:|
| Sub media AI | 91 | 4 | 1,43 | 0,02 |
| Cel puțin media AI, sub liderul AI | 100 | 43 | 2,11 | 1,34 |
| Cel puțin nivelul liderului AI | 139 | 130 | 2,57 | 2,47 |

## România în S21–25

| Club | Titluri | OVR lot delegat / AI | OVR titulari delegat / AI | OVR jucători noi delegat / AI | Titularizări absolvenți delegat / AI |
|---|---:|---:|---:|---:|---:|
| Viitorul Arges | 5 | 68,09 / 81,62 | 87,72 / 84,67 | 83,63 / 76,10 | 0,2% / 75,5% |
| Stejarul Teghes | 0 | 63,66 / 81,44 | 79,14 / 84,88 | 76,25 / 74,36 | 0,0% / 75,1% |
| Olimpia Sud | 4 | 67,94 / 82,07 | 87,41 / 84,95 | 84,56 / 75,10 | 0,7% / 75,3% |

## D1, toate carierele care au jucat în interval

| Sezoane | Sezoane în D1 | Titluri | XI delegat | XI AI | Cel mai bun XI AI |
|---|---:|---:|---:|---:|---:|
| S1–5 | 15 | 0 | 72,46 | 73,41 | 82,61 |
| S6–10 | 52 | 9 | 81,02 | 79,34 | 87,26 |
| S11–15 | 79 | 41 | 85,85 | 82,65 | 88,74 |
| S16–20 | 87 | 57 | 88,07 | 84,20 | 89,27 |
| S21–25 | 97 | 70 | 89,24 | 85,04 | 89,93 |

## Pe club, S11–15 și S21–25

Fiecare cifră din coloana diviziilor indică liga jucată în acel sezon. Comparațiile care schimbă divizia includ schimbarea adversarilor.

| Țară | Club | Divizii | XI delegat | XI AI | Cel mai bun XI AI | Titluri |
|---|---|---|---:|---:|---:|---:|
| ROU | Viitorul Arges | 11111 → 11111 | 78,77 → 87,72 | 80,91 → 84,67 | 85,89 → 88,83 | 0 → 5 |
| ROU | Stejarul Teghes | 21111 → 11111 | 75,05 → 79,14 | 78,18 → 84,88 | 84,26 → 89,40 | 1 → 0 |
| ROU | Olimpia Sud | 21111 → 11111 | 77,94 → 87,41 | 77,54 → 84,95 | 83,40 → 89,49 | 3 → 4 |
| ENG | Hillford Athletic | 44444 → 45555 | 67,46 → 59,50 | 67,75 → 60,62 | 75,57 → 66,94 | 0 → 0 |
| ENG | Eastbridge Town | 54554 → 66655 | 63,19 → 56,70 | 63,19 → 54,93 | 67,96 → 61,70 | 0 → 0 |
| ENG | Westmere Rovers | 45454 → 55555 | 62,94 → 59,57 | 64,09 → 61,45 | 71,27 → 68,25 | 0 → 0 |
| BRA | União das Pedras | 33333 → 33333 | 69,10 → 71,74 | 70,37 → 71,69 | 76,02 → 76,75 | 0 → 0 |
| BRA | Estrela do Vale | 34444 → 33334 | 67,60 → 68,68 | 64,10 → 69,70 | 71,15 → 75,95 | 0 → 0 |
| BRA | Aurora do Sul | 33321 → 22111 | 73,99 → 83,26 | 73,10 → 81,73 | 79,35 → 87,77 | 0 → 0 |
| GER | Grünwald Adler | 21111 → 11111 | 81,02 → 92,84 | 85,98 → 89,82 | 90,84 → 93,34 | 0 → 5 |
| GER | Nordtal 04 | 22222 → 11111 | 74,78 → 84,54 | 80,49 → 88,68 | 86,64 → 92,69 | 0 → 0 |
| GER | Rotstein 09 | 22222 → 21111 | 79,23 → 85,17 | 80,74 → 87,41 | 88,27 → 91,60 | 0 → 0 |
| ESP | Sierra Norte | 44444 → 33322 | 71,39 → 76,16 | 70,88 → 76,78 | 74,70 → 82,14 | 0 → 0 |
| ESP | Costa Azul | 33444 → 43444 | 73,59 → 74,83 | 70,16 → 70,18 | 75,14 → 76,37 | 0 → 0 |
| ESP | Unión del Parque | 32221 → 11111 | 77,67 → 91,43 | 79,43 → 90,07 | 85,45 → 93,50 | 0 → 2 |
| JPN | Minato Stars | 11111 → 11111 | 89,79 → 91,97 | 81,89 → 84,37 | 87,93 → 89,02 | 5 → 5 |
| JPN | Aoba United | 11111 → 11111 | 89,16 → 91,83 | 81,47 → 83,92 | 86,92 → 89,83 | 4 → 5 |
| JPN | Sakura Hills | 11111 → 11111 | 89,34 → 91,19 | 82,74 → 84,23 | 88,51 → 89,14 | 5 → 5 |
| POR | Vale Verde | 11111 → 11111 | 88,14 → 92,51 | 85,30 → 87,23 | 91,75 → 91,72 | 2 → 5 |
| POR | Atlético do Rio | 11111 → 11111 | 91,34 → 92,68 | 85,58 → 86,76 | 91,15 → 92,00 | 2 → 5 |
| POR | União da Praia | 11111 → 11111 | 92,05 → 92,07 | 86,94 → 86,90 | 91,56 → 91,87 | 4 → 4 |
| DEN | Søpark IF | 11111 → 11111 | 80,40 → 84,73 | 83,73 → 82,35 | 89,67 → 89,70 | 0 → 1 |
| DEN | Nordhavn Boldklub | 11111 → 11111 | 88,30 → 91,33 | 82,61 → 83,66 | 88,49 → 87,56 | 3 → 5 |
| DEN | Havblik BK | 11111 → 11111 | 85,56 → 89,68 | 82,22 → 83,95 | 89,71 → 88,92 | 0 → 4 |
| RSA | Coastal Stars | 11111 → 11111 | 88,44 → 90,43 | 80,40 → 80,34 | 87,81 → 86,89 | 5 → 5 |
| RSA | Valley Strikers | 11111 → 11111 | 84,53 → 90,51 | 79,87 → 80,60 | 87,73 → 87,05 | 3 → 5 |
| RSA | Highland United | 11111 → 11111 | 89,65 → 90,26 | 80,21 → 80,08 | 87,55 → 85,11 | 4 → 5 |

## Ce merită testat separat

1. Dezvoltarea seniorilor. În js/r24-squad.js, advanceAISeniors acordă în avans un punct eligibil. reconcileAISeniors îl retrage înainte de ageRoster în js/r23-career.js. Clubul delegat are antrenament individual în timpul sezonului. Diferența măsurată între start și final exclude trecerea de sezon. Nu reprezintă creșterea anuală netă.
2. Academia. În js/r23-career.js, youthFillAI generează juniorii cu intakeLevel 1. Nivelul academiei AI influențează apoi antrenamentul. academyFill folosește nivelul și la generarea juniorilor clubului delegat. Pentru a izola efectul trebuie comparate aceleași generații și condiții inițiale.
3. Piața. În js/r24-market.js, recruitmentPlan protejează titularii și restrânge eligibilitatea rezervelor. Un club implicat într-o tranzacție AI anterioară în aceeași fereastră are opțiuni limitate. Merită măsurate ofertele respinse și câștigul sportiv posibil înainte de schimbarea regulilor.
4. Forma și moralul. matchTeam din js/r24-squad.js aplică factorul de condiție al clubului delegat în funcție de formă, moral, coeziune și căpitan. OVR este calculat separat, fără acest coeficient.

## Metodă și reproducere

Primul 11, antrenamentele, contractele, listarea, transferurile și academia sunt delegate la fiecare pas. Asistent automat în campionat și cupe. Fără intervenții manuale. Testul verifică restaurarea în memorie după fiecare sezon.
OVR este M.quality pe postul natural. XI folosește titularii reali la începutul meciurilor de campionat contra clubului delegat, două întâlniri per adversar. Cel mai bun XI AI este maximul mediilor pe adversar, apoi media maximelor anuale. Loturile, soldurile și nivelurile se citesc înainte de trecerea de sezon. Fiecare sezon al fiecărei cariere cântărește egal, iar în acel sezon fiecare adversar are aceeași pondere. Punctele și xG sunt ponderate cu numărul de meciuri. Jucătorii păstrați sunt identificați după ID la ambele capete ale sezonului. Sosirile includ schimburi și împrumuturi înregistrate. Juniorii proprii sunt recunoscuți din registrele de promovări. Analiză descriptivă, fără estimarea contribuției cauzale a fiecărei reguli.

Din rădăcina proiectului cu Node 24, într-un director temporar gol. Fișierele temporare conțin indicatori pe club, fără salvări de carieră.

~~~sh
workdir=$(mktemp -d)
for country in ROU ENG BRA GER ESP JPN POR DEN RSA; do
  for seed in 123 509 2027; do
    node scripts/audit-mgmt25.mjs "$country" "$seed" > "$workdir/$country$seed.json" || exit 1
  done
done
node scripts/report-mgmt25.mjs "$workdir"
node --test tests/basic-current-mgmt25.test.mjs
~~~
