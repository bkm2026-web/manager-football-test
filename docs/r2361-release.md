# R23.6.1 - Cluburi internationale cu identitate si continuitate

9 decembrie 2026 | build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.6.1` | candidat nepublicat. Baza: arhiva completa R23.6, SHA-256 `c53dcc2b7e2c2ff148becc3a5e4344d4e5c834384c5593c155fd33d1b31eb747`. Nu este un checkout Git verificat.

**Start small. Dream big. Conquer the football world.** Simplificam administratia, nu fotbalul. Aproximativ zece jucatori folosesc versiunea live; nu se sterg datele sau carierele lor si nu se publica fara acord.

## Livrat

- Loturi internationale deterministe, adresabile prin seed-ul carierei, ID-ul clubului si sezon; 18 jucatori. Numele, ID-ul si postul raman aceleasi cat timp jucatorul este activ. Varsta si atributele evolueaza anual, la 37 de ani jucatorul este inlocuit; o reinnoire sportiva suplimentara cel mult la fiecare al treilea sezon. Identificatorii noi contin sezonul si pozitia din lot. Generarea nu consuma RNG-ul campionatului sau al meciului. Nu simulam salarii, comisioane, contabilitate sau tranzactii globale de transfer.
- Cluburile din asociatia managerului folosesc clasamentul real al carierei si copia lotului domestic (statistici/energie resetate pentru cupa). Cluburile din alte asociatii folosesc un clasament domestic simplificat, determinist pe asociatie si sezon, cu valoarea lotului proiectat. Calendarul intern si formulele motorului de meci nu s-au schimbat.
- Calificari: prag provizoriu de 12 cluburi in prima divizie din catalog. 58 asociatii au cate doua pozitii eligibile pentru fiecare cupa, 21 au cate una. In Europa: 1-2 Elite, 3-4 Federatii, 5-6 Orizont; in ligile mici 1/2/3. In celelalte regiuni: 1-2 sau 1 pentru cupa regionala. Aceeasi politica pentru utilizator si AI. Cupa are in continuare 8/4/2 cluburi, deci AI sunt selectati din pozitiile eligibile, nu participa toate cluburile eligibile la nivel global. Se include un rival domestic co-calificat cand exista, altfel se poate selecta o pereche din aceeasi asociatie; maximum doua cluburi pe asociatie si niciun ID duplicat. Se pastreaza traseul sportiv trofeu continental -> mondial, sase regiuni, calificari externe verificabile si Supercupa Europei.
- Ecranul dinaintea meciului international afiseaza lotul adversarului, locul din liga, valoarea estimata, ultima intalnire internationala reala, participari si trofee din cupele urmarite in cariera, si jucatorii ramasi fata de ultima participare dintr-un sezon anterior. Nu se inventeaza istoric, statistici de liga pentru jucatori externi sau rivalitati. RO/EN pentru noile texte.
- Rezultatele si ID-urile loturilor din cupele noi sunt arhivate. Loturile straine se pot reconstrui determinist si dupa sezoane fara participare; nu avem un univers complet de ligi straine simulate etapa cu etapa sau istoric complet al tuturor echipelor. Progresia loturilor straine este simplificata dupa varsta; nu se bazeaza pe minute de liga inexistente. Meciurile si titlurile inregistrate sunt cele efectiv simulate.

## Compatibilitate

- Cheile celor trei sloturi si codec-ul R22, motorul clasic, Drive/OAuth, catalogul, motorul de meci R23 si economia au ramas identice. Nicio migrare/rescriere la citire. Formatele R23.1-R23.5.1 raman citibile.
- Turneele vechi incepute se termina exact cu loturile, RNG si regulile originale. Istoricul vechi ramane intact. Un turneu nou foloseste `poolVersion:1`; plicul de salvare devine `mf-r23.6.1`. R23.6 nu citeste noul format. Exporta fiecare cariera inainte de upgrade; pastreaza backup-ul vechi pentru rollback. Nu rescrie copia noua cu backup-ul vechi fara acord. Istoricul vechi nu contine loturile adversarilor; nu reconstruim retrospectiv acele nume. Modelul de identitate permanenta incepe cu primul turneu nou.
- Pentru R23: salvare locala si export manual, fara Drive inca. R22 continua separat. Inaintea unui downgrade, exporta toate sloturile; carierele in noul format nu devin automat compatibile cu motorul vechi.

## Dovezi din aceasta etapa

| Verificare | Rezultat | Fisier |
|---|---:|---|
| Static, sintaxa, inventar PWA, codec si fisiere protejate | 347/347 | `r2361-qa/static.log` |
| Node 22.16.0 R23, inclusiv 9 teste noi | 91/91 | `r2361-qa/all-r23-tests.log` |
| R22 tinta (moneda, launch, cloud, onboarding, codec, localizare) | 25/25 | `r2361-qa/r22-targeted.log` |
| Offline VM | 8/8 | `r2361-qa/offline-vm.log` |
| Upgrade/rollback VM R23.6 -> R23.6.1, bytes reale; 50/50 asset-uri | 8/8 | `r2361-qa/upgrade-vm.json` |
| Chromium izolat cu clickuri, stocare simulata, RO/EN | 33/33 (17 cupe + 16 sloturi) | `r2361-qa/browser-world.json`, `browser-slots.json` |
| HTTP loopback cu CSP real | BLOCAT | `r2361-qa/http-smoke.json` |

Cele 9 teste noi acopera toate cele 79 asociatii, calificari pentru locurile 2/4/6, 6 regiuni, lotul domestic real, persistenta la distante de mai multe sezoane, intrari/iesiri de jucatori, memorie reala, traseul mondial/Supercupa, cupa veche de la minutul 15 si respingerea starilor invalide. Doua asteptari istorice ale testului R23.5.1 (asociatii unice si format de export) au fost adaptate explicit la politica noua. Snapshotul exact R23.6 este in `tests/fixtures/r236-career.cjs` (doar cai require adaptate). Comparatia pe turneu legacy confirma aceeasi stare la fiecare actiune si la trecerea la sezonul urmator. In timpul implementarii a fost corectata verificarea nivelului estimat: acesta se calculeaza cu energie 100, nu cu energia consumata pe teren. Toate testele finale trec.

### Parcursuri sportive naturale (strategie automata, nu utilizatori)

CAN/GIB/AND seed 2026, 8 sezoane fiecare; 24 sezoane, 2.086 meciuri de liga (422 ale managerului), 47 recrutari; 1.900 stari domestice identice cu R23.6. 12 turnee, 72 meciuri in cupe (17 ale managerului), 19 meciuri externe de calificare. 11 dintre cele 12 turnee au reprezentare multipla a unei asociatii. 119 verificari restaurare/replay. Doua reaparitii ale cluburilor straine in sezoane ulterioare: 31/36 jucatori pastrati si 5 inlocuiti, identitate/varsta verificata; o reintalnire cu un adversar cunoscut intre participanti. Maxim export masurat 173.144 bytes in aceste trei cariere (nu limita generala de stocare).

CAN: campion regional in S5, eliminat in sferturile mondiale; GIB: finala Orizont S4, mai multe participari europene; AND: promovare S5, semifinale Elite S7/S8. Niciun trofeu mondial natural. Scenariile de castigare Elite/Supercupa si reintalnire sunt controlate: clasamente interne fortate pentru a testa fluxul, cu meciurile internationale calculate. Exemplu rematch CAN seed2026: S6, Dalenmoor CRC FC, 0-4 in S1, 16/18 fotbalisti pastrati fata de S5. Captura `r2361-qa/r2361-rematch-mobile.png` este din Chromium izolat, nu telefon fizic.

## Reproducere

```
npm run test:r2361
npm run check:static
node scripts/check-r2361-journey.mjs /tmp/mf-r2361-journeys.json /tmp/mf-r2361-natural-title.json
node scripts/check-r2351-browser-fixture.mjs /tmp/mf-r2361-elite-winner.json
node scripts/check-r2361-rematch-fixture.mjs /tmp/mf-r2361-rematch.json
npm run test:r2361:browser:isolated
python scripts/check-r236-browser-isolated.py . /tmp/mf-r2361-slots.json
node scripts/check-r2361-upgrade.mjs /cale/catre/R23.6-dezarhivat /tmp/mf-r2361-upgrade.json
python scripts/check-r2361-http.py . /tmp/mf-r2361-http.json
```

## Poarta 1.0 Beta - ramane deschisa

Navigarea HTTP loopback: ERR_BLOCKED_BY_ADMINISTRATOR, nicio verificare HTTP reala trecuta. Chromium injectat foloseste stocare simulata, fara CSP real, stabilitate/cloud si Drive; VM nu este service worker real. Node24, checkout Git/CI integral, migrari istorice, `npm test` integral, instalare/actualizare/offline pe telefon si desktop reale, Drive real clasic, acceptarea backup-ului manual R23 si feedback uman raman restante. Nu a fost modificat repository-ul live. Urmatorul pas: staging separat si acceptanta reala, nu extinderea economiei sau a complexitatii; publicare numai cu aprobarea proprietarului.
