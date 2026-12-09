# R24.1 - Profunzime sportiva: sistemul de joc

Baza: arhiva livrata `MF-Football-World-R23.7-RC1-Candidat.zip`, SHA-256 `b14252d94de625fed05a7ce0fc19a7d84874017ce3c514bdd0604ca7198ab17e`. Proprietarul a confirmat acceptanta RC1 anterior; nu am verificat independent acea acceptanta sau publicarea sa. R24.1 este un candidat pentru urmatoarea iteratie Beta, nu un release public. Nu exista un checkout Git verificat.

## Experienta managerului

- Cinci formatii selectabile inainte de start, in campionat si cupe: 4-3-3, 4-4-2, 4-5-1, 3-5-2, 5-3-2. Primul 11 are exact 11 jucatori unici pe rolurile valide. Schimbarea pastreaza numarul maxim de titulari anteriori, dupa care completeaza posturile; dintre titularii eligibili prefera calitatea si energia. Managerul poate modifica manual selectia. Nu se consuma energie si nu se modifica RNG la pregatire. Schimbarea formatiei inapoi nu reconstituie neaparat vechiul XI; verificati selectia.
- Diagrama mobila cu nume si acces rapid la primul 11. Indici calculati din titulari si explicatii ale compromisului, nu note absolute de fotbal. Formatiile din meci sunt afisate si in raport.
- Construcția foloseste media paselor efective ale mijlocasilor + 4*(numar mijlocasi-3); acoperirea defensiva, media apararii fundasilor + 5*(numar fundasi-4). Calitatea ocaziei include 0.016*(numar atacanti-3). Sunt coeficienti provizorii, nu calibrare empirica. Se pastreaza calculele pentru presing, constructie, linie defensiva, atribute si oboseala, precum si algoritmul de generare a fazelor. Nu se aplica o penalizare administrativa pentru schimbarea tacticii.
- In timpul meciului se pastreaza formatia de start; presingul, linia, constructia si schimbarile pe acelasi post functioneaza ca in RC1. Schimbarea formatiei live, rolurile detaliate, benzile, pozitionarea independenta, adaptarea AI la scor, evenimentele de joc mai bogate si calibrarea realista sunt etape ulterioare. AI utilizeaza momentan 4-3-3, deci nu pretindem ca exista un duel complet intre sisteme diferite de joc.
- Alegerile de formatie din cupa raman independente de tactica de campionat. Mecanismele economice, recrutarea, competitiile, catalogul, sloturile, R22, codec MF177 si Drive nu sunt modificate. Nu se migreaza automat nicio cariera.

## Compatibilitate

Salvarea R23 citita in R24.1 ramane byte-identica pana la o alegere noua. La prima comanda de schimbare a formatiei (inclusiv selectarea explicita a 4-3-3), se seteaza `tacticalVersion:1`, cu format nou `mf-r24.1`. Marcajul ramane si dupa revenirea la 4-3-3. Cheile celor trei sloturi sunt neschimbate. RC1 nu citeste formatul nou; **exportati fiecare slot inainte de upgrade**, pastrati exportul vechi pentru rollback si nu stergeti datele browserului. Meciurile vechi si formatiile implicite 4-3-3 continua exact in probele de paritate. Nu promitem ca revenirea la RC1 permite deschiderea progresului obtinut dupa alegerea unei formatii in R24.1. R22 clasic ramane separat. Google Drive pentru carierele noi este in continuare neintegrat.

## Teste efectuate

| Verificare | Rezultat | Dovezi |
|---|---|---|
| Static | 347/347 PASS | `r241-qa/static.log` |
| Toate testele R23 + opt noi R24 | 99/99 PASS | `r241-qa/r23-r24-tests.log` |
| Regresii offline, localizare R22, codec | 16/16 PASS | `r241-qa/legacy-offline.log` |
| Chromium izolat, formatii | 8/8 PASS | `r241-qa/browser.json` |
| Chromium izolat, sloturi si clasic | 16/16 PASS | `r241-qa/slots-regression.json` |
| Actualizare VM din RC1 | 8/8 PASS | `r241-qa/upgrade.json` |
| Paritate RC1, 3 tari x 3 seed-uri x 5 etape | 360/360 stari exacte | `r241-qa/shape-comparison.json` |
| Laborator tactic, 5 formatii x 400 seed-uri | 2.000 meciuri sintetice, 400/400 meciuri implicite identice cu RC1 | `r241-qa/shape-comparison.json` |

Laboratorul tactic compara echipe cu atribute identice (60), energie 100, aceleasi seed-uri si adversar 4-3-3, nu date reale. 4-5-1 are 12,715 suturi proprii/meci fata de 10,475 la 4-3-3, insa xG provizoriu per sut scade de la 0,152 la 0,120. 5-3-2 reduce suturile adverse de la 9,66 la 8,867, cu mai putina productie ofensiva (xG propriu 1,428 fata de 1,597). 3-5-2 mareste productia ofensiva, dar creste xG advers (1,552 fata de 1,473). Nu folosim acest esantion pentru a declara o formatie optima sau echilibru demonstrat in toate situatiile.

Node 22.16.0, nu Node 24. Chromium izolat cu resurse injectate, stocare simulata si CSP eliminat pentru fixture; VM cu cache/fetch simulate. Nu s-au rulat HTTP/PWA reale, npm test integral, migrari istorice, Drive real, dispozitive fizice sau playtest uman pe R24.1. CI in repo si testarea noului candidat pe telefon raman obligatorii. Nicio publicare.

## Directie sportiva R24+

1. R24.1: formatia si structura echipei (livrat initial).
2. R24.2: roluri fotbalistice in functie de atribute, alegere intre profiluri, tactici ale adversarului si adaptari in meci. Pastram o interfata scurta; detaliile sunt optionale.
3. R24.3: faze coerente si evenimente (pase, recuperari, ocazii, faze fixe, disciplina si accidentari cu moderatie), explicatii derivate din jurnal, nu naratiune inventata.
4. R24.4: antrenament cu obiective sportive simple, potential, forma, dezvoltare si identitatea jucatorilor. Rotatie si evolutie vizibile, fara micro-management.
5. R24.5: adversari competitivi, stiluri si decizii AI, transferuri relevante, competitia si istoria cluburilor. Apoi calibrare si testare cu comunitatea.

Ordinea este o propunere, nu un angajament de a implementa toate elementele. Fiecare etapa trebuie sa produca o decizie fotbalistica relevanta si usor de inteles. Nu revenim la optimizarea economica drept scop principal. Start small. Dream big.
