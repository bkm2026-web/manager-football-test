# Manager Football World R25.10.16
## Match Realism & Tactical Diversity

**Statut:** candidat cumulativ nepublicat, baza exacta R25.10.15. Audit local, nu certificare comerciala. Fara publicare sau merge fara aprobarea proprietarului.

## 1. Obiectiv si metoda

Auditul anterior de 10.000 de meciuri a identificat 34,84% egaluri, inclusiv 39,27% la loturile generate de MFW. Se testeaza mecanismele, nu se impune o distributie de scoruri. Nu se modifica scorul dupa simulare, probabilitatea de conversie a suturilor sau politica de arbitraj pentru a atinge o cota de egaluri.

Comparatia principala foloseste 10.000 de perechi de scenarii cu aceleasi seed-uri, loturi, valoare, energie, echipe, partea managerului si mandate tactice initiale. In versiunea .15, AI putea reseta unele instructiuni avansate; .16 le respecta la initiere. Asadar comparatia masoara ansamblul modificarilor, nu doar un coeficient izolat. In pilotul de diagnostic, aceleasi 2.000 de scenarii sunt rulate cu versiuni temporare ale sursei .15. Varianta cu repunere contrafactuala este exclusiv diagnostic, nu implementare de productie.

## 2. Izolare si alegerea regulii

| Pilot (2.000/scenariu) | Egaluri |
|---|---:|
| Control R25.10.15 | 36,20% |
| Fara reactii tactice la scor, cu schimbari | 22,40% |
| Repunere contrafactuala dupa gol | 33,50% |
| Ambele interventii de diagnostic | 23,20% |
| Candidat .16, teren campionat | 26,60% |
| Candidat .16, teren neutru | 25,40% |

Rezultatele sustin contributia substantiala a politicii reactive vechi la convergenta scorurilor; nu demonstreaza o cauza unica. Politica noua retine adaptarea si foloseste stilul initial, scorul si energia pentru a reduce simetria artificiala. Nu foloseste RNG suplimentar pentru personalitate si nu acorda avantaje pe baza identitatii managerului.

## 3. Implementare

- Profiluri deterministe din mandatul tactic initial: initiativa (atac/pressing ridicat/tempo rapid), precaut (defensiv/pressing redus/tempo lent), contraatac (direct/linie joasa), echilibrat (restul), cu ordinea indicata.
- La un gol dezavantaj, reactia ofensiva incepe de la minutele 45/60/75/60 pentru initiativa/contraatac/precaut/echilibrat. La minimum doua goluri diferenta, pragul se muta cu 15 minute mai devreme. Checkpoint-urile comune raman 15/30/45/60/75. Schimbarile de jucatori si validarea sunt comune cu AI. Energia sub 66 impune pressing redus si tempo lent; sub 78 modereaza pressingul ridicat.
- Protectia avantajului este diferentiata: precautul protejeaza linia dupa 75, echilibratul incetineste la avantaj de cel putin doua goluri; initiativa si contraatacul nu sunt obligati sa se retraga. Formatiile, latimea si sarcinile sunt pastrate in general; exceptie: trecere tarzie la 4-3-3 pentru anumite formatii defensive la minimum doua goluri dezavantaj. Contraatacul poate utiliza constructia directa fata de linie inalta.
- Teren campionat: probabilitatea de pasa inainte de limitare primeste +0,018 la gazda si -0,018 la oaspete, indiferent cine este managerul. Coeficient provizoriu; cupele sunt neutre (locatia reala nu este modelata), U20 ramane pe politica veche. Pilotul neutru verifica eliminarea efectului, nu certifica un avantaj universal.
- `js/r23-match.js`: `realismVersion:1`, venue `league`/`neutral`, replay determinist. `js/r23-career.js`: `matchRealismVersion:1`, actiune `matchRealism:1`, format `mf-r25.10.16`, adoptare explicita la start sigur, apoi toate meciurile senior ale carierei. `js/r23-manager-ui.js`: profil RO/EN in selector si meci, confirmare explicita si avertisment backup. `js/r24-core.js`: fapt `match.realism.enabled`. Meciurile vechi continua pe regulile lor; formatul nou este refuzat de cititorul vechi. Nicio rescriere la simpla citire.
- Se pastreaza modurile Manual, Semiautomat si Automat, cu aceeasi politica decizionala Auto/AI. Semi cu toate propunerile aprobate reproduce Auto. Nu se publica nimic. Inaintea adoptarii exporta backup JSON.

## 4. Audit pereche principal

| Indicator | .15 | .16 |
|---|---:|---:|
| Victorii gazde | 3294 | 4085 |
| Egaluri | 3484 | 2556 |
| Victorii oaspeti | 3222 | 3359 |
| Rata egalurilor | 34,84% | 25,56% |
| Goluri/meci | 3,11 | 2,90 |
| Suturi/meci | 28,74 | 28,88 |
| xG/meci | 3,11 | 2,90 |
| Corelatia golurilor | 0,26 | -0,04 |
| 0-0 | 766 | 839 |
| 1-1 | 1403 | 1100 |
| 2-2 | 904 | 486 |
| 3-3 | 341 | 108 |
| 4-4 | 63 | 19 |
| 5-5 | 7 | 3 |
| 6-6 | 0 | 1 |

| Scenariu | N | Egaluri .15 | Egaluri .16 | Goluri/meci .16 |
|---|---:|---:|---:|---:|
| Echipe identice | 1000 | 38,40% | 29,30% | 2,86 |
| Diferenta 5 OVR | 1000 | 36,40% | 23,30% | 3,24 |
| Diferenta 10 OVR | 1000 | 26,90% | 20,00% | 3,43 |
| Diferenta 20 OVR | 1000 | 11,80% | 6,50% | 4,26 |
| Stiluri si formatii | 2000 | 41,45% | 31,15% | 2,34 |
| Oboseala | 1000 | 34,20% | 26,90% | 2,93 |
| Andorra | 1500 | 38,67% | 27,40% | 2,68 |
| Romania | 1500 | 39,87% | 30,80% | 2,38 |

Loturi generate MFW: 39,27% -> 29,10% (3.000 meciuri).

| Esalon | N | Egaluri .15 | Egaluri .16 |
|---|---:|---:|---:|
| AND:1 | 750 | 34,80% | 21,73% |
| AND:2 | 750 | 42,53% | 33,07% |
| ROU:1 | 380 | 38,42% | 26,05% |
| ROU:2 | 380 | 38,42% | 29,47% |
| ROU:3 | 370 | 35,41% | 34,05% |
| ROU:4 | 370 | 47,30% | 33,78% |

928 egaluri net mai putine: 2.450 egaluri devin rezultate decisive, 1.522 rezultate decisive devin egaluri. Primul marcator castiga 56,25% -> 71,36%; liderul la pauza castiga 65,17% -> 79,62%. Victoriile favoritilor la diferente de 5/10/20 OVR cresc de la 44,6/63,1/87,0% la 52,9/69,2/91,9%. Aceste cresteri pot insemna ca revenirea sau surpriza a devenit prea dificila; nu sunt declarate tinta corecta fara calibrare externa. 0-0 creste 7,66% -> 8,39%.

## 5. Validare pe scenarii noi

2.000 de meciuri pereche independente, alte seed-uri (offset 760000 in loc de 160000) si alte loturi generate (83,119,331,619,997 fata de 42,73,101,271,509). Aceeasi politica aleasa in pilot, fara recalibrare pe holdout.

| Indicator | .15 | .16 |
|---|---:|---:|
| Egaluri | 663 (33,15%) | 513 (25,65%) |
| Victorii gazde | 680 | 819 |
| Victorii oaspeti | 657 | 668 |
| Goluri/meci | 3,095 | 2,9105 |
| Egaluri pe loturi generate (600) | 203 (33,83%) | 169 (28,17%) |

## 6. QA si compatibilitate

- Regresie: 223/223 functional (include 5/5 teste noi), 4/4 static.
- Auto vs ambele AI: 96/96 comparatii sportive exacte, cu ambele parti si tipuri de teren. Semi cu toate aprobarile: 32/32 exact cu Auto. Continuare live/half/full, marker invalid si jurnal modificat testate. O cariera AND cu campionat si cupa domestica in testul dedicat.
- 48 restaurari standard/compact (22 stari produse de sursa exacta .15, doua fixture-uri mature), 4 continuari vechi identice byte cu byte, 4 adoptari si refuzul cititorului vechi. Nu se pretinde verificarea unor noi cariere de zeci de sezoane.
- Chromium: 11 grupe, 16 geometrii (8 teme x 2 configuratii), RO/EN, click-uri reale si date de stocare sintetice; nu dispozitiv fizic.
- Service worker VM: 11/11, 72 active cu digests; nu PWA instalata fizic. Versiunea .16 sincronizata in HTML/manifest/SW.
- Auditul principal valideaza determinist fiecare jurnal, dar arhiveaza statisticile individuale si dovezile reproductibile, nu fiecare jurnal complet. Evidenta: `docs/r25-10-16-qa/`.

## 7. Reproducere

Din radacina repository-ului, Node + Python 3; Chromium/Playwright pentru UI. `OLD` este calea catre ZIP-ul exact R25.10.15; `OLDROOT` este directorul sau extras.

```sh
npm test
npm run test:realism
npm run test:realism-audit
MFW_HOLDOUT=1 node scripts/check-r25-10-16-audit.cjs . /tmp/mfw116/holdout 4
MFW_PILOT=1 MFW_NEUTRAL=1 node scripts/check-r25-10-16-audit.cjs . /tmp/mfw116/neutral 4
npm run test:realism-diagnostics -- "$OLD" /tmp/mfw116/diagnostics 4
npm run test:realism-compat -- "$OLD"
npm run test:realism-browser
npm run test:realism-worker -- "$OLDROOT" .
python3 scripts/summarize-r25-10-16-audit.py /tmp/mfw116/audit/matches.csv /tmp/mfw116/audit/summary.json
```

Piloturile pastreaza in run.json lista nominala a cohortelor complete; `count`, CSV si summary.json reflecta dimensiunea efectiva de 2.000. Fisierele de baseline sunt din auditul .15; rezumatele recalculate folosesc acelasi script. Comparatia cheilor este documentata in `audit/paired.json`. Timpul depinde de hardware. Nu sunt necesare servicii externe pentru simularea motorului.

## 8. Limite, decizii si urmatorul prag

Scenariile individuale din doua tari si loturile initiale nu sunt un campionat persistent sau un esantion reprezentativ al fotbalului real. Coeficientul de teren, prioritatea profilurilor si pragurile de reactie sunt decizii de design luate pentru acest candidat. Nu au fost calibrate la date sportive externe. Egalurile mai putine vin impreuna cu mai multe 0-0 si cu favoriti mai puternici. Nu se introduce o tinta obligatorie de scor. Urmeaza un audit de campionate persistente cu retrogradare/promovare, verificarea distribuirii scorurilor si revenirilor pe date independente din ligi reale, apoi acceptarea pe Android/PWA fizica si staging. Fara aprobare de proprietar nu se publica si nu se face merge.
