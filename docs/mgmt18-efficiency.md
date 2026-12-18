# MGMT-18 – Eficiența sportivă a cluburilor AI

**Prioritatea este pregătirea seniorilor AI.** Dintre cei 393 de jucători aduși pentru a întări o echipă AI din divizia activă, 372 au fost titulari în cel puțin jumătate dintre meciurile rămase. În schimb, seniorii AI păstrați în lotul de meci de la începutul până la sfârșitul campionatului au avut o creștere medie de 0 OVR în cursul sezonului. La clubul managerului media a fost +2,16 OVR.

## Eșantion și verificări

Am reluat cele 12 cariere din [MGMT-17](https://github.com/bkm2026-web/manager-football-test/commit/69293bf9337e6da72d5cb77b41eb7f55f31c8ea2), din salvările de la sfârșitul sezonului 10. Am urmărit sezoanele 11–15, cu două cariere pe țară. Înainte de fiecare pas am verificat delegarea echipei, antrenamentelor, academiei, contractelor, transferurilor și listării rezervelor. Meciurile managerului s-au jucat cu asistentul automat. Cele 60 de salvări de închidere au avut fiecare aceeași amprentă SHA-256 ca originalul.

Am observat 13.360 de meciuri de campionat din divizia activă, dintre care 1.660 ale managerului. Am înregistrat titularii trimiși efectiv la start, minutele după încheierea partidei și datele jucătorilor la intrarea în meci. Cupele continuă normal în carieră. Nu le-am inclus în statistici. Pentru diviziile simulate doar prin rezultate și pentru cluburile străine fără meciuri individuale nu am estimat minute sau titularizări.

[Date agregate și rezultate pe sezon](mgmt18-results.json) · [Auditul anterior](mgmt17-global-market.md)

## 1. Cine joacă după un transfer

| Sosire la clubul din divizia activă | Jucători | Titulari la prima ocazie | Titulari în minimum jumătate din meciuri | Procent din minutele posibile |
|---|---:|---:|---:|---:|
| Achiziții AI interne | 237 | 229 | 228 | 87,5% |
| Importuri AI | 120 | 112 | 111 | 87,7% |
| Semnări AI fără taxă | 36 | 33 | 33 | 86,8% |
| **Total achiziții AI urmărite** | **393** | **374** | **372** | **87,5%** |
| Rezerve primite la schimb de vânzător | 327 | 2 | 1 | 5,1% |
| Înlocuitori când managerul cumpără un jucător | 37 | 4 | 5 | 18,3% |
| Jucători cumpărați de la manager | 2 | 1 | 1 | 44,4% |
| Achiziții ale managerului delegat | 80 | 80 | 80 | 94,0% |

Fiecare sosire este urmărită separat de la mutare până la finalul sezonului, numai pentru clubul destinatar. Prima ocazie este primul meci al clubului după transfer. Etapele libere nu intră în calcul. Numitorul pentru minute este 90 × numărul meciurilor rămase, inclusiv perioadele de indisponibilitate. Au existat 7.255 de titularizări din 7.972 de ocazii pentru cele 393 de achiziții. Dintre acestea, 387 au fost titulare cel puțin o dată. Numărul de 393 exclude achizițiile cumpărătorilor externi și urmărește separat rezervele cedate în contrapartidă.

**Riscul vânzătorilor** se vede la cei 37 de înlocuitori aduși după o achiziție a managerului. Numai cinci au devenit titulari frecvenți. Verificarea următoare ar trebui să identifice și promovările interne pe acel post. Puține minute pentru înlocuitor nu dovedesc singure că postul a rămas descoperit.

## 2. De unde apare avantajul în prima ligă

În D1 am observat 48 de sezoane și 1.364 de meciuri ale managerului. Echipa sa a avut cel mai bun prim 11 după OVR mediu în 25 dintre ele și a câștigat 24 dintre aceste campionate. A mai câștigat 11 titluri în celelalte 23 de sezoane.

| Indicator D1 | Manager delegat | AI |
|---|---:|---:|
| OVR al titularilor | 84,57 | 81,79 |
| Energie la start | 98,64 | 95,16 |
| Ritm de joc la start | 96,07 | 70,00 |
| Multiplicator de formă, moral și coeziune | 1,048 | 1,000 |
| Titularizări ale absolvenților propriei academii U20 | 1,19% | 62,76% |
| Titularizări ale jucătorilor de maximum 23 de ani | 6,56% | 33,92% |
| Observații jucător–sezon cu OVR crescut | 769 din 1.066 | 0 din 11.690 |
| Creștere medie OVR în sezon | +2,13 | 0,00 |

Tabelul ponderează fiecare titularizare la fel. Când fiecare sezon are aceeași pondere, diferența medie între primul 11 al managerului și media adversarilor este +3,95 OVR. Crește de la +3,30 în primele trei meciuri ale fiecărei echipe la +3,93 în ultimele trei. Pentru progresul individual comparăm doar jucătorii prezenți în lotul de meci al aceluiași club la prima și ultima partidă de campionat. Măsurarea exclude trecerea dintre sezoane.

## 3. Ce fac antrenorii și academiile

- [Pregătirea seniorilor](../js/r24-squad.js) păstrează pentru clubul managerului progresul, încărcarea, ritmul, forma și moralul. Pentru adversari, funcția `matchTeam` calculează pregătirea din atributele curente și energie, cu ritm 70 și multiplicator implicit 1. Funcția `effective` din [motorul meciului](../js/r23-match.js) folosește aceste valori la execuție.
- [Cluburile AI](../js/r23-career.js) își aleg formația în funcție de lot și energie, își dezvoltă juniorii în competiția U20 și aplică progresul seniorilor între sezoane. În divizia activă, 717 din 830 de observații club–sezon au atins la final plafonul intern al academiei. Am numărat 18 creșteri ale acestui indicator în cursul sezoanelor. Este o valoare internă a simulării.
- [Contabilitatea AI](../js/r24-market.js) urmărește separat investiția în academie. Nu am identificat în simularea seniorilor AI un program individual de antrenament sau o structură de staff și facilități echivalentă celei a managerului. În toate carierele managerul a rămas la nivelul de pornire pentru stadion, academie, antrenament și medical, cu zero angajări active la pozițiile antrenor, fizioterapeut și scout la verificările de început și sfârșit. Aceste servicii nu au o comandă de delegare echivalentă celor verificate. Nu se poate atribui avantajul observat investițiilor managerului în staff.

## 4. Rejucări controlate

Pentru fiecare meci al managerului am reprodus scorul original cu aceleași date de intrare și aceeași sămânță aleatoare. Am schimbat apoi numai datele de pregătire indicate mai jos, pe copii independente. Scorurile AI–AI rămân intacte. Clasamentul se recalculează pentru toate cluburile, inclusiv golaverajul și departajările.

| Configurație | Puncte în D1 | Titluri din 48 |
|---|---:|---:|
| Jocul actual | 3.247 | 35 |
| Multiplicator neutru pentru manager | 2.994 | 29 |
| Profil de pregătire calculat ca la AI | 2.932 | 26 |
| Ambele modificări | 2.533 | 12 |

| Țară | Sezoane D1 | Diferența medie OVR față de AI | Titluri actuale | Titluri cu ambele modificări |
|---|---:|---:|---:|---:|
| România | 10 | −2,27 | 5 | 0 |
| Brazilia | 8 | −3,28 | 2 | 0 |
| Japonia | 10 | +8,03 | 10 | 5 |
| Danemarca | 10 | +7,07 | 9 | 2 |
| Canada | 10 | +8,77 | 9 | 5 |
| Anglia | 0 | — | — | — |

Cele două cariere din Anglia sunt incluse la măsurarea transferurilor, fără participări în prima ligă. Efectul combinat a redus punctajul cumulat în fiecare dintre cele zece cariere cu prezențe în D1. În Japonia, Danemarca și Canada persistă și un avantaj de calitate al titularilor. În România și Brazilia, echipa managerului poate câștiga titluri chiar cu OVR inferior mediei.

**Limite.** Acestea sunt rejucări izolate. Scorurile alternative nu schimbă moralul, oboseala, selecția, accidentările, transferurile sau promovările din partidele următoare. Atributele deja câștigate și energia de la start rămân identice. Rezultatul de 12 titluri nu prezice efectul unei actualizări și nu este o țintă de dificultate. Două cariere pe țară nu permit generalizarea la toate cluburile.

## MGMT-19 propus

Testează pregătirea persistentă a seniorilor AI în două etape. Mai întâi modelează ritmul de joc și încărcarea pe baza minutelor și odihnei, cu limitele existente. Apoi măsoară separat dezvoltarea atributelor cu plafon de potențial. Rulează de fiecare dată cariere complete, cu aceleași 12 salvări și decizii delegate. Urmărește energia, accidentările, progresul pe vârste, punctele, clasamentele și durata simulării. Păstrează coeficienții motorului neschimbați în timpul comparației.

## Reproducere

Folosește Node.js 24 și salvările de referință din [MGMT-17](mgmt17-global-market.md). Fiecare carieră rulează într-un proces separat. Directorul de observații conține date locale de meci și trebuie să fie separat de cel cu salvările. A doua comandă reface simulările. A treia recalculează doar statisticile.

```sh
node --test tests/basic-current-mgmt18.test.mjs
node scripts/audit-mgmt18.mjs --run ../mfw17 ../traces18 > ../mgmt18-run.json
node scripts/audit-mgmt18.mjs ../mfw17 ../traces18 > ../mgmt18-check.json
cmp ../mgmt18-check.json docs/mgmt18-results.json
```
