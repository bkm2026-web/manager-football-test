# MFW R25.10.32 — Global Club Competitions

**Candidat cumulativ nepublicat. PASS local / HOLD publicare.** Baza: arhiva exactă R25.10.31. Motorul unic R25.10.25 și codec-ul de salvare sunt neschimbate octet cu octet. RO/EN, cele opt teme, cele trei sloturi și Competition Center rămân în același flux managerial. Nicio publicare sau merge.

## 1. Regulament MFW

- `intercontinental`: Cupa Intercontinentală, anual, șase campioane ale competițiilor principale continentale din aceeași ediție. Preliminarii (4 echipe, 2 meciuri), 2 accesuri directe, semifinale (2 meciuri), finală. Total 5 meciuri; bye fără rezultat, minute sau bonusuri fictive.
- `club-world`: Campionatul Mondial al Cluburilor, 32 de participante, 8 grupe a câte 4 cluburi, trei etape, 48 de partide de grupă. Primele două din fiecare grupă se califică. Optimi A1–B2, B1–A2 etc., sferturi, semifinale, finală, 15 partide eliminatorii. Total 63; fără finală mică. Teren neutru; egaluri valide în grupe, departajare existentă prin penalty-uri după 90 de minute în eliminatorii. Clasament: puncte 3/1/0, golaveraj, goluri marcate, ID stabil. Fără criteriu direct sau fair-play suplimentar.
- `world`: vechiul mondial de 8 cluburi, păstrat ca ediție istorică după adoptarea .32, nu redenumit retroactiv.

| Regiune | Cotă Mondial |
|---|---:|
| Europa | 12 |
| America de Sud | 6 |
| America de Nord și Centrală | 4 |
| Africa | 4 |
| Asia | 4 |
| Oceania | 2 |
| Total | 32 |

Cotele sunt decizie MFW, nu reproducere integrală a FIFA: fără loc automat pentru gazdă, fără plafon per asociație, fără capi de serie și fără restricții de tragere pe țări. Calificările provin exclusiv din cele șase competiții continentale principale canonice. Pentru Mondial, patru ediții consecutive, campionii prioritizați prin numărul de titluri, apoi puncte sportive (3/1/0 după 90 min), victorii, golaveraj, goluri și ID stabil. Dacă sunt mai mulți campioni decât locuri, aceeași ordine departajează. Un club apare o singură dată. Nu se inventează campioni lipsă. Intercontinentala utilizează doar campionii ediției curente.

## 2. Integrare și calendar

`js/r24-calendar.js` definește un singur calendar, `worldEdition`, `cupRounds`, `cupFixtures`, `groupTables`, `cupIds` și ferestre comune de competiție. `js/r23-career.js` implementează `globalQualification`, `globalOrder`, `globalNext`, `sealGlobalBackground`, `enterGlobal`, `validateGlobalArchive` și adaptarea fluxului de cupă existent. Nu se adaugă motor de meci, economie sau ledger separat. Arhiva AI `world.globalRecords` păstrează doar competițiile fără clubul managerului; edițiile jucate de manager rămân în `world.current/history`. Aceleași surse sunt utilizate de UI și validator. Câștigătorii canonici continentali și europeni se închid înaintea mondialelor. Clubul eligibil prin performanța multianuală poate disputa Mondialul chiar dacă nu este calificat continental în anul ediției.

Calendarul rămâne după campionatul seniori/U20, Cupa Națională și turneele continentale. Ferestre: Cupa Națională 0–2, continental 3–9, Supercupa Europei 10, Intercontinentala 11–13, Mondial 14–20. Indicii sunt ferestre de cupă după liga activă, nu zile calendaristice. În anii cu Mondial, pasul adaptiv este 2–4 zile; altfel 4 zile în guvernanța continentală. Calendarul a fost verificat pentru toate cele 174 de divizii din catalog. În fixture CAN și AND S5, Mondialul se dispută în zilele de sezon 185, 189, 193, 197, 201, 205, 209. Partidele AI externe se calculează în lot după închiderea prerechizitelor; nu se pretinde sincronizare live în fiecare zi a universului. Nu există pauză dedicată pentru gazdă sau deplasări intercontinentale.

## 3. Migrare, compatibilitate și UI

Adoptare automată la rollover după primul sezon continental guvernat. Marker `globalGovernanceFromSeason`; format nou `mf-r25.10.32`. Într-o carieră nouă: S1 domestic, S2 continental, S3 Intercontinentală nouă, prima ediție Mondial S5 (ciclu S2–S5), următoarea S9. În carierele existente ciclul este ancorat în `continentalGovernanceFromSeason`, nu în anul calendaristic real. Se păstrează toate rezultatele și formatele istorice; nicio calificare retrospectivă inventată. Cititorul .31 refuză formatul nou; backup JSON înainte de actualizare, rollback cu arhiva .31 și backup pre-adoptare. Codec-ul este identic.

Competition Center: Naționale/Continentale/Mondiale/Calendar/Lume. Selector Mondiale include două competiții noi și turneul istoric. Grupe/Tablou: opt clasamente, marcarea celor 16 calificate după etapa 3; meciuri paginabile pe șapte tururi, calificări cu toate clasamentele multianuale regionale, regulament, istoricul existent. Ediție indisponibilă: mesaj explicit, fără rezultat fictiv. Raportul după un meci de grupă arată victorie/egal/înfrângere și continuare; eliminarea se confirmă după încheierea grupelor, nu după prima înfrângere. Interfața păstrează navigarea read-only și identitatea vizuală. `r24-core.js` adaugă facts de activare și completare a turneelor globale AI.

## 4. Dovezi de execuție

Două cariere complete, CAN seed 42 și AND seed 99, fiecare cinci sezoane. CAN are lot manager întărit artificial exclusiv QA pentru acoperirea căii de calificare. AND pornește natural. Sunt verificări funcționale, nu calibrare statistică a realismului. În S5 CAN a disputat trei meciuri de grupă (trei înfrângeri, continuare până la final), deși nu avea loc continental pentru ediția respectivă; AND a avut Mondial integral AI. Din cele două ediții: 126 meciuri Mondial, 30 Intercontinentală în șase ediții, 2.512 meciuri continentale și Supercupe Europene din edițiile guvernate S2–S5, 738 meciuri seniori în ligi active, 738 U20. Total meciuri de cupă arhivate până la S5: 2.770 (include continentale și mondiale). Reproducerea separată a sezonului S5 CAN (47 comenzi de la checkpoint) a produs salvarea S6 identică octet cu octet, 1.041.759 bytes standard / 457.219 compact. AND S6: 1.132.157 / 480.355 bytes. Nu se numără replay-ul separat ca sezon unic. Istoric complet peste 50 de sezoane încă nevalidat.

| Control | Rezultat |
|---|---:|
| Regresie funcțională | 281/281 |
| Control static | 4/4 |
| Teste noi dedicate (incluse în regresie) | 5/5 |
| Catalog, calendar | 174/174 divizii |
| Comenzi pereche cu .31 înainte de adoptare | 163 |
| Stări identice cu .31 | 167/167 |
| Restaurări standard/compact pre-adoptare | 334/334 |
| Continuări live identice cu .31 | 3/3 |
| Adoptări / refuz format nou de cititor vechi | 4/4 / 4/4 |
| Chromium (grupe de verificări) | 32/32 |
| Configurații geometrice | 18/18 |
| Teme | 8/8 |
| Service Worker VM | 11/11 |

Testele noi verifică cote, ciclu, rezultate canonice, grupe, traseul optimilor, replay live/rapid, detectarea arhivei lipsă, modificării tragerii, departajării ilegale în grupe, participantului fals. Prima probă Chromium s-a oprit în verificarea de după meci din cauza referinței greșite `MFWCareer` în scriptul de test; corectată la `MFR23Career`, reluarea integrală a trecut. Nu a fost defect de runtime. Logul inițial este păstrat. Identitate SHA-256 față de arhiva exactă .31:

- `js/r23-match.js`: `710d51530d44ed2a3cf37c0fd4ad784e4f21876413b92c809695ca939d74a6a9`
- `js/r24-save-codec.js`: `e3b6673139671425935dd9dc62c6232312bf5ed12aafee03695c611b74de07e2`

## 5. Reproducere

Din rădăcina repository-ului, Node.js și Python/Playwright + Chromium local pentru probe UI:

```sh
npm test
npm run test:global-governance
node scripts/check-r25-10-30-career.cjs CAN 42 strong 5 /tmp/mfw132-careers
node scripts/check-r25-10-30-career.cjs AND 99 weak 5 /tmp/mfw132-careers
npm run test:global-cycle
node scripts/check-r25-10-32-compat.mjs /path/to/MF-Football-World-R25.10.31-Repo-Complet.zip /tmp/mfw132-compat
npm run test:global-browser
node scripts/check-r25-10-6-worker.mjs /path/to/exact-r25-10-31 .
```

Dovezi: `docs/r25-10-32-qa/summary.json`, loguri, fixtures QA, raport Chromium și capturi. Codex trebuie să primească repository-ul complet, nu numai staging-ul. Păstrează HANDOVER.md cu istoricul integral; HANDOVER.docx este documentul scurt al acestei ediții.

## 6. Limitări și NEXT

- Cote și ferestre simplificate MFW; turnee continentale eliminatorii, fără fază de ligă, capi de serie sau calendar internațional sincronizat etapă cu etapă. Cupele naționale externe nu sunt încă persistate integral; nu inventăm calificări sau câștigători istorici.
- Arhive globale validate structural și prin surse canonice; nu se revendică replay complet al fiecărei partide istorice AI din jurnalul minim arhivat.
- Android fizic, PWA instalată, latența simulării AI și stocarea multianuală (50+ sezoane, trei sloturi) rămân nevalidate. Chromium este injecție locală cu stocare sintetică, Service Worker VM simulează CacheStorage/fetch, nu lansare live.
- NEXT .33: Competition Calendar & Long-Career Scalability. Sincronizare calendaristică, capi de serie și măsurarea duratei/creșterii arhivei, fără motor paralel. Export backup înainte de actualizare. Fără publicare sau merge fără aprobare explicită.
