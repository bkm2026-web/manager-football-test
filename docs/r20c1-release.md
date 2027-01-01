# R20-C.1 — Precizia bugetelor inițiale

**Stadiu:** candidat experimental, 8 decembrie 2026. Baza este arhiva completă R20-C Audit (runtime R20-B). Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r20-c1`. Motorul exact de bază: `58cc43007fdde03af6d90921bb9b45fb0e0adef9079ccef50a25c5f863e69dae`. Motorul candidat: `7f024f32b330b956db2f01e13ab869bdcc8d4a9f4112c85970af16366c5c700c`, identic cu prototipul R20-C din VM. Nicio publicare, commit remote sau aprobare de merge.

## Intervenție

În `clubStart`, păstrăm rotunjirea inițială la 100.000 EUR pentru toate rezultatele pozitive. Numai când aceasta produce zero, rotunjim cuantumul pozitiv brut la 1.000 EUR, cu minimul de 1.000 EUR la această etapă a formulei. Multiplicatorii ulteriori existenți rămân activi, de aceea sumele finale nu sunt toate multipli de 1.000. Scanarea catalogului: 79/79 asociații, 174/174 divizii, 2590/2590 cluburi, 2516 rezultate pozitive identice, 74 zero devin 14.000–66.150 EUR. Această scanare privește condițiile locale calculate cu țara activă, nu numerarul tuturor cluburilor în orice carieră.

| Asociație | Bugete corectate |
|---|---:|
| WAL | 13 |
| GIB | 10 |
| AND | 13 |
| SMR | 16 |
| SOL | 12 |
| PNG | 10 |

Corecția este comună Original și Master, fără editarea retroactivă a numerarului, salariilor, datoriilor, contractelor sau progresului. `changeClub` continuă să preia soldul real al clubului țintă, nu bugetul de catalog. Nu se modifică schema salvărilor, codec-ul, cheile, Drive/OAuth sau formulele sportive. Din fișierele runtime s-au schimbat numai `js/engine.js`, `index.html`, `start.html`, `manifest.webmanifest`, `sw.js` (versiune și inventar PWA). Nicio formulă de salariu/transfer/credit nouă.

## Comparații economice

Cohortă nouă: 9 sezoane candidat (3 AND Original seed2026, 3 AND Master seed2026, 2 SMR Master takeover seed42, 1 WAL Original takeover seed42), 359.967 apeluri simulare AI, 183 meciuri utilizator, 23.301 decontări AI reconciliate. Plus 5 sezoane bază rulate în acest turn (AND Original 3, SMR Master 2), 199.967 simulări AI, 109 meciuri utilizator, 12.945 decontări. Total 14 sezoane, 559.934 simulări AI, 292 meciuri, 36.246 decontări. Toate PASS, zero erori/avertismente în auditul motorului. Perechea AND Master folosește drept bază raportul R20-C existent; repetarea runtime-ului candidat reproduce exact toate rândurile economice, datele utilizatorului, acoperirea, detaliile, decontările, numărul de meciuri și erorile/avertismentele prototipului R20-C. Nu număra această repetare drept un nou seed.

| Configurație, orizont | Buget utilizator la start | Îndatorate AI la final | Alte datorii bancare | Pierderi operaționale | Deficite noi în ultimul sezon | Datorie totală la final EUR |
|---|---:|---:|---:|---:|---:|---:|
| AND Original Realist 2026 S3 | 0→21.000 | 190→189 | 0→0 | 14→14 | 0→0 | 275.002.390→276.400.500 |
| AND Master Realist 2026 S3 | 0→21.000 | 163→162 | 8→5 | 77→61 | 2→4 | 196.039.080→204.064.679 |
| SMR Master Realist 42 takeover S2 | 0→14.000 | 130→128 | 10→8 | 95→91 | 7→7 | 166.233.071→170.113.013 |

În SMR S1: deficite noi 10→8. WAL Original takeover S1: start 49.000 EUR, PASS, fără pereche legacy executată pentru acel sezon. Datoria totală crește în cele trei comparații finale, chiar dacă alte datorii bancare sau numărul de cluburi îndatorate scad. Aceasta nu demonstrează o deteriorare generală (majoritatea principalului rămâne infrastructură), dar nici o îmbunătățire universală. Corecția este acceptată ca remediere a pierderii de precizie, nu ca soluție de calibrare financiară completă.

## Verificarea inițializării și compatibilității

Preluări reprezentative în toate cele șase asociații: FC Ordino 0→22.000, AC Acquaviva 0→14.000, Beddgelert FC 0→49.000, FC Catalan Bay 0→36.000, FC Auki 0→66.150, FC Kokoda 0→48.600 EUR. Verificarea observă separat capitalul alocat înaintea ferestrei inițiale de transferuri și numerarul după fereastră. Valorile de alocare străine comparate sunt identice. În SOL, deciziile din fereastra inițială pot produce diferențe ulterioare în soldurile multor cluburi străine (1287 în probă), fără modificarea formulei lor de alocare. La crearea unei cariere De la zero în divizia 2 din afara României, constructorul folosește întâi 500.000 EUR temporar, apoi înlocuiește cu bugetul local; verificarea trebuie să observe alocarea finală, nu valoarea temporară. Două fondări în Andorra (Original/Master) au trecut: alocare brută finală 0→30.000 EUR, apoi provocarea De la zero deduce 30%, rezultând 0→21.000 EUR. Toate cele 8 subprobe au trecut citirea încrucișată a codec-ului. Probele nu constituie audit complet al tuturor modurilor sau provocărilor comerciale.

Migrare punctuală: două cariere vechi cu 0 EUR (AND Original/Master), folosind `prepareLoadedCareer176`, `migrate` și validarea reală din motor în harness. Soldurile, datoriile, sezonul/etapa, ID-urile, salariile și contractele urmărite sunt păstrate; salvarea compactă după migrare și după prima etapă este identică față de R20-C, pentru ambele profiluri. Testele de codec încrucișat sunt distincte de migrarea istorică Git. Testul inițial a constatat diferențe post-transfer și a fost corectat pentru compararea momentului alocării; ulterior a identificat valoarea temporară 500.000 EUR a constructorului. Proba inițială de paritate după o etapă nu fixase contorul ID bazat pe ceasul sistemului; după fixarea ceasului și a contorului în harness, ambele cazuri au trecut. Nicio relaxare în runtime. Logurile inițiale sunt păstrate.

## Reproducere

```sh
npm run test:opening-cash
npm run audit:opening-cash
npm run audit:opening-cash:careers -- /tmp/careers.json
node scripts/check-r20c1-migration.mjs /tmp/migration.json
npm run audit:debt -- --country AND --profile original --seed 2026 --difficulty realist --seasons 3 --opening-cash legacy --report /tmp/old.json
npm run audit:debt -- --country AND --profile original --seed 2026 --difficulty realist --seasons 3 --report /tmp/new.json
npm run audit:opening-cash:compare -- /tmp/comparison.json /tmp/old.json /tmp/new.json --integrated
```

Auditul implicit folosește runtime-ul distribuit, cu formula corectată. Opțiunea explicită `legacy` reconstituie formula veche în VM; `finer` păstrează semantica de experiment istoric. `--integrated` verifică un A/B cu runtime candidat, fără a-l eticheta drept experiment. Rapoartele vechi R20-C/R20-B pot fi reverificate cu `--legacy-opening-cash` la sumarizator și comparator, cât timp motorul diferă exact prin această expresie. Testele de dovezi istorice folosesc hash-uri istorice fixe, separate de testele comportamentului runtime-ului, ca să nu blocheze evoluția motorului. Pentru reproducerea după alte modificări folosește arhiva exactă a versiunii corespunzătoare. Nu amesteca hash-uri diferite în aceeași cohortă.

## Rezultate QA

- Static 300/300, regresie țintită finală 63/63 (include 4 teste noi de corecție și 13 teste R20-C; nu se adună separat). 17/17 teste de deschidere/audit rerulate anterior.
- 14/14 sezoane rulate (9 candidat, 5 bază), 36.246 decontări, 8/8 subprobe inițializare și codec, 2/2 migrări cu paritate după prima etapă. Șase preluări au trecut înaintea aserțiunii inițiale greșite din proba de fondare; cele două fondări au fost reluate separat.
- Replay istoric R20-C 14/14 și comparator R20-B 1/1 pereche folosind formula legacy reconstruită.

## Gate de lansare

Node 22.16.0, Node VM, date sintetice. Testele de salvări istorice cu Git, Node 24, `npm test` complet, Master integral în această versiune, browser/PWA real, Android, Drive și cohorta 25 sezoane nu sunt rerulate aici. R20-B rămâne experimental și R20-C.1 moștenește această stare. Recomand testare separată înainte de main, cu backup. Nu pretinde că problema salariilor jucătorilor sau echilibrul multianual sunt rezolvate.

Următorul pas: R20-D — diagnosticarea salariilor jucătorilor și recrutării, inclusiv 38 dintre cele 62 depășiri ale pragului din S10 R20-B care apar deja prin salariile jucătorilor. Observă angajare/reînnoire, limita de salarii, rolul promovării/retrogradării, loturile și dezvoltarea, înainte de a recalibra. R20-E competitivitate AI și R20-F cohortă 10/25 și gate complet rămân deschise.
