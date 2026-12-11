# Manager Football World — R25.10.14

**Integration & Balancing** · 11 decembrie 2026  
Bază: repository-ul complet R25.10.13 furnizat de proprietar. Candidat cumulativ nepublicat. **Etapa 6/6 din Advanced Gameplay Evolution**; cele 10 milestone-uri Advanced originale își păstrează domeniul. Implementarea celor șase etape este încheiată în scopul local descris în rapoarte; acceptarea pe dispozitive și aprobarea de distribuție rămân distincte.

## 1. Modificări și criterii de integrare

- Mecanica investițiilor AI în academiile domestice este recalibrată, cu rezervă de lichiditate și acces la capital pentru cluburile mature. Nu se introduc venituri artificiale, datorii șterse, limite noi de lot sau un registru financiar paralel.
- Migrare datată a economiei AI, fără rescrierea tranzacțiilor, rezultatelor, proprietății jucătorilor sau contractelor. Citire standard și compactă a salvărilor istorice.
- Integrare cumulativă testată pe motorul spațial 2D, pregătirea seniorilor, competiția U20, negocierile, scouting-ul, specialiștii, economia AI și arhivarea clasamentelor externe. Nu se schimbă algoritmul de meci în această etapă.
- Interfața Competiții > Calendar și competiții > MFW Explorează fotbalul explică noua regulă de investiții pentru conturile domestice. Economia externă rămâne etichetată ca estimare fără sold persistent. Actualizarea PWA folosește un inventar comun de 72 active cu SHA-256.

## 2. Regula economică finală

În .13, toți cei 18 AI domestici din Andorra au ajuns la nivelul 5 în zece sezoane; în România, 49/62 au ajuns acolo în patru sezoane. Nu este în sine o eroare contabilă, dar uniformizează investițiile. Un prim experiment cu condiția exclusivă de excedent a blocat toate academiile AND la nivelul 4, chiar și când unele cluburi acumulaseră capital substanțial. Regula finală păstrează o cale pentru investițiile din capital.

La scadența anuală existentă (30 de zile, în intervalul zilelor 61–90 ale sezonului), se definesc:

- `C` = costul trecerii la nivelul următor (3.000/6.000/12.000/24.000 EUR);
- `E` = salariul datorat plus cheltuielile operaționale, inclusiv întreținerea academiei la nivelul următor;
- `S` = încasările scadenței minus `E`; `B` = soldul după încasări și decontarea operațiunilor și salariilor.

Înainte de activare se reproduce exact vechea regulă: fără restanțe, `S >= 0`, `B >= C + 3*E`, nivel sub 5. După activare se cer aceleași condiții de eligibilitate, dar `B >= C + 6*E` și cel puțin una dintre condițiile `C <= 48*S` sau `B >= 2*C + 12*E`. A doua cale lasă după plată o rezervă de 12 perioade plus încă un cost de investiție. `48*S` este un prag de capacitate financiară bazat pe excedentul scadenței, nu o prognoză de randament ori un venit promis de academie. Costurile și întreținerea rămân neschimbate; efectul U20 al nivelului și ritmul de cel mult o investiție anuală sunt păstrate.

Decizia este provizorie, calibrată pe două cariere pereche, nu un optim universal. Nu schimbă economia managerului, cotațiile de transfer, salariile sau bonusurile staff în mod direct. Poate modifica dezvoltarea juniorilor AI și rezultatele/transferurile viitoare în mod legitim, prin starea sportivă și economică rezultată.

## 3. Arhitectură și compatibilitate

| Fișier | Responsabilitate |
|---|---|
| `js/r24-market.js` | Politică AI datată, validare marker, aplicare în decontarea și reproducerea conturilor, indicator read-only în profilul clubului. |
| `js/r23-career.js` | `prepareAdvanced`, limită sigură, format `mf-r25.10.14`, păstrarea citirii exacte pentru formatele vechi. |
| `js/r24-local-session.js` | Fapt `world.balance.enabled` la migrarea automată după o comandă; o singură confirmare a stării și protecție la revizie depășită. |
| `js/r23-manager-ui.js` | Informare RO/EN în profilul clubului AI; nicio scriere la navigare, filtrare sau schimbarea temei. |
| `index.html`, `start.html`, `manifest.webmanifest`, `sw.js` | Identificator comun de release și inventar de active regenerat. |
| `scripts/check-r25-10-14-*.{mjs,py}`, `tests/basic-current-integration-evolution.test.mjs` | Audit cumulativ, compatibilitate, cariere mature, control al asimetriei sportive, UI și regresie dedicată. |

Markerul nou este `worldEvolution.balanceFromDay`, o zi sportivă între activarea World Evolution și ziua curentă. `worldEvolution.version` rămâne 1. Politica nouă se folosește strict pentru scadențe ulterioare markerului. Datele anterioare (inclusiv rândurile cu patru valori .13) sunt revalidate cu regulile anterioare; forma rândurilor și codec-ul nu se schimbă. Citirea unei salvări vechi nu o rescrie. La o limită sigură de campionat (`phase === 'ready'` și fără cupă deschisă), pregătirea poate adăuga markerul și modulele lipsă; când toate modulele anterioare sunt prezente, se schimbă numai markerul și revizia. Meciurile începute continuă cu regulile și datele vechi până la terminare; cupa deschisă amână noua migrare. Reader-ele arhivate .11–.13 refuză explicit formatul .14.

**Exportă backup JSON înainte de continuare.** Nu retrograda o salvare migrată prin schimbarea manuală a markerului sau a anvelopei; folosește backup-ul vechi. Versiunea aplicației și formatul salvării sunt concepte diferite.

## 4. Audit pereche — economie și carieră

Simulări cu aceeași politică de manager și aceleași seed-uri pe baza exactă .13 și candidatul .14. Comenzi reale, fără injectare de capital sau scor. Politica testului: sponsor local, promovare junior, plan de antrenament, investiție antrenor, specialist când bugetul permite, cumpărări negociate în primele două sezoane. Rezultatele pot diverge după modificarea stării AI. Logurile finale sunt `and-candidate.jsonl` și `rou-candidate.jsonl`; logurile de bază sunt `*-baseline.jsonl`. Logurile `*-surplus-only.jsonl` documentează experimentul intermediar respins, fără cale alternativă de capital.

| Indicator | AND .13 (10 sezoane) | AND .14 | ROU .13 (4 sezoane) | ROU .14 |
|---|---:|---:|---:|---:|
| Seed | 42 | 42 | 73 | 73 |
| Academii la nivel 5 | 18/18 | 5/18 | 49/62 | 24/62 |
| Distribuție finală | 18×L5 | 13×L4, 5×L5 | 13×L4, 49×L5 | 10×L3, 28×L4, 24×L5 |
| Investiții cumulate | 72 | 59 | 235 | 200 |
| Sold AI median final (EUR) | 53.075 | 66.389 | 40.300 | 46.812 |
| Sold AI minim observat la final de sezon (EUR) | 10.360 | 12.858 | 7.920 | 10.063 |
| Restanțe AI la sfârșitul sezoanelor observate | 0 | 0 | 0 | 0 |
| Sold manager înainte de ultimul rollover (EUR) | 59.030 | 53.353 | 20.032 | 21.580 |
| Salvare compactă după ultimul rollover (B) | 629.675 | 628.807 | 462.179 | 460.823 |

Pe candidatul final: 14 sezoane noi, 682 comenzi confirmate, 256 meciuri de campionat ale managerului, 16 meciuri de cupă parcurse, 1.344 meciuri U20, 256 absolvenți AI verificați la promovare, 4 cumpărări negociate, 14 contracte de specialist, 2 promovări ale juniorilor managerului și 14 comparații live/full identice în toate câmpurile, exceptând revizia. S-au verificat la fiecare sezon soldul contabil, unicitatea jucătorilor, contractele AI, investițiile pe nivel, arhivele externe, statisticile U20 și round-trip-urile standard/compact. Managerul a rămas în eșalonul de pornire în cele două rulări; nu este o probă a strategiei optime de promovare. Restanțele raportate sunt la punctele de măsură, nu o garanție pentru orice scadență/scenariu.

### Audit sportiv și limită identificată

- `spatial-audit.jsonl`: 1.024 simulări controlate (128 seed-uri × 8 scenarii). Echipa puternică a câștigat 120/128 meciuri; echipa slabă 0/128; oboseala a redus rezultatele. Aceste distribuții sunt descriptive, nu praguri universale de acceptare.
- `training-audit.jsonl`: 512 meciuri (128 × 4 pregătiri), 32 comparații live/full identice; rată pase reușite 79,2% pentru pregătire bună vs 72,7% pentru supraîncărcare, accidentări 25 vs 58 în eșantion.
- `side-balance.jsonl`: 384 simulări suplimentare, 128 seed-uri comune pentru fiecare control. Echipe identice: manager acasă 29 victorii acasă, 43 egaluri, 56 în deplasare; manager în deplasare 46/45/37; ambele AI 36/53/39. Substituțiile (acasă/deplasare) 27/176, 188/22, respectiv 183/182. Efectul este compatibil cu avantajul intervențiilor AI față de un manager pasiv; nu dovedește o cauză unică ori absența unei asimetrii de teren. Nu s-a schimbat motorul sportiv sau politica AI de meci; rămâne de comparat cu intervenții umane active, alte seed-uri și echipe. Recalibrarea motorului ar necesita propriul contract istoric și test de acceptare.

## 5. Compatibilitate, cariere mature, stocare

`compat.json`: trei arhive disponibile efectiv (.11, .12, .13), două țări, câte zece stări per combinație (deschidere, live/report campionat, ready, mijloc de sezon, final campionat, cupă ready/live/report, începutul sezonului 2). 60 stări din cititoarele exacte plus două fixture-uri istorice din repo = 62 stări și **124/124 restaurări** (standard și compact). 24 migrări sigure, 36 amânări, 12 continuări live campionat/cupă identice octet cu octet. Cele 24 de migrări confirmă refuzul de către cititorul vechi, conservarea câmpurilor anterioare și idempotența; primele patru etape după migrarea deschiderii S2 păstrează rezultatele senior, RNG-ul și registrul managerului față de continuarea veche.

`mature.jsonl`: două cariere istorice reale, cu 20 și 50 sezoane deja arhivate, migrate și continuate încă un sezon complet (80 comenzi, 32 meciuri de campionat ale managerului, două cupe, 144 meciuri U20). Istoricul vechi sportiv, economic și competițional rămâne exact la prefix; validare și round-trip compact la final. Nu reprezintă 50 de sezoane disputate integral cu noile module.

| Carieră | Standard inițial (B) | Standard după migrare (B) | Standard după sezon (B) | Compact după sezon (B) |
|---|---:|---:|---:|---:|
| Istoric 20 → 21 sezoane | 1.964.590 | 2.107.329 | 2.205.677 | 1.156.087 |
| Istoric 50 → 51 sezoane | 4.673.040 | 4.815.759 | 4.915.360 | 2.665.171 |
| AND nouă, 10 sezoane | 257.270 | — | 1.311.593 | 628.807 |
| ROU nouă, 4 sezoane | 823.978 | — | 1.344.866 | 460.823 |

Dimensiuni UTF-8/ASCII, nu cote reale ale browserului. Memoria Node la ultimul punct de măsură, după GC, a fost 20.969.248 B AND și 18.713.640 B ROU; măsurătorile nu sunt memorie de dispozitiv și nu includ orice vârf. Salvarea compactă de 2,67 MB la 51 de sezoane impune verificarea cotei reale cu 3 sloturi; exportul JSON rămâne obligatoriu înainte de upgrade. Nu se pretinde stocare nelimitată.

## 6. Validare cumulativă a interfeței și distribuției

| Probă | Rezultat | Dovezi în `docs/r25-10-14-qa/` |
|---|---|---|
| Regresie funcțională / statică | 212/212 · 4/4 | `regression.log` |
| Teste .14 dedicate | 4/4, incluse în regresie | `integration-tests.log` |
| UI Chromium — etapele .9–.13 | 43 grupe de verificări, 112 geometrii | `ui-cumulative/` |
| UI Chromium — migrare și economie .14 | 6 grupe, 16 geometrii | `browser/` |
| Worker VM | 11/11 | `worker.log` |

UI total: 49 grupe, 128 geometrii, RO/EN, desktop și landscape tactil emulat, opt teme, fără erori JS în probe. Testele au deschis interfața reală și au exercitat modulele (live 2D, modificare tactică, antrenament, conversații, academie U20, piață, staff, explorare și migrare). Configurația browser injectează resurse locale și folosește stocare sintetică, nu navigare HTTP sau PWA instalată. Testul nou folosește meniul Calendar și competiții și selectoarele MFW, nu selectoare HTML ascunse. Worker-ul simulat a verificat actualizarea coerentă .13 → .14: 7 resurse, 550.053 B vs inventarul integral 4.883.943 B, 72 active. Nu reprezintă trafic măsurat pe dispozitiv.

## 7. Reproducere

Din rădăcina repository-ului final, cu Node.js, Python, Playwright și Chromium local (`MF_CHROMIUM` dacă executabilul diferă):

```sh
npm run pwa:generate
npm test
npm run test:integration-evolution
npm run test:integration-career -- AND 10 42
npm run test:integration-career -- ROU 4 73
npm run test:integration-career -- AND 10 42 /cale/R25.10.13-extras
npm run test:integration-career -- ROU 4 73 /cale/R25.10.13-extras
npm run test:integration-compat -- /cale/catre/arhivele-11-12-13
npm run test:integration-mature
npm run test:spatial-audit
npm run test:training-audit
node scripts/check-r25-10-14-side-balance.mjs 128
npm run test:spatial-browser
npm run test:training-browser
npm run test:youth-browser
npm run test:market-browser
npm run test:world-browser
npm run test:integration-browser
npm run test:rc-worker -- /cale/R25.10.13-extras .
```

Arhivele .11–.13 trebuie să aibă numele furnizate în conversație; fixture-urile mature sunt deja în repo. Scripturile istorice de compatibilitate cu țintă fixă rămân dovezi pentru release-ul lor, nu pentru noul format .14; folosește `test:integration-compat` pentru această versiune. `regression-preliminary.log` aparține variantei intermediare cu 208 teste; rezultatul final este `regression.log`.

## 8. Roadmap, limite și decizia de release

| Etapă | Versiune | Status local |
|---|---|---|
| 1/6 | R25.10.9 – Match Engine & Tactics | Implementat, retestat |
| 2/6 | R25.10.10 – Player Development, Training & Dynamics | Implementat, retestat |
| 3/6 | R25.10.11 – Academy & Youth Football | Implementat, retestat |
| 4/6 | R25.10.12 – Transfer Market & Scouting | Implementat, retestat |
| 5/6 | R25.10.13 – World, Economy & Staff | Implementat, retestat |
| 6/6 | R25.10.14 – Integration & Balancing | Implementat, candidat final local |

Nu se pretinde lume globală complet persistentă: numai conturile domestice au solduri și contracte reale; doar eșalonul activ are U20 11 contra 11; AI are investiții autonome doar în academie și nu are specialiști persistenti echivalenți managerului. Negocierile sunt concesii deterministe, nu licitații AI autonome; scouting-ul are incertitudine în descoperire, nu integral profilurilor. Aceste limite sunt cumulative, nu regresii noi. Nu se pretinde echilibru universal sau avantaj de teren calibrat. Au fost testate direct cele trei arhive furnizate, plus două fixture-uri istorice, nu toate versiunile intermediare. Android fizic, instalare/actualizare PWA reală, baterie, FPS, memorie și cotă reală multi-slot, cariere de zeci de sezoane cu U20 activ permanent, piață/strategii agresive și test uman competitiv rămân de validat.

**Următorul pas propus: acceptare pe dispozitive reale și staging, apoi decizia proprietarului de publicare.** Nu se inventează o etapă 7/6. Nicio publicare, merge, APK sau integrare Drive nouă fără aprobare. Păstrează arhiva integrală, raportul MD și HANDOVER.docx separat și în repo, împreună cu HANDOVER.md istoric.
