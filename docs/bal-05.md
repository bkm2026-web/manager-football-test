# BAL-05 · Banii cluburilor și titlurile

Măsurăm două lucruri separat. Câți bani acumulează cele 99 de cluburi AI din țara fondării? Cu ce resurse începe campioana sezonul în comparație cu rivalele? Analiza folosește cariere noi cu [PYR-01](pyr-01.md). Nu schimbă economia, simularea meciurilor, interfața sau salvările.

## Reproducere

```sh
npm run bal:economy -- --country ROU --seeds 7 --seasons 1 --json ../control.json
npm run bal:economy -- --country ROU --seeds 7,42 --seasons 100 --annual --json ../bal05.json
node --test --test-isolation=none tests/free-bal05.test.mjs
```

Implicit, comanda simulează zece sezoane în România, cu valorile inițiale 7 și 42. Poți alege altă țară cu codul ei din catalog. Fiecare carieră deleagă titularii, antrenamentele, contractele, transferurile și academia la fel ca în [BAL-03](bal-03.md). Clubul fondat rămâne în competiție și poate promova. Simularea nu importă salvări.

În modul obișnuit, motorul validează fiecare comandă. Opțiunea `--annual` încarcă o copie privată a modulului de carieră în procesul de analiză, reutilizează rânduri din arhive și amână verificarea integrală până după fiecare schimbare de sezon. Motorul original validează atunci întreaga stare. Comenzile, meciurile, sumele și deciziile sunt cele ale jocului. Această opțiune este doar pentru analiză. O eroare intermediară care dispare înainte de finalul anului ar putea scăpa verificării. La modificarea motorului, compară aceeași carieră scurtă în ambele moduri înainte de a interpreta seriile lungi.

Raportul JSON conține câte un element în `careers` pentru fiecare carieră, cu observațiile anuale în `rows` și sintezele în `checkpoints`. O eroare de motor sau o diferență contabilă înseamnă cod de ieșire nenul. Verifică numărul de sezoane și câmpul `error` înainte de a folosi rezultatele. Nu adăuga fișierele generate în Git.

## Cum se verifică fiecare sold

| Moment | Câmp | Utilizare |
|---|---|---|
| Înaintea primei acțiuni din sezon | `opening` | Numerarul de la care pleacă fiecare club |
| La aceeași dată | `budget` | Limita pentru transferuri din planul financiar AI, după rezerve |
| Înainte de comanda de schimbare a sezonului | `balance` | Soldul AI comparabil cu BAL-03, înainte de premiul ligii |
| După schimbarea sezonului | `closing` | Soldul care trebuie să coincidă cu deschiderea anului următor |

Pentru fiecare club AI, în unitățile monetare întregi ale motorului, egalitatea trebuie să fie exactă.

```text
Sold la început
+ alocări periodice + sponsori + bilete
− salarii plătite − costuri operaționale plătite
+ premiul ligii + vânzări − cumpărări
− investiții în academie și campus
= sold la deschiderea sezonului următor
```

- Perioada cuprinde 12 sau 13 scadențe de 30 de zile. Reconstituim veniturile folosind condițiile clubului și formula jocului pentru bilete la fiecare scadență. Citim plățile din jurnalul lunar în ordinea fixă din catalog. Dacă trecerea dintre sezoane încasează sau achită deja prima scadență a anului următor, folosim noua divizie și noile condiții pentru acea scadență. Fiecare plată apare o singură dată.
- Premiul folosește clasarea arhivată. La un transfer între două cluburi AI interne, plata cumpărătorului și încasarea vânzătorului se compensează în totalul național. Rămân fluxurile nete cu clubul fondat și cu exteriorul. Câmpul `transfers` reprezintă vânzări minus cumpărări.
- `flows` însumează fluxurile cluburilor AI din eșantion. `operatingSurplus` exclude premiile, transferurile și investițiile. Soldul mediu și costul lunar mediu sunt comparate cu finalul sezonului 1. Rezerva în luni aplică metoda BAL-03 după deducerea restanțelor. O lună de rezervă înseamnă o perioadă de cheltuieli estimate fără încasări viitoare.
- Registrul clubului fondat se citește separat. Datele lui nu intră în totalurile AI. Valorile de la start includ plățile deja făcute la trecerea dintre ani, dar exclud încasările primului meci și achizițiile sezonului nou.

## Cum se interpretează titlurile

Fiecare divizie are un istoric complet (`all`), ultimii zece ani disponibili (`recent`), anii în care clubul fondat a participat (`active`) și restul (`background`). O întrerupere rupe seria de titluri consecutive. În diviziile inferioare primul loc poate însemna promovare.

Comparăm soldul inițial al campioanei cu cel al vicecampioanei și cu mediana rivalelor AI. Calculăm întâi raportul pe sezon, apoi mediana rapoartelor valide. Pentru perechile AI cerem ca ambele cluburi să fie AI. Când câștigă clubul fondat, raportăm separat situația sa. Un numitor nul sau un eșantion gol produce `null`. Egalitatea pe primul loc la bani se include în `richestWins`. Diferența `xiGap` folosește media calității celor mai buni 11 jucători la începutul sezonului, indiferent de post, la fel ca BAL-03. Nu reprezintă formula de calcul a unui meci.

## Observații în România

Am urmărit două cariere pe versiunea `a831b53`. Valorile de mai jos provin din aceleași parcursuri la fiecare orizont. Astfel, la 50 de sezoane sunt incluse și primele 25. Nu sunt eșantioane independente.

- În S1–10, Liga 1 a avut opt campioane în cariera 7 și șase în cariera 42. În S16–25, doar unul dintre cele 19 titluri AI din cele două cariere a mers la clubul AI cu cel mai mare sold inițial.
- În S14, respectiv S13, toate cele 99 de academii AI erau la nivelul 5. Cheltuielile cu extinderea lor s-au oprit. Întreținerea a continuat.
- La 50 de sezoane, cele două cariere au produs împreună aproximativ 83,43 milioane surplus din activitatea curentă și 24,96 milioane din premii. Investițiile în academii au costat 8,90 milioane. Soldurile s-au mărit cu 102,41 milioane, incluzând efectul net al transferurilor.
- În S41–50, clubul fondat a câștigat toate cele zece titluri în ambele cariere. A pornit de fiecare dată cu mai puțini bani decât echipa care a terminat a doua. Raportul median între soldurile lor a fost de 45% și 36%. În schimb, media celor mai buni 11 jucători ai campioanei a depășit-o pe cea a vicecampioanei cu 2,23 și 4,23 puncte în comparația mediană.

### Rezultate la cele patru orizonturi

| Carieră | Sezon | Sold mediu AI față de S1 | Cost lunar mediu față de S1 | Rezervă mediană în luni | Campioane L1 în ultimii 10 ani |
|---|---:|---:|---:|---:|---:|
| 7 | 10 | ×2,61 | ×1,04 | 41,5 | 8 |
| 7 | 25 | ×6,63 | ×1,05 | 107,4 | 6 |
| 7 | 50 | ×13,47 | ×1,05 | 215,7 | 1 |
| 7 | 100 | ×27,16 | ×1,05 | 441,7 | 1 |
| 42 | 10 | ×2,61 | ×1,04 | 44,0 | 6 |
| 42 | 25 | ×6,65 | ×1,05 | 106,7 | 5 |
| 42 | 50 | ×13,56 | ×1,05 | 215,8 | 1 |
| 42 | 100 | ×27,32 | ×1,05 | 431,6 | 1 |

Cele 19 800 de bilanțuri anuale AI s-au închis exact. La finalurile de sezon nu au existat restanțe AI. Surplusul din activitatea curentă a fost de 165,40 milioane, aproximativ 78% din creșterea netă cumulată de 212,56 milioane. Cele mai bogate cluburi AI la începutul sezonului au luat 7 dintre cele 54 de titluri câștigate de AI.

Clubul fondat a luat 73 de titluri în fiecare carieră, cu serii de 71 și 70 consecutive la final. În toate cele 146 de sezoane câștigate, a pornit cu un sold sub cel al vicecampioanei. Diferența mediană la valoarea celor mai buni 11 jucători a fost de +2,55 și +2,73 puncte în favoarea clubului fondat.

### Achiziții în Liga 1

În S31–100, echipa fondată și cele 19 rivale AI au jucat în aceeași divizie în fiecare sezon. Tabelul arată medii pe club și pe sezon, cu 70 de observații pentru clubul fondat și 1 330 pentru rivale în fiecare carieră. La achiziții numărăm banii plătiți, inclusiv diferența plătită la schimb. O mutare fără plată nu crește această sumă.

| Carieră | Grup | Sold inițial | Sume plătite pe achiziții | Salarii plătite | Cei mai buni 11 la start |
|---|---|---:|---:|---:|---:|
| 7 | Club fondat | 824 429 | 32 269 | 8 976 | 90,9 |
| 7 | Rivale AI | 1 197 623 | 2 339 | 10 111 | 85,2 |
| 42 | Club fondat | 761 555 | 33 667 | 8 975 | 91,1 |
| 42 | Rivale AI | 1 189 288 | 2 083 | 10 132 | 85,5 |

În aceste două cariere, stafful a cheltuit pe achiziții de 13,8 și 16,2 ori mai mult decât o rivală AI medie. Următoarea verificare economică ar trebui să compare frecvența ofertelor, motivele de refuz și câștigul de calitate după transfer pentru fiecare tip de club. Fereastra AI și delegarea staffului urmează trasee diferite în `aiWindow` și `delegatedTransfer`. Datele observate nu izolează efectul fiecărei reguli și nu justifică încă reducerea generală a veniturilor.

### Controale

Simulările lungi au folosit validare anuală în memorie și extragerea bilanțurilor din instantanee de sezon și jurnalul final. La controlul cu `npm run bal:economy -- --annual --seeds 7,42 --seasons 12` toate rândurile primelor 12 sezoane au coincis. Pentru primii zece ani am comparat și indicatorii de sold, cheltuieli și rezerve, campioanele și golurile fiecărei ligi cu rezultatele BAL-03 de la PYR-01. Testul automat compară un sezon complet cu validare anuală și unul cu validarea obișnuită. `npm test` a trecut la verificările statice (4/4), concordanța motorului, 177/177 în suita de bază și 56/56 în suita free.

## Observație separată privind importul

În cele două cariere simulate, importul standard JSON a funcționat după sezoanele 60, 65, 66 și 67. După sezonul 68 ambele fișiere au depășit limita de 33 554 432 de octeți din `js/r23-slots.js`. Aceasta este limita fișierului portabil la import. Numărul de sezoane până la atingerea ei poate varia în funcție de carieră.

| Carieră | După S67, octeți | Import S67 | După S68, octeți | Import S68 |
|---|---:|---|---:|---|
| 7 | 33 190 778 | reușit | 33 701 416 | respins |
| 42 | 33 396 107 | reușit | 33 905 907 | respins |

Am folosit două adaptoare temporare în memorie. Primul a serializat starea validată cu `forSlot(adapter, 1).commit(null, state).raw`. Al doilea a încercat `forSlot(adapterNou, 1).restore(raw, false)` pe un slot gol. Am măsurat dimensiunea UTF-8. Pentru S66 și S67 am reluat stările din S65 și am verificat că arhivele și soldurile AI coincid cu simularea lungă.

Acest test nu arată că s-ar pierde cariera locală sau că un dispozitiv real poate păstra întregul istoric. Compatibilitatea exportului cu importul, inclusiv în format compact și pe telefon, merită tratată separat. BAL-05 păstrează limitele existente.
