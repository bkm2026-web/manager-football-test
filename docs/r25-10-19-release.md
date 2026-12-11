# R25.10.19 — Full Team Organization & Chance Creation

**Status:** audit și piloturi implementate în instrumentele QA, nu în motorul activ. Baza cumulativă exactă este R25.10.18; runtime, UI, PWA și formatul salvărilor sunt neschimbate. Connected rămâne un candidat experimental neactivabil din aplicație. Fără publicare sau merge fără aprobarea proprietarului.

## 1. Obiectiv și diagnostic

Extinderea solicitată include **Defensive Organization, Midfield Organization și Attack Organization**, cu accent pe legăturile dintre compartimente, nu pe reducerea artificială a egalurilor. În motorul anterior, clasarea destinatarilor unei pase folosea progresul, distanța, spațiul la destinație și preferințele tactice, dar nu măsura direct obstrucția de-a lungul segmentului pasei. Două deplasări de pressing puteau scoate doi fundași din linie; mijlocașii nu aveau o prioritate explicită de legătură în construcție. Aceste observații au motivat experimentele, nu reprezintă o dovadă că un singur mecanism cauzează toate abaterile statistice.

## 2. Variante experimentale

| Variantă | Modificare |
|---|---|
| Baseline | Modulul real R25.10.18, fără modificare. |
| Defense | Compactitate laterală a fundașilor și mijlocașilor fără minge; deplasarea presorului secund este limitată, cu preferință pentru acoperire din alt compartiment când este apropiat. |
| Midfield | Două adâncimi de susținere, repoziționare relativă la minge, scor de selecție și penalizare moderată pentru culoarele de pasă obstruate; preferință pentru legătura prin mijloc. |
| Attack | Un atacant coboară la construcție când mingea este departe, ceilalți se deplasează în spații avansate; preferință suplimentară pentru pase spre atacanți disponibili. |
| Combined | Cele trei variante integrale. |
| Connected | Defense + Midfield + Attack, dar deplasările și preferința ofensivă sunt reduse. |

Nu s-a schimbat formula directă xG, numărul de extrageri RNG per evaluare de destinatar, catalogul, calitățile jucătorilor sau regulile după scor. Geometria modifică indirect ocaziile și probabilitatea lor. Candidatul folosește aceeași geometrie în motor și reconstrucția jurnalului și aceleași reguli pentru AI, Auto și Semi. Implementările sunt compilate separat în CommonJS de `scripts/organization-r25-10-19.cjs`; nu sunt importate de aplicația web. Diferențele complete se găsesc în fișierele `.diff` din directorul QA. Ele nu trebuie aplicate direct la motor: o eventuală integrare cere contract de versiune și compatibilitate.

## 3. Metodă și rezultate pilot

9 grupe țară–eșalon (AND I/II, ROU I/IV, ENG I/VI, GER I/IV, GIB I), seed de lot 19001, câte 24 de scenarii în fiecare grupă, deci 216 scenarii pereche. Sunt incluse cinci formații și patru seturi de instrucțiuni inițiale, selectate determinist. Aceleași loturi, XI, planuri și seed-uri pentru variante. Pilotul folosește contextul opțional .18 activ. Cinci variante inițiale (1.080 jurnale) și un pilot suplimentar Connected (216 jurnale). Alegerea Connected s-a făcut după pilot și înainte de holdout; coeficienții nu au fost modificați în timpul holdout-ului.

| Variantă (216 meciuri fiecare) | Goluri/meci | Egaluri | 0–0 | Pondere pase MID | Culoare ocupate |
|---|---:|---:|---:|---:|---:|
| Baseline | 2,84 | 30,09% | 9,26% | 10,58% | 56,68% |
| Defense | 2,80 | 26,39% | 7,41% | 10,84% | 58,65% |
| Midfield | 3,09 | 25,93% | 9,72% | 27,10% | 43,35% |
| Attack | 3,69 | 23,61% | 5,56% | 13,05% | 59,33% |
| Combined | 3,49 | 23,15% | 8,80% | 28,37% | 49,87% |
| Connected | 3,15 | 24,54% | 8,33% | 28,33% | 47,21% |

**Decizie de pilot:** Connected păstrează implicarea mijlocului, cu efect ofensiv mai moderat decât Attack și Combined. Nu a fost selectată doar pentru rata egalurilor. Nici pilotul, nici holdout-ul nu folosesc o cotă de scoruri sau rezultate.

## 4. Holdout independent — meciuri izolate

Seed-uri de lot 19002 și 19003, aceleași nouă grupe, 30 scenarii per grupă/seed. 540 scenarii distincte, testate în ambele contexte .18 (dezactivat/activat) și în ambele variante. Rezultă 1.080 perechi de condiții și 2.160 jurnale; perechile au intrări identice, verificate în `audit-verification.json`. Toate jurnalele pilot și holdout au trecut `validateBasic` și reconcilierea cu geometria reconstruită.

| Indicator | Context dezactivat: referință → Connected | Context activat: referință → Connected |
|---|---:|---:|
| Meciuri per variantă | 540 → 540 | 540 → 540 |
| Goluri/meci | 2,59 → 2,88 | 2,69 → 3,05 |
| Egaluri | 29,26% → 25,56% | 27,41% → 24,44% |
| 0–0 | 11,48% → 8,33% | 9,63% → 6,48% |
| Victorii gazde | 38,33% → 38,89% | 40,93% → 39,26% |
| Șuturi/meci (toate) | 25,22 → 25,62 | 25,24 → 25,71 |
| Diferență ≥3 goluri | 12,78% → 16,48% | 13,33% → 18,15% |
| Primul marcator pierde | 8,58% → 10,91% | 9,02% → 10,89% |
| Liderul la pauză pierde | 5,85% → 5,54% | 5,09% → 6,14% |
| Favoritul pierde (diferență XI ≥5) | 16,34% → 15,84% | 16,83% → 14,36% |
| Pase efectuate de MID | 12,81% → 31,16% | 12,88% → 31,30% |
| Pase prin culoare ocupate | 57,72% → 46,90% | 57,83% → 46,85% |
| Pase MID→FWD/meci (încercări) | 21,15 → 47,23 | 21,27 → 47,31 |
| Reușita paselor MID→FWD | 85,11% → 81,38% | 85,10% → 81,43% |
| Șut după pasă MID reușită în aceeași posesie | 18,74% → 40,27% | 18,73% → 40,68% |
| Lățime medie DEF (unități normalizate) | 342,48 → 295,59 | 342,52 → 295,61 |
| Distanță mediane DEF–MID | 211,39 → 212,58 | 211,40 → 212,60 |
| Distanță mediane MID–FWD | 266,12 → 264,85 | 266,09 → 264,81 |
| Opțiuni medii de susținere | 1,88 → 2,25 | 1,88 → 2,25 |
| Șuturi aproape de poartă (joc deschis) | 39,61% → 46,71% | 39,38% → 46,57% |
| Șuturi FWD (joc deschis) | 98,92% → 95,08% | 98,93% → 95,22% |

Culoar ocupat = distanța minimă a unui adversar non-GK față de segmentul pasei sub 45 de unități, între 12% și 88% din segment. Este un indicator geometric, nu o dovadă că o pasă trebuia interceptată. Terenul este normalizat 1000×600, nu metri. Susținere = coechipier non-GK între 55 și 180 unități de purtător. Șut apropiat = progres longitudinal ≥850. Metricile de rol folosesc poziția efectivă din cadru, nu eticheta naturală din lot. Pasă MID în aceeași posesie nu echivalează cu assist sau cu întreaga fază de construcție. Toate ratele sunt ponderate cu numitorii reali, nu medii ale procentelor per meci. Șuturile din faze fixe sunt separate de diagnosticul jocului deschis.

## 5. Validare persistentă — 40 de sezoane, 32 în primul eșalon

20 de cariere QA pornesc din primul eșalon: câte cinci țări, două variante, ambele contexte, seed 19004. Două sezoane per carieră în contextul activat, unul în contextul dezactivat. **30 sezoane și 6.756 meciuri seniori**, plus 6.756 U20 și 172 meciuri cupă ale managerului. Stările de start ale celor două variante au hash identic. Pentru țările cu mai multe eșaloane, clubul managerului înlocuiește un club de catalog în prima ligă, clubul de catalog fiind mutat în ultimul eșalon; se păstrează numărul de cluburi per divizie și toate ID-urile. Aceste stări sunt generate exclusiv în instrumentul QA, acceptate de validatorul original și cititorul standard/compact. Nu constituie o funcție nouă a jocului și nu simulează promovări fictive. În Gibraltar, startul normal este deja în primul eșalon.

Simulările folosesc comenzile reale de carieră, inclusiv calendarul, selecția AI, energia, accidentările, contractele, academiile, cupele și trecerea la sezonul următor. În laborator, selecția modulului experimental se face numai la seniori, ligă activă; cupele și U20 rămân pe motorul original. După rezultate diferite, loturile și evoluția sportivă pot diverge. Nu tratăm perechile de cariere ca perechi exacte de meciuri după start. Nu distribuim salvări experimentale care ar cere motorul neversionat.

| Indicator | Context dezactivat: referință → Connected | Context activat: referință → Connected |
|---|---:|---:|
| Meciuri per variantă | 1.126 → 1.126 | 2.252 → 2.252 |
| Goluri/meci | 3,48 → 3,44 | 3,35 → 3,29 |
| Egaluri | 22,47% → 22,20% | 21,05% → 22,69% |
| 0–0 | 5,24% → 6,57% | 5,42% → 6,66% |
| Victorii gazde | 41,92% → 44,23% | 42,41% → 42,23% |
| Victorii oaspeți | 35,61% → 33,57% | 36,55% → 35,08% |
| Diferență ≥3 goluri | 21,67% → 23,53% | 22,69% → 21,76% |
| Primul marcator pierde | 13,59% → 13,12% | 13,10% → 12,46% |
| Liderul la pauză pierde | 7,42% → 5,96% | 6,93% → 5,94% |
| Pase MID | 7,19% → 27,99% | 7,44% → 28,23% |
| Culoare ocupate | 56,64% → 43,62% | 57,61% → 43,71% |
| Pase MID→FWD/meci | 11,76 → 44,61 | 12,14 → 44,71 |
| Reușita paselor MID→FWD | 84,34% → 82,23% | 84,61% → 82,43% |
| Posesii din treimea proprie ajunse în treimea mediană | 60,78% → 69,32% | 60,61% → 69,37% |
| Șuturi după pasă MID reușită în aceeași posesie | 13,05% → 37,62% | 13,23% → 37,62% |
| Lățime DEF | 351,06 → 304,92 | 351,39 → 305,18 |
| Distanță mediane DEF–MID | 209,58 → 210,54 | 209,94 → 210,69 |
| Acoperire locală DEF (medie) | 1,01 → 0,95 | 1,00 → 0,96 |
| Șuturi apropiate | 39,33% → 42,62% | 39,84% → 42,82% |
| Șuturi FWD | 99,58% → 96,22% | 99,55% → 96,15% |

Acoperirea locală = fundaș situat între purtător și poarta atacată, în limita a 170 unități normalizate. Compactitatea laterală nu dovedește îmbunătățirea apărării în ansamblu: acoperirea locală scade ușor, iar distanța DEF–MID nu se reduce.

### Pe țări, primul eșalon — context dezactivat

| Țară | Meciuri/variantă | Goluri/meci | Egaluri | 0–0 |
|---|---:|---:|---:|---:|
| Andorra | 90 | 3,44 → 3,74 | 20,00% → 18,89% | 6,67% → 5,56% |
| România | 240 | 3,55 → 3,42 | 27,08% → 20,83% | 4,58% → 5,42% |
| Anglia | 380 | 3,61 → 3,46 | 21,32% → 22,89% | 3,68% → 7,11% |
| Germania | 306 | 3,16 → 2,88 | 23,53% → 24,84% | 6,21% → 7,84% |
| Gibraltar | 110 | 3,78 → 4,69 | 15,45% → 18,18% | 8,18% → 4,55% |

Gibraltar rămâne un semnal de risc. În eșantionul persistent cu contextul activat, 0–0 în România crește de la 3,96% la 8,54%, iar egalurile în Anglia cresc de la 20,66% la 24,61%. Rezultatul agregat nu justifică o schimbare implicită.

### Promovare naturală — Andorra

Două cariere reale, seed 17001, cinci sezoane fiecare, pornind din liga inferioară, cu Connected permis exclusiv după intrarea în primul eșalon. Primele patru sezoane sunt identice la nivelul hash-ului salvărilor și ambele cariere promovează la sfârșitul sezonului 4. În sezonul 5, în liga I, baseline termină pe 8 (rămâne în liga I), Connected pe 10 (retrogradează). Un singur seed nu dovedește dezavantaj sistematic al managerului. Egalurile în sezonul superior sunt 24,44% în ambele variante, golurile 3,02 → 3,08, iar ponderea paselor MID 5,03% → 26,01%. Cele două cariere însumează 756 meciuri seniori și 756 U20; 180 dintre meciurile seniori sunt în liga I. Primele opt sezoane cumulate folosesc aceeași regulă de referință.

## 6. Decizie de integrare și limitări

Connected produce o construcție mult mai legată de mijloc în toate cele trei evaluări. Îmbunătățește compactitatea laterală și reduce pasele prin culoare ocupate, dar nu demonstrează compactitate longitudinală mai bună sau acoperire defensivă mai bună. În holdout apar mai multe victorii la scor mare; în cariere persistente cresc meciurile fără goluri și, în contextul activat, egalurile. Gibraltar generează în unele rulări prea multe goluri față de referință. Mijlocașii participă mai mult, dar ponderea șuturilor lor rămâne redusă. Nu există încă posesie continuă între evenimente, pressing colectiv pe roluri persistente, profiluri individuale de atacanți sau o calibrare validată pe ligi reale pentru acest model.

**Nu activăm Connected nici implicit, nici ca opțiune în joc.** Păstrăm variantele, diferențele și testele ca laborator reproductibil. O etapă viitoare trebuie să izoleze acoperirea longitudinală, presorul secund, tranzițiile după pierderea mingii, mișcarea celui de-al treilea jucător și diversitatea șuturilor fără a modifica artificial scorurile. Pentru integrare: versionare explicită, validarea carierelor persistente și în eșaloanele inferioare, holdout suplimentar cu seed-uri distincte, test browser și compatibilitate a meciurilor deja începute.

## 7. Validare și trasabilitate

- 1.296 jurnale pilot + 2.160 jurnale holdout + 6.756 meciuri persistente QA + 756 meciuri în cariere naturale = **10.968 meciuri seniori** în evaluarea statistică (nu include simulările unitare). În total, 7.512 meciuri U20 în carierele persistente.
- 232/232 teste funcționale, inclusiv 5 teste noi de audit; 4/4 grupe statice; 11/11 service worker VM, de la runtime .16 la .18 neschimbat.
- 32/32 identități sportive Auto vs. AI (ambele părți, ambele contexte), 32/32 simulări 5 minute vs. complet, 8/8 Semi cu toate propunerile aprobate vs. Auto. Toate în pilotul Connected.
- 80/80 restaurări de final de sezon (standard și compact) în laborator; 10/10 restaurări ale celor cinci stări inițiale în cititorul original. Nu sunt teste de acceptare a unui nou format experimental.
- 84/84 fișiere runtime, surse și active comparate SHA-256 cu arhiva exactă .18: identice. Inventarul PWA rămâne 72 active; UI și formatul de salvare nu se schimbă. Nu s-a retestat interfața browser sau Android fizic pentru o geometrie experimentală care nu este integrată.

Dovezi: `docs/r25-10-19-qa/` (configurații, jurnale pe grupe, rânduri individuale cu metrici, rezumate, tabele, hash-uri, loguri, diffs). `summary.json` conține agregările pilot/holdout/persistent și fiecare țară/eșalon/context. `natural/comparison.json` conține comparația hash-urilor. `audit-verification.json` conține reconcilierea eșantioanelor. Indicatorii sunt reconstruiți din evenimente și cadre; nu sunt măsurători din tracking real. Eșantioanele nu sunt independente între toate variantele și nu certifică echilibrul universal.

Reproducere, din rădăcina repository-ului (Node.js 22, Python 3):

```sh
npm test
npm run test:organization-pilot
npm run test:organization-holdout
npm run test:organization-persistent
npm run test:organization-natural
npm run test:organization-summary
node scripts/check-r25-10-6-worker.mjs /cale/catre/runtime-r25.10.16 .
```

Comenzile de audit scriu în `/tmp/mfw119`, fără să rescrie motorul aplicației. Nu aplicați diffs direct în producție. Exportați backup JSON înainte de orice activare a calibrării .18 deja disponibile în joc.

**NEXT: R25.10.20 — Coordinated Pressing, Transitions & Attacking Balance.** Rezolvați problemele de distanță verticală, acoperire și diversitate de ocazii și testați înainte de integrare. Ulterior: Final Acceptance & Staging, fără publicare/merge fără aprobare explicită.
