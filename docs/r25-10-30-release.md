# R25.10.30 — Domestic Competition Governance

**Status: PASS local; HOLD publicare și merge.**

Bază exactă: `MF-Football-World-R25.10.29-Repo-Complet.zip`, 123.309.259 bytes, SHA-256 `0a747aad6feb47b9ce80fd567b7a1290d824bea6a5fc062db2efec2bac5090ec`, 4.388 de fișiere. Continuitate după MFW Competition Center. Fără publicare și fără modificări ale algoritmului sportiv R25.10.25: `js/r23-match.js` și `js/r24-save-codec.js` sunt identice SHA-256 cu baza. Nu există un motor alternativ, un calendar paralel ori o activare selectabilă de utilizator.

## 1. Reguli sportive adoptate

### Cupa Națională

- Păstrează formatul MFW existent: 8 cluburi, inclusiv clubul managerului și reprezentare din piramida asociației proprii; trei runde eliminatorii (sferturi, semifinale, finală), după campionatul seniorilor. Nu este încă un tablou complet cu toate cluburile din țară.
- Toate meciurile de cupă disputate în cadrul carierei folosesc motorul unic. La egalitate după 90 de minute se folosesc penalty-uri, fără prelungiri, ca în regulile MFW anterioare.
- În asociația europeană a carierei, câștigătoarea Cupei Naționale obține un loc în Cupa Federațiilor dacă nu ocupă deja un loc eligibil pentru Liga de Elită. Selecția nu depinde de eșalonul clubului. În caz de dublă sau altă suprapunere cu Liga de Elită, se alocă locul următor conform clasamentului D1.
- Cotele rămân cele MFW: câte un loc pe competiție europeană dacă D1 din catalog are sub 12 cluburi, câte două dacă are minimum 12. Se alocă întâi Liga de Elită, apoi Cupa Federațiilor (cu prioritatea cupei), apoi Cupa Orizont; se exclud cluburile deja eligibile. Clubul din alt eșalon nu primește un rang D1 fictiv. Un loc de eligibilitate nu reprezintă garanția că toate cluburile eligibile sunt incluse într-un tablou internațional de dimensiune limitată.
- Regula cupei nu se aplică încă asociațiilor extraeuropene; în acestea rămâne regula continentală existentă. Nici asociațiile străine inactive nu primesc simulări inventate ale cupei. În etapa .31 se va consolida guvernanța continentală și accesul din sezonul precedent, deoarece în .30 turneele continentale se desfășoară încă după campionatul sezonului în curs, conform arhitecturii preexistente.

### Supercupa Națională

- Identificator distinct `national-super` (nu `super`, care rămâne Supercupa Europei). Ediția sezonului S+1 derivă din clasamentul final D1 al sezonului S și câștigătoarea Cupei Naționale S; în caz de dublă adversarul este vicecampioana D1. Dacă sursele reale lipsesc, nu se fabrică o ediție.
- Meci unic, ziua 1, teren neutru, 90 de minute și penalty-uri la egalitate. Campionatul seniori și U20 încep în ziua 6 în sezoanele care urmează adoptării regulii. Pasul ulterior al etapelor și durata de 365 de zile a sezonului se păstrează. Competiția este în categoria de înscriere/disciplina `national`, nu `international`.
- Când managerul participă, Supercupa este prima partidă disponibilă; se folosește centrul compact existent (2D, Simulare, Pregătire, Asistent). Comenzile de campionat sunt refuzate cât timp Supercupa este deschisă. După report, comanda `cup-next` înregistrează trofeul, închide cupa și readuce campionatul la etapa 1. Modurile Auto/Semiautomat/Manual rămân modalități de control ale aceluiași motor.
- Dacă managerul nu participă, partida AI–AI este simulată și arhivată automat la trecerea de sezon. Nu apare ca meci al managerului, dar este consultabilă în centrul competițional al asociației sale. Nu se inventează statistici individuale pentru clubul managerului care nu a participat.
- Istoricul păstrează `entrants`, `rounds`, `winner`, `players`, `played`, `squadIds`, precum și legătura cu sursele din sezonul precedent, derivată fără stocare redundantă. Nu se adaugă meciuri sau goluri la clasamentul ligii. Disponibilitatea jucătorilor, energia, lotul și jurnalul financiar existent sunt gestionate prin aceleași sisteme ale carierei.

## 2. Integrare tehnică

- `js/r23-career.js`: `domesticGovernanceFromSeason` este stabilit de `commandCurrent` la prima deschidere eligibilă a unei Cupe Naționale după actualizare. O salvare nu se modifică la simpla citire; cupele deja deschise rămân pe regulile lor. La adoptare, formatul devine `mf-r25.10.30`; salvările nemigrate își păstrează formatul anterior. `unifiedMatchVersion:1` rămâne regula motorului, fără selector nou. `domesticBerths`, `superParticipants`, `domesticTop`, `openDomesticSuper`, `closeDomesticSuper`, validarea participanților, ordinii istorice și unicitatea ediției sunt conectate la `world.current`/`world.history` existente.
- Pentru D1 inactiv din asociația proprie, clasificarea finală în sezoanele guvernate folosește aceeași simulare statistică simplificată `fastResults/fastTable`, dar cu seed determinist dedicat sezonului (`domestic-governance-top`). Clasamentul folosit la calificare este exact cel arhivat la rollover și folosit pentru promovări/retrogradări. În momentul disponibilității clasificării, centrul poate afișa scorurile aceleiași simulări; nu reconstruiește scoruri istorice care nu au fost păstrate. Această schimbare alterează distribuția RNG utilizată de simularea ligilor inactive în sezoanele noi, deci nu promite identitate a viitorului față de .29 după adoptare.
- `js/r24-calendar.js`: identitate `${season}:cup:national-super:1`, ziua 1 și offset de cinci zile al ligii, excludere din numărătoarea cupelor de după campionat. Fără suprapuneri în calendarul managerului. Înscriere și disciplină națională.
- `js/r24-club.js`, `js/r24-market.js`: validarea evenimentelor istorice, a datelor ferestrelor, a înscrierilor și mărimii loturilor la început de sezon. În timpul testării s-au corectat validările pentru datele deplasate și lotul inițial al Supercupei, distinct de lotul de la finalul aceluiași sezon. Testele inițiale eșuate sunt păstrate.
- `js/r24-core.js`: eveniment de adoptare, programarea Supercupei la `season.started`, rezultat final pentru meciul AI–AI sau fluxul normal de meci pentru manager.
- `js/r23-manager-ui.js`: Supercupa Națională reală în Competition Center; tablou, meciuri, calificări, câștigător, istoric, surse și reguli RO/EN. Cupa Națională prezintă ruta continentală; la D1 se arată eligibilitatea finală și proveniența prin campionat sau cupă. Se păstrează meniurile compacte și cele opt teme.
- `index.html`, `start.html`, `manifest.webmanifest`, `sw.js`: release .30 și inventarul actualizat de 72 digest-uri. Nu se modifică strategia PWA. `tests/basic-current-unified-match-policy.test.mjs`: așteptarea formatului devine condițională după adoptarea .30, nu se relaxează testele motorului.

## 3. Validare executată

| Verificare | Rezultat |
|---|---:|
| Regresie `npm test` | 272/272 |
| Verificări statice | 4/4 |
| Teste dedicate .30 | 5/5 (incluse în regresie) |
| Stări .29 identice înaintea adoptării | 170/170 |
| Restaurări standard/compact din .29 | 340/340 |
| Comenzi comparative .29 | 166/166 |
| Continuări exacte ale meciurilor vechi | 4/4 |
| Adoptări sigure + refuz citire .30 în .29 | 2/2 + 2/2 |
| Chromium: grupe / geometrii / teme | 28/28 · 19/19 · 8/8 |
| Service Worker VM, retestare finală | 11/11 |

### Cariere persistente suplimentare

Patru sezoane complete (două AND, două ROU) plus partidele de deschidere disponibile. 450 meciuri seniori în campionatele active, 450 U20; 46 meciuri în cupele arhivate până la deschiderea S3, inclusiv Supercupa Națională AI din S3. Rezultate obținute prin comenzi normale; lotul AND întărit artificial la OVR/atribute mari este o fixture de test a calificărilor și dublei, nu un eșantion de echilibru sportiv. ROU folosește lotul natural.

| Caz | Rezultat verificat |
|---|---|
| AND S1, D2 | Cupa Națională câștigată; Cupa Federațiilor, sursă `nationalCup`, fără rang D1 fictiv; Supercupa Europei disputată distinct. |
| AND S2 | Supercupa Națională disputată vs campioana D1 S1; campionatul începe ziua 6. Dublă D1–cupă în S2. |
| AND S3 | Tragere reală Supercupa Națională: campioana D1 și vicecampioana (dublă S2). Test dedicat o și finalizează. |
| ROU S2/S3 | Două ediții AI–AI înregistrate; șase locuri europene distincte în fiecare sezon guvernat. |
| BRA | Test dedicat: câștigarea cupei nu acordă automat loc continental extraeuropean. |

Testele dedicate verifică aceeași partidă Supercupă live/rapid (stare identică în afara reviziei), neutralitate, restaurare la meci live, refuzul începerii ligii înainte de încheierea Supercupei, respingerea unei ediții șterse, duplicate sau cu participanți inversați, cupă separată de Supercupa Europei, eligibilitatea și cotele. Interfața a produs exact salvările comenzii autoritare în RO și EN pentru kickoff și închiderea Supercupei; celelalte două sloturi rămân intacte. Verificarea Chromium a inclus 667×280, 732×292, 844×390 și 1366×768; capturi și raport în QA. Testele au folosit injecție locală de resurse și stocare sintetică, nu PWA instalată.

Service Worker: prima încercare nu a confirmat repararea online a cache-ului după pierderea markerului. Retestarea fără modificarea strategiei worker a trecut 11/11, inclusiv remedierea resursei și păstrarea versiunii anterioare. Cauza eșecului inițial nu este stabilită; logul este păstrat. Nu se echivalează testarea VM cu o instalare fizică.

### Reproducere

```sh
npm test
node --test tests/basic-current-domestic-governance.test.mjs
node scripts/check-r25-10-30-compat.mjs /path/to/MF-Football-World-R25.10.29-Repo-Complet.zip /tmp/mfw130-compat
node scripts/check-r25-10-30-career.cjs AND 42 strong 2 /tmp/mfw130-careers
node scripts/check-r25-10-30-career.cjs ROU 73 weak 2 /tmp/mfw130-careers
python3 scripts/check-r25-10-30-browser.py . /tmp/mfw130-browser/report.json /tmp/mfw130-careers
node scripts/check-r25-10-6-worker.mjs /path/to/extracted-r25.10.29 .
```

Fișierele QA conțin loguri, raportul compatibilității și al browserului, capturi și cele patru fixture-uri de carieră. Scripturile experimentelor istorice rămân atașate versiunilor pentru care au fost concepute.

## 4. Limitări, migrare și decizii

- Supercupa Națională există pentru asociația carierei, nu pentru toate țările externe. Cupa Națională rămâne un tablou de opt cluburi. Nu s-au extins cotele, nu s-a introdus o cupă U20 sau o supercupă suplimentară fictivă.
- Cupa și Supercupa au reguli simplificate MFW, inspirate de fotbalul real, fără a pretinde reproducerea regulamentelor reale ale fiecărei federații. Formatele continentale, Supercupa Europei și vechiul mondial de opt cluburi rămân active conform mecanismelor precedente. Calificările pentru turneele continentale sunt încă procesate în sezonul curent. Intercontinentala anuală și Mondialul Cluburilor la 32 rămân în proiect.
- Prima Supercupă Națională apare după primul sezon al cărui turneu național a fost deschis sub noua guvernanță; o cupă deja deschisă în .29 nu se rescrie și nu produce retroactiv o Supercupă. Nu există selector pentru motor sau pentru migrare. Exportă backup JSON înaintea actualizării. O versiune anterioară nu citește stările deja adoptate `mf-r25.10.30`; rollback-ul cere backup-ul compatibil anterior adoptării, nu suprascrierea salvării noi.
- Performanța pe Android fizic, instalare/actualizare PWA reală, offline HTTPS și quota reală nu au fost validate. Cifrele sunt teste software locale, nu garanții universale de realism sportiv. Nicio publicare ori merge efectuată.

## 5. NEXT

**R25.10.31 — Continental Competition Governance.** Surse de calificare din ediții finalizate (campionat și cupă), alocare regională coerentă, gestionarea locurilor suprapuse, calendarul continental, Supercupa Europei și celelalte supercupe justificate regional. Extinderea formatelor competiționale se va dimensiona prin teste și nu va introduce motoare suplimentare. R25.10.32: Cupa Intercontinentală și Campionatul Mondial al Cluburilor. Păstrează 3 sloturi, RO/EN, 8 teme, motor unic, calendar unic și istoricul existent.
