# Manager Football World — R25.10.13

**World, Economy & Staff Evolution** · 11 decembrie 2026  
Bază: repository-ul complet R25.10.12 furnizat de proprietar. Candidat cumulativ nepublicat, etapa **5/6** din Advanced Gameplay Evolution. Cele zece milestone-uri Advanced originale își păstrează domeniul; acest raport nu reprezintă certificare de distribuție.

## 1. Rezumat și criterii de implementare

- Lume: clasamente externe intermediare, deterministe, sincronizate proporțional cu etapele disputate în carieră. Aceeași simulare rapidă și același flux RNG local ca la închiderea campionatului; clasamentul final intră în arhiva existentă. Nicio nouă sursă de rezultate inventate la migrare.
- Economie: investiții reale AI în academiile domestice, decontate din soldul existent, cu întreținere periodică și efect asupra dezvoltării juniorilor. Veniturile de sponsor AI variază modest după clasarea din sezonul precedent. Bugetul de transfer reflectă capitalul și cheltuielile, fără registru paralel.
- Staff: trei specialiști de pregătire disponibili pe sezon pentru manager, cu profil, taxă, salariu și durată contractuală. Se folosesc proiectele de staff, pregătirea și registrul financiar existente.
- Interfață: clasamente externe intermediare și economie etichetată după sursă în Explorează fotbalul; semnare specialist în Campus > Staff, RO/EN. Salvări cu marker explicit și actualizare PWA coerentă.

## 2. Mecanici și reguli economice

### Lume și identitate

`C.leagueView(s, code, year, tier)` folosește `foreignProgress` pentru campionatele externe eligibile, începând cu zero etape și până la final, cu `playedRounds`, `totalRounds` și rânduri de clasament. Numărul de etape este `floor(totalExtern * roundIntern / totalIntern)`. `foreignRanked` și `fastTable` reproduc prefixul aceleiași simulări finale. La final se păstrează arhivarea și piramida existente. Citirea este fără modificări ale stării ori RNG-ului sportiv. La activare în timpul sezonului se amână clasamentele intermediare până în sezonul următor, fără reconstruirea retrospectivă a etapelor. Loturile externe rămân proiecții deterministe, nu loturi persistente cu proprietate comercială globală.

### Cluburi AI domestice

`marketBasic.aiFunds`, `aiAccounts` și istoricul ligilor sunt sursele de adevăr. Rândul de decontare periodică are patru valori pentru datele strict ulterioare activării: `[salariuDatorat, salariuPlătit, operaționalPlătit, investițieAcademie]`. Rândurile anterioare cu două/trei valori rămân nemodificate. Nivelurile academiilor încep la 1 și sunt validate prin reproducerea cronologică a decontărilor.

- Evaluare anuală la unica scadență de 30 zile situată în zilele 61–90 ale sezonului. Nivel maxim 5; cel mult o creștere pe sezon. Costuri comune: 3.000, 6.000, 12.000, 24.000 EUR pentru trecerea la nivelurile 2–5. Întreținere +20 EUR/30 zile pentru fiecare nivel peste 1, aplicată scadențelor ulterioare investiției.
- Plata veniturilor, operațiunilor și salariilor precedă investiția. Se cer zero restanțe, venit periodic care acoperă noua structură de costuri și o rezervă de trei perioade de cheltuieli după investiție.
- În sezoanele ulterioare activării, sponsorul AI se ajustează liniar după poziția din clasamentul domestic final anterior, între −20 și +20 EUR/scadență. Promovarea/retrogradarea se bazează pe apartenența reală din arhivă.
- Nivelul academiei intră în ritmul de progres U20 activ și în dezvoltarea anuală simplificată a juniorilor AI inactivi. Registrul jucătorilor, contractele și potențialul anterior rămân comune.
- `C.clubView` expune `domesticAccount` pentru cluburile AI interne, `userLedger` pentru manager și `projectedBaseline` pentru exterior. Prognoza următoarei scadențe folosește eșalonul curent; nu anticipează o promovare încă neînregistrată.

### Specialiști de pregătire

| Profil | Taxă EUR | Salariu EUR/30 zile | Bonus suplimentar la rata de antrenament |
|---|---:|---:|---|
| Echilibrat | 600 | 20 | +10% pentru toate vârstele |
| Tineri | 900 | 35 | +20% pentru vârste ≤23 |
| Seniori | 900 | 35 | +20% pentru vârste ≥24 |

Identificator determinist `coach:<sezon>:<index>`, nume generat, semnare numai la limită sigură și cu nivel de antrenor finalizat ≥1. Un contract per sezon, expirare la ultima zi a sezonului. Taxa este o singură intrare `clubInvestment`; salariul intră în întreținerea de la scadențele strict ulterioare semnării, fără plăți retroactive. Nu se poate elimina ultimul nivel de antrenor în timpul contractului. Bonusul se adaugă la rata facilităților și priorității existente, nu reprezintă o creștere directă a OVR. Nu există transferuri de staff între cluburi sau negociere salarială.

## 3. Arhitectură și compatibilitate

| Componentă | Modificare |
|---|---|
| `js/r23-career.js` | Migrare, format, `foreignProgress`, utilizarea nivelurilor AI în progres U20. |
| `js/r24-market.js` | `worldEvolution`, conturi domestice, costuri, reguli de investiție, validare prin replay. |
| `js/r24-club.js` | Candidați și contracte de specialist, validarea termenilor, bonus de pregătire și întreținere. |
| `js/r24-finance.js`, `js/r24-squad.js` | Taxa prin registrul comun; rata specialistului în antrenament. |
| `js/r24-core.js` | Comanda `staff-contract`, fapte `world.evolution.enabled` și `club.ai.academy.invested`. |
| `js/r23-manager-ui.js` | Campus/Staff, clasamente și conturi/estimări, RO/EN. |
| `index.html`, `start.html`, `manifest.webmanifest`, `sw.js` | Identificator comun de release și inventar SHA-256 pentru 72 active. |

Marker: `worldEvolution.version = 1`, format `mf-r25.10.13`. Migrare numai înainte de o etapă de campionat și fără cupă deschisă, după existența prerechizitelor Advanced. `openingDay`, `foreignFromSeason` și nivelurile academiilor sunt validate. Meciurile începute continuă pe regulile versiunii vechi. Citirea veche este identică; nu rescrie automat. Cititorul .12 refuză explicit formatul .13. **Exportă backup JSON înainte de migrare.** Se păstrează codec-ul comun și motorul MFW 2D; nu se introduce un format compact separat. Testele istorice sintetice izolează explicit markerul nou când verifică vechile reguli. Regresia inițială a depistat o problemă de idempotență a migrării înainte de prerechizite, corectată înaintea rulării finale.

## 4. Validare reproductibilă

| Probă | Rezultat | Dovezi |
|---|---|---|
| Regresie funcțională | 208/208, fără eșecuri | `r25-10-13-qa/regression.log` |
| Statică | 4/4; 72 active | același log |
| Probe dedicate .13 | 4/4 incluse în regresie | `world.log` |
| Simulare AND | 2 sezoane; 36 investiții AI; limită anuală și costuri reconciliate | `world.log` |
| Restaurare din cititorul exact .12 | 12 stări AND/ROU, 24 restaurări standard/compact; 6 migrări, 6 amânate; cititorul vechi refuză formatul nou | `compat.json` |
| Staff UI Chromium | 6/6 grupe de verificări, 16/16 geometrii (8 teme × 2 configurații); fără erori JS; semnare și anulare reale în UI | `browser.json`, `staff-en.png`, `staff-ro.png` |
| Worker VM | 11/11; actualizare 10 resurse / 622.434 B față de 4.882.432 B inventar integral | `worker.log` |

Dimensiuni locale (lungimi de șir JS; format compact ASCII): la deschiderea AND, standard 256.546 → 256.893, compact 62.726 → 62.914 (+188 B); ROU standard 822.214 → 823.202, compact 198.846 → 199.318 (+472 B). Mediană locală citire + migrare, 5 mostre: 19,40 ms AND și 24,22 ms ROU. Aceste măsurători nu reprezintă performanța pe telefon și nu estimează creșterea salvărilor pe cariere lungi.

Comenzi (din rădăcina repository-ului):

```sh
npm run pwa:generate
npm test
npm run test:world-evolution
npm run test:world-compat -- /cale/R25.10.12-extras
npm run test:world-browser
npm run test:rc-worker -- /cale/R25.10.12-extras .
```

Pentru browser sunt necesare Python, Playwright și Chromium local (`MF_CHROMIUM` dacă executabilul diferă). Testul injectează resursele aplicației și folosește stocare sintetică. Worker-ul rulează cu CacheStorage/Fetch simulate. Testele clasamentului extern sunt de domeniu; nu a fost verificat separat noul ecran Explorează în Chromium în această rundă.

## 5. Limite și decizii de proiectare

- Lumea externă nu are conturi, contracte, staff, academii sau jurnal persistent al meciurilor. Clasamentele intermediare sunt proiecții deterministe sincronizate, nu simulare globală live. Nu se pretinde economie globală completă.
- Investițiile automate AI se limitează la academii domestice și au efect imediat după decontare, nu proiecte AI temporizate. Sponsorul AI are variație modestă după clasarea anterioară, nu suporteri și negociere individuală. Rezerva de trei perioade și ritmul anual sunt decizii de echilibrare provizorii: în simularea AND au fost 36 investiții în două sezoane. Nu este demonstrație de echilibru universal.
- Un singur specialist suplimentar al managerului, până la final de sezon. Nu există concedieri, reînnoiri, piață de staff sau specialiști AI. Scopul bonusului este antrenamentul senior existent, nu efect automat direct asupra rezultatelor.
- Probele de compatibilitate sunt stări generate cu sursa exactă .12; arhivele mai vechi nu au fost retestate direct aici. Nu sunt validate Android fizic, instalare PWA reală, FPS, baterie, memorie, cotă de stocare sau cariere de zeci de sezoane pe această versiune. ROU a fost verificată pentru restaurare/migrare, nu prin audit economic multianual complet .13.

## 6. Continuare

**R25.10.14 — Integration & Balancing**, etapa 6/6: verificare cumulativă a tacticii, pregătirii, U20, pieței și noii economii, inclusiv echilibrul AI, salarii, capital, retenția identității jucătorilor, cronologie, regresie pe arhive istorice și costul carierelor lungi. Păstrează limita dintre conturi reale și proiecții; nu transforma o proiecție într-o stare persistentă fără migrare și validare dedicate.

Regulă permanentă: ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo; păstrează HANDOVER.md cu istoricul tehnic. Nicio publicare sau merge fără aprobarea proprietarului.
