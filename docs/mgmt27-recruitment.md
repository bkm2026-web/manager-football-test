# MGMT-27 · Recrutarea AI și primul 11

Comparație cu [MGMT-26](https://github.com/bkm2026-web/manager-football-test/commit/28710f850b53302fb1d99ddfe157bb458a431bf0). Primul 11, antrenamentele, contractele, listarea, transferurile și academia sunt delegate la fiecare pas. Asistent automat în campionat și cupe. Fără intervenții manuale.

## Ipoteză

Referința evaluează posturile pe baza unui 4-3-3, deși antrenorul AI poate alege dintre cinci formații. Varianta testată estimează formula preferată cu toți jucătorii apți și energie maximă. La cumpărare, noul jucător trebuie să depășească cu minimum două puncte OVR pragul de titular în ambele formule. La schimb, sunt protejați titularii din ambele formule și înlocuitorii necesari în absența lor. Bugetele, frecvența tranzacțiilor permise, prețurile și motorul de meci rămân neschimbate.

## Recrutarea în divizia activă

| Indicator | Pilot inițial | Pilot test | 25 sezoane inițial | 25 sezoane test |
|---|---:|---:|---:|---:|
| Sezoane | 20 | 20 | 225 | 225 |
| Meciuri de campionat ale clubului delegat | 496 | 536 | 6504 | 6532 |
| Meciuri de cupă ale clubului delegat | 33 | 37 | 918 | 918 |
| Achiziții AI | 140 | 138 | 1560 | 1550 |
| Interne | 71 | 75 | 871 | 860 |
| Din străinătate | 40 | 40 | 444 | 439 |
| Jucători liberi | 29 | 23 | 245 | 251 |
| OVR la semnare | 61,84 | 62,98 | 71,66 | 71,39 |
| Titulari în minimum jumătate din meciurile rămase | 132 | 137 | 1488 | 1547 |
| Ponderea acestor achiziții | 94,3% | 99,3% | 95,4% | 99,8% |
| Fără titularizare | 0 | 0 | 13 | 0 |
| Titularizări după sosire | 2233 | 2489 | 29322 | 30576 |
| Meciuri disponibile după sosire | 2441 | 2634 | 32192 | 32145 |
| Procentul meciurilor începute ca titular | 91,5% | 94,5% | 91,1% | 95,1% |
| Titularizări ale absolvenților proprii | 12,5% | 12,4% | 55,0% | 54,9% |
| OVR mediu XI AI | 62,18 | 62,74 | 72,94 | 71,80 |
| OVR cel mai bun rival | 68,52 | 69,26 | 78,85 | 77,59 |
| OVR mediu XI delegat | 63,76 | 63,74 | 74,20 | 73,45 |
| Restanțe la final, observații club × sezon | 0 | 0 | 0 | 0 |

## Interpretarea rulării MGMT-27 pe Test

În eșantionul extins, proporția achizițiilor care devin titulari frecvenți crește în toate cele nouă cariere. Media primului 11 AI scade ușor chiar și în perechile din aceeași divizie. Păstrăm schimbarea pe Test pentru evaluarea recrutării. Nu putem confirma o creștere a calității titularilor.
Cluburile delegate retrogradează mai des și continuă să domine în ultimele cinci sezoane din D1. Înainte de lansare, merită repetate carierele cu alte valori inițiale pentru a verifica stabilitatea după promovare.

## Echilibru sportiv pe 25 de sezoane

| Indicator | Referință | Test |
|---|---:|---:|
| Cluburi promovate până în S5 | 8 | 7 |
| Cluburi promovate cel puțin o dată | 9 | 9 |
| Promovări | 21 | 28 |
| Retrogradări | 4 | 12 |
| Cluburi ajunse în D1 | 6 | 6 |
| Cluburi în D1 după S25 | 6 | 6 |
| Titluri / sezoane în D1 | 65 / 103 | 58 / 95 |
| Titluri / sezoane în D1 în S21–25 | 24 / 30 | 23 / 30 |
| Puncte pe meci în D1 | 2,21 | 2,18 |
| Diferență xG pe meci în D1 | 1,57 | 1,61 |
| Perechi club–sezon în aceeași divizie | 178 | 178 |
| OVR XI AI în aceste perechi | 73,97 | 73,60 |
| OVR cel mai bun rival în aceste perechi | 79,66 | 79,33 |
| OVR XI delegat în aceste perechi | 75,85 | 75,39 |
| Titularizări după sosire în aceste perechi | 90,4% | 95,0% |
| Achiziții în aceste perechi | 1233 | 1223 |

## Trasee individuale

Fiecare pereche compară referința cu varianta de test. Anul promovării este cel în care clubul obține accesul în divizia superioară.

| Club | Seed | Achiziții AI | Titulari frecvenți | XI AI | Prima promovare | Acces D1 | După S25 | Titluri |
|---|---:|---:|---:|---:|---|---|---|---:|
| Viitorul Arges | 123 | 172 → 169 | 161 → 168 | 74,31 → 75,20 | S1 → S1 | S9 → S8 | D1 → D1 | 5 → 3 |
| Stejarul Teghes | 509 | 173 → 173 | 161 → 173 | 73,50 → 72,36 | S1 → S1 | S11 → S9 | D1 → D1 | 1 → 7 |
| Olimpia Sud | 2027 | 173 → 172 | 166 → 172 | 73,01 → 70,80 | S2 → S3 | S11 → S12 | D1 → D1 | 12 → 12 |
| Sierra Norte | 123 | 173 → 173 | 167 → 172 | 70,15 → 68,71 | S17 → S15 | — → — | D2 → D4 | 0 → 0 |
| União das Pedras | 123 | 173 → 172 | 165 → 172 | 67,89 → 66,59 | S2 → S6 | — → — | D3 → D3 | 0 → 0 |
| Hillford Athletic | 123 | 175 → 173 | 174 → 173 | 63,29 → 60,47 | S1 → S3 | — → — | D6 → D5 | 0 → 0 |
| Aoba United | 509 | 175 → 174 | 169 → 174 | 76,99 → 76,46 | S3 → S3 | S8 → S10 | D1 → D1 | 16 → 9 |
| Vale Verde | 123 | 173 → 173 | 163 → 173 | 80,27 → 79,52 | S5 → S5 | S6 → S8 | D1 → D1 | 12 → 10 |
| Coastal Stars | 123 | 173 → 171 | 162 → 170 | 77,09 → 76,09 | S2 → S4 | S2 → S4 | D1 → D1 | 19 → 17 |

## Metodă și limite

Pilotul are patru cluburi pe cinci sezoane. Testul extins are nouă cluburi din șapte țări pe 25 de sezoane, inclusiv cele trei cluburi românești. Trei cariere din pilot se regăsesc în testul extins. Primele cinci sezoane ale fiecăreia sunt verificate pentru reproducere exactă. Nu însumăm rezultatele celor două eșantioane.
Sunt observate toate formațiile de start din campionatul activ, inclusiv AI contra AI. Pentru fiecare achiziție făcută de un club activ prin piața independentă AI se numără meciurile de campionat jucate ulterior de cumpărător până la sfârșitul sezonului. Zilele libere și meciurile de dinaintea transferului sunt excluse. Absențele prin accidentare sau suspendare rămân în numitor. Titular frecvent înseamnă minimum jumătate din partidele rămase.
OVR la semnare se referă doar la jucătorii aleși de cumpărător, inclusiv cei liberi. Nu include jucătorii primiți de vânzător la schimb, promovările din academie sau acordurile separate ale managerului. Pentru academie, indicatorul este ponderea titularizărilor jucătorilor promovați de clubul la care joacă. OVR mediu XI folosește valoarea pe postul natural. Fiecare sezon are pondere egală. Cel mai bun rival este clubul AI cu cea mai mare medie XI în acel sezon.
Perechile din aceeași divizie limitează diferențele de nivel între ligi. Loturile, adversarii și rezultatele pot totuși să difere după un transfer. Numărul de cluburi nu permite generalizarea la toate carierele.

## Reproducere

Node 24. BASE indică versiunea MGMT-26, iar TRIAL versiunea experimentală. Fiecare rulare are proces propriu. Rezultatele temporare sunt statistici, fără salvări de carieră.

~~~sh
tmp=$(mktemp -d)
mkdir "$tmp/pilot" "$tmp/full"
for arm in base trial; do
  root="$BASE"
  if [ "$arm" = trial ]; then root="$TRIAL"; fi
  for key in ROU123 ESP123 DEN509 JPN509; do
    node scripts/audit-mgmt27.mjs "$root" "$arm" "$key" 5 > "$tmp/pilot/$arm$key.json" || exit 1
  done
  for key in ROU123 ROU509 ROU2027 ESP123 BRA123 ENG123 JPN509 POR123 RSA123; do
    node scripts/audit-mgmt27.mjs "$root" "$arm" "$key" 25 > "$tmp/full/$arm$key.json" || exit 1
  done
done
node scripts/report-mgmt27.mjs "$tmp"
node --test tests/basic-current-mgmt27.test.mjs
~~~
