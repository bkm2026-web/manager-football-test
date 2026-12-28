# BAL-06 · Recrutarea și investițiile cluburilor AI

În [BAL-05](bal-05.md), cluburile AI acumulau bani, dar echipa fondată și condusă de staff plătea de 13,8 și 16,2 ori mai mult pe achiziții decât o rivală AI din prima ligă în S31–100. Am verificat mecanismele prin care un club își poate folosi banii.

## Cine poate cumpăra

Înainte, `aiWindow` alegea cel mult o tranzacție automată pe etapă de mercato pentru toate cluburile participante. O parte din aceste tranzacții implicau doar cluburi străine. Între timp, stafful echipei fondate putea cumpăra separat prin `delegatedTransfer`.

Într-o carieră nouă cu `recruitmentVersion: 1`, prima selecție își păstrează traseul. În Liga 1 pot avea loc până la trei tranzacții automate pe etapă eligibilă, iar în celelalte ligi până la două. Locurile suplimentare sunt pentru cumpărători AI din liga activă, cu excluderea clubului fondat și a clubului aflat sub mandatul managerului. Un loc poate rămâne nefolosit.

- Cluburile caută și rezerve din prima ligă străină dacă joacă în prima ligă, respectiv de la nivelul imediat superior pentru celelalte divizii. În fiecare fereastră, cluburile străine urmărite se rotesc după țară, sezon și valoarea inițială a carierei. Căutarea se împarte între cele cinci etape eligibile. Cluburile blocate de calendar sau de mandat sunt excluse. Dacă nu se găsește un import potrivit, urmează o căutare internă.
- Se păstrează evaluarea postului, protecția titularilor, filtrul de vârstă, verificarea salariilor și condițiile de plată. Un schimb plătit trebuie să îmbunătățească postul cu cel puțin două puncte și să înlocuiască o rezervă cu un jucător de același rol. Diferența de calitate dintre jucătorii schimbați rămâne între 5 și 10 puncte.
- Aceeași echipă nu poate participa la două schimburi automate în aceeași fereastră. Jucătorii mutați sunt protejați de o nouă tranzacție automată în același sezon. Primul schimb păstrează identificatorul vechi, iar următoarele primesc un număr de ordine. Validarea verifică ordinea, plafonul diviziei din anul respectiv și banii ambelor părți.

## Cum se folosesc rezervele financiare

După prima fereastră de transferuri, cluburile AI din toate cele cinci ligi ale țării pot finanța câte un proiect pe sezon. Clubul fondat și echipa preluată de manager nu intră în această decizie. Academia trebuie să fie cel puțin la nivelul 3 și clubul să nu aibă restanțe salariale sau operaționale.

Pentru un club care pornește de la nivelurile standard, prima investiție este baza de antrenament la nivelul 3. Urmează primul nivel de antrenor, apoi baza la 5 și restul nivelurilor antrenorului. Folosim prețurile, întreținerea și efectele existente ale campusului asupra pregătirii. Decizia cere simultan ca bugetul disponibil să acopere prețul, ca surplusul anual estimat să acopere întreținerea nouă și ca după plată să rămână banii pentru un an de cheltuieli estimate. Registrul determină momentul plății și păstrează istoricul întreținerii.

După atingerea nivelurilor maxime rămâne costul de întreținere. Investițiile sunt finite, deci soldurile pot continua să crească. Se păstrează valorile premiilor, veniturile de bază, prețurile jucătorilor și regulile meciurilor.

## Compatibilitate și reproducere

Interfața activează marcajul la fondare. Importul, continuarea unei cariere vechi și repornirea ei cu regulile curente păstrează absența marcajului. Într-o carieră BAL-06 repornită cu regulile curente, marcajul se păstrează. Nu se modifică cheile de stocare sau limita de import a salvărilor.

Comenzile următoare măsoară două cariere delegate din România folosind metoda [BAL-05](bal-05.md). Salvează rapoartele în afara repository-ului.

```sh
BAL_PYR01=1 npm run bal:economy -- --annual --seeds 7,42 --seasons 40 --json ../inainte.json
BAL_06=1 npm run bal:economy -- --annual --seeds 7,42 --seasons 40 --json ../dupa.json
BAL_PYR01=1 npm run bal:economy -- --annual --seeds 7,42 --seasons 70 --json ../martor.json
BAL_06=1 npm run bal:economy -- --annual --seeds 7,42 --seasons 70 --adopt-after 60 --json ../experiment.json
```

Opțiunea `--adopt-after 60` este un experiment exclusiv în memorie. Generează o carieră sintetică după regulile PYR-01 și activează marcajul înainte de prima acțiune din S61. Pentru comparația matură am folosit copiile de simulare BAL-05 păstrate la sfârșitul S60 și martorii lor din același studiu. Aceasta măsoară reacția unor cluburi deja dezvoltate la regulile noi. O carieră începută direct cu BAL-06 poate ajunge la alte loturi și alte clasamente.

Câmpul `rows[].recruitment` indică versiunea, numărul schimburilor automate, importurile și cluburile AI cu investiții în campus în acel sezon. Pentru valoarea cumpărărilor în liga activă adunăm `purchases` pentru cele 19 cluburi AI din divizia `tier` a fiecărui sezon și împărțim la numărul observațiilor. Schimburile contează cu diferența de bani plătită. Clubul fondat plătește prețul întreg la extinderea lotului. Din acest motiv, comparația sumelor trebuie citită împreună cu evoluția loturilor și a clasamentelor.

## Rezultatele din România

Am comparat două cariere delegate, fiecare pornită cu aceleași condiții în ambele versiuni. În tabel, fiecare pereche arată valoarea în PYR-01 și apoi în BAL-06. Sumele sunt rotunjite în unitățile jocului.

| Indicator în S1–40 | Cariera 7 | Cariera 42 |
| --- | ---: | ---: |
| Achiziții pe rivală și pe sezon în liga activă | 2.177 → 5.288 | 1.890 → 5.384 |
| Proporția rivalelor cu achiziții plătite pe sezon | 26% → 56% | 26% → 60% |
| Sold mediu în S40, toate cele 99 de cluburi AI | 436.475 → 298.894 | 437.967 → 290.613 |
| Prima participare în Liga 1 a clubului fondat | S14 → S17 | S15 → S34 |
| Sezoane în Liga 1 | 23 → 18 | 25 → 1 |
| Titlurile clubului fondat | 13 → 11 | 13 → 0 |
| Campioane distincte în Liga 1 | 10 → 11 | 10 → 12 |

Cluburile AI au finanțat 495 de proiecte în fiecare carieră nouă. Cheltuielile medii pe achiziții ale rivalelor au crescut de la 2.033 la 5.336 pe sezon. Liga activă depinde de promovări și retrogradări, deci componența grupului de rivale se schimbă.

În cariera 7, clubul fondat a câștigat ultimele zece titluri la rând. În cariera 42 a retrogradat după singurul sezon în prima ligă. La interpretarea scăderii numărului de titluri contează câte sezoane a putut concura fiecare club în Liga 1.

În experimentul separat din S61–70, rivalele din Liga 1 au plătit în medie 4.449 față de 2.407 în cariera 7 și 4.298 față de 2.138 în cariera 42. Ambele cluburi fondate au câștigat din nou toate cele zece titluri. Rămâne de urmărit cum se schimbă calitatea titularilor după transferuri și cât de greu se promovează din Liga 2 în alte cariere și țări.

## Verificări

- `npm test` a trecut cele patru grupe statice, verificarea părților motorului, 177/177 teste Basic și 57/57 teste Free. Cele trei teste BAL-06 sunt incluse în Free.
- `npm run bal:economy -- --country ROU --seeds 7 --annual --seasons 2 --adopt-after 1` a înregistrat versiunile 0 și 1 în ordine. În simulările lungi, am verificat 9.900 de bilanțuri anuale AI cu politica nouă și tot atâtea în lotul martor. Toate soldurile s-au închis fără diferențe și fără restanțe la final de sezon.
- Cinci salvări sintetice PYR-01 din România, Anglia, Canada, Argentina și Gibraltar au produs date serializate identice la reîncărcare și după fiecare dintre cele 12 comenzi comparate cu versiunea `7337619`.
- În Chromium, cariere noi din România la 844 × 390 și Canada la 1440 × 900 au păstrat marcajul în IndexedDB după reîncărcare. Dimensiunea mobilă a fost simulată.

### Tactici

`npm run bal:depth:quick` a evaluat 15 variante în patru cariere, la început și după dezvoltare. Evaluarea BAL-02 este separată de testele tehnice. Am păstrat pragurile existente.

| Criteriu | Înainte | După |
| --- | ---: | ---: |
| Avantajul maxim al unei alegeri fixe, cel mult +3 puncte | 4-5-1 la +7,3 | 4-5-1 la +5,1 |
| Variante sub −8 puncte, țintă zero | 5, minim −16,3 | 5, minim −13,5 |
| Adaptare peste cea mai bună alegere fixă, minimum +4 | −0,5 | +3,3 |
| Mentalități care câștigă într-un context, țintă 3 | 3 | 2 |
| Primul 11 slăbit, cel mult −8 puncte | −29,6 | −34,4 |
| Criterii îndeplinite | 2/5 | 1/5 |

După schimbare, atacul și apărarea au câștigat fiecare într-un context, iar jocul echilibrat în niciunul. În scenariul matur, doar una dintre cele patru cariere a ajuns la minimum patru rivale mai slabe în intervalul simulat, față de trei anterior. Compoziția eșantionului limitează concluziile despre tactici. Este necesară o comparație pe mai multe cariere la niveluri de dificultate similare.
