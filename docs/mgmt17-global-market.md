# MGMT-17 – Piața internațională între cluburile AI

În cele 60 de sezoane cu decizii delegate, cluburile AI au încheiat 270 de schimburi internaționale și au semnat 36 de jucători liberi. Managerul a câștigat mai multe titluri decât în MGMT-16. Rezultatele susțin extinderea pieței, dar nu arată o creștere a dificultății.

## Ce se întâmplă în joc

- Cluburile din divizia activă pot recruta din afara țării și pot ceda rezerve unor cluburi străine. Și două cluburi din țări străine diferite pot încheia un schimb. Piața folosește un reprezentant eligibil din fiecare țară străină, prin rotație la fiecare fereastră.
- Un schimb permanent implică două rezerve pe același post și plata diferenței de valoare. Jucătorul căutat are maximum 30 de ani și trebuie să ridice nivelul ultimului titular natural pe post cu cel puțin 2 OVR. Titularii naturali și înlocuitorii necesari în absența lor rămân protejați.
- Un club din divizia activă poate semna un jucător liber de maximum 33 de ani dacă poate elibera o rezervă de cel puțin 26 de ani, cel puțin la fel de vârstnică. Taxa de transfer este zero. Pe piață rămâne cel puțin un alt candidat disponibil pe acel post.
- La selecție contează nevoia pe post, diferența de calitate, vârsta, ratingul clubului și costul raportat la buget. Ratingul reprezintă reputația sportivă. O linie sub nivelul clubului favorizează câștigul imediat de calitate, iar una bine acoperită favorizează jucătorii tineri. Istoricul arată câte cluburi distincte au putut propune o mutare eligibilă pentru același jucător. Se încheie doar varianta cu cel mai bun punctaj.
- Noile operațiuni cer acoperirea taxei și a creșterii salariale pentru 12 perioade. Cluburile din țară folosesc bugetul rămas după rezerve și restanțe. Cluburile străine păstrează modelul financiar simplificat, cu capital inițial și soldul tranzacțiilor. Salariile lor sunt estimate la selecție, fără o contabilitate lunară completă.
- Rămân limitele de un schimb pe rundă eligibilă, o participare pe club în fiecare fereastră și o singură mutare pe jucător în sezon. În prima fereastră se încearcă două schimburi interne, apoi un import, un jucător liber și un export. În a doua, un schimb între cluburi străine ia locul celei de-a doua ocazii interne. Dacă exportul e imposibil, se încearcă și o pereche străină. Dacă lipsesc candidații, se poate reveni la piața internă. Calendarul și negocierile în curs pot limita aceste ocazii.
- Istoricul comun păstrează destinația, datele jucătorilor și sumele. Salvările anterioare folosesc regulile lor la verificarea tranzacțiilor deja încheiate. Un client mai vechi poate respinge o salvare cu tranzacții MGMT-17.

## Comparația cu MGMT-16

Am reluat aceleași 12 salvări de la sfârșitul sezonului 10, cu câte două cariere în șase țări și toate deciziile pe Delegate. Am comparat sezoanele 11–15. [Rezultatele complete](mgmt17-results.json) separă și cele 54 de perechi de sezoane jucate în aceeași divizie.

| Indicator | MGMT-16 | MGMT-17 |
|---|---:|---:|
| Tranzacții autonome AI | 410 | 543 |
| Schimburi interne | 410 | 237 |
| Schimburi internaționale | 0 | 270 |
| Semnări de jucători liberi | 0 | 36 |
| Număr mediu de jucători liberi la schimbarea sezonului | 89,75 | 88,73 |
| Restanțe AI la verificările anuale | 0 | 0 |
| Restanțe maxime observate la manager | 0 | 0 |
| Titluri în cele 48 de sezoane comune în D1 | 30 | 35 |
| Puncte în 1.364 de meciuri din sezoanele comune de D1 | 3.175 | 3.247 |

Dintre cele 270 de schimburi internaționale, 120 au avut un cumpărător din țara managerului, 90 un vânzător din țara managerului, iar 60 au avut ambele cluburi în străinătate. În total au fost reprezentate 73 de țări ca parteneri străini. În 221 din cele 306 tranzacții noi, cel puțin două cluburi au îndeplinit condițiile pentru același jucător. Maximul observat a fost 26. Schimburile interne nu colectează acest indicator.

| Țara carierei | Importuri | Exporturi | Între cluburi străine | Jucători liberi | Titlurile managerului în D1 înainte → după |
|---|---:|---:|---:|---:|---:|
| România | 20 | 20 | 10 | 1 | 3/10 → 5/10 |
| Anglia | 20 | 10 | 10 | 9 | Nicio participare în D1 |
| Brazilia | 20 | 20 | 10 | 2 | 0/9 → 2/8 |
| Japonia | 20 | 20 | 10 | 10 | 10/10 → 10/10 |
| Canada | 20 | 10 | 10 | 8 | 9/10 → 9/10 |
| Danemarca | 20 | 10 | 10 | 6 | 8/10 → 9/10 |

Fiecare semnare liberă scoate un jucător din piață și readuce altul. Efectul asupra numărului total este indirect. Rezultatele sportive sunt descriptive, cu doar două cariere pe țară. Următoarea verificare utilă este câte minute primesc achizițiile și cum se schimbă primul 11 față de lotul managerului.

## Reproducere

Folosește Node.js 24 și salvările [MGMT-16](mgmt16-continuity.md). Directorul de destinație trebuie să fie separat de cel de referință. Prima comandă verifică și asamblarea motorului din părți. Ultimele două verifică raportul direct din salvările anuale.

```sh
npm test
node scripts/audit-mgmt17.mjs --run ../mfw16 ../mfw17 > ../mfw17-results.json
node scripts/audit-mgmt17.mjs ../mfw16 ../mfw17 > ../mfw17-check.json
cmp ../mfw17-check.json docs/mgmt17-results.json
```
