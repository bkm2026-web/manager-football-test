# R24.10.4 - Squad & Market Refinement

Candidat nepublicat. Baza exacta `MF-Football-World-R24.10.3-Candidat.zip`, SHA-256 `9eb462bd43338d4502ec78b864f76f0b8c28ef87dfc7bed00efc3874d4e5128e`, CRC verificat. A patra etapa Basic Refinement. Un singur Basic pentru cariere noi, opt teme gratuite, semnatura R24.9 si design compact pastrate. Fara Advanced si fara gate-uri de aprobare noi.

## Lot

- Profil comun bazat pe identitatea existenta a fotbalistului, initiale, post, nume, varsta (cand exista), OVR. Fara portrete inventate sau date sportive noi. Acelasi antet in Lot, ofertele Pietei, vanzari si rapoartele de scouting. Rapoartele raman instantanee datate, nu profiluri live; nu li se atribuie atribute/varsta absente din raport.
- Sumar pe posturi si numarul real din lot, filtrare pe post; ordonare dupa post, OVR, varsta, energie si expirarea contractului. Card compact: titular/rezerva conform primului 11 de campionat, energie din lot (nu energia live a meciului), meciuri/goluri de campionat, salariu si expirare, indisponibilitate. Profilul extins afiseaza cele sase atribute reale, minute, evolutia OVR fata de ultimul sezon daca exista in arhiva, potentialul propriu, forma, moralul, progresul de antrenament si actiunile existente de contract. Nu inventeaza istoric lipsa. Se pastreaza detaliile deschise la schimbarea antrenamentului.

## Piata

- Bugetul, soldul, rezerva, locurile din lot si starea ferestrei sunt afisate primele. Regulile pliate; sectiuni compacte pentru cluburi, liberi, vanzari, imprumuturi de iesire, urmariti, istoric, rapoarte. Imprumuturile de iesire folosesc comanda veche, mutate intr-o sectiune dedicata. Filtrul pe post este comun sectiunilor de oferte, sortare dupa diferenta OVR, OVR absolut, taxa si varsta.
- Asistentul propune un post de analizat pe baza titularului cu OVR minim din primul 11 de campionat. Fiecare oferta compara implicit cu titularul de OVR minim pe acelasi post, nu cu un fotbalist arbitrar; cand se selecteaza un inlocuitor compara cu acesta. Daca lipseste referinta, nu se inventeaza una. Comparatia prezinta diferenta OVR, varsta, salariul actual si salariul propus, plus cele sase atribute individuale la cerere. Este o referinta sportiva, nu o garantie ca achizitia sau vanzarea este optima.
- Taxa imediata, salariul/30 zile, taxa de imprumut, valoarea estimata, intervalul de potential, contractul AI actual si ziua de expirare sunt datele existente ale motorului. Disponibilul dupa taxa este bugetul curent minus taxa de cumparare, nu o predictie a fluxului de numerar pe tot contractul. Salariile viitoare sunt excluse explicit. Optiunile de transfer sunt afisate la cerere; distinctie intre cumparare/semnare cu inlocuire si adaugarea in lot, contract permanent vs imprumut. Motorul ramane autoritatea de eligibilitate si buget.
- Durata aleasa a contractului ramane in draft atunci cand se schimba fotbalistul de comparatie, se filtreaza sau se monitorizeaza oferta. Inainte, reconstruirea cardului reseta selectia la doi ani. Draftul nu este salvat in cariera, se reseteaza la avans de timp, tranzactie confirmata, restart sau redeschiderea slotului. Nicio comanda noua, nicio scriere la simpla vizualizare/sortare. Watchlist-ul si rapoartele datate folosesc exact comenzile si limitarile existente. Daca o oferta urmarita dispare se afiseaza numele cunoscut (cand disponibil) si lipsa ofertei, nu o oferta falsa.

## Diagnostic initial de piata (fara recalibrare)

`docs/r24104-qa/market-snapshot.json`: trei fondari Basic unificat AND/GIB/CAN, seed 2026, numai citirea pietei initiale. 48 oferte de club (16 in fiecare), 36 liberi (12 in fiecare), toate cele 48 de oferte de club au taxa individuala acoperita de buget si `canBuy` in proiectie. Nu implica faptul ca pot fi cumparate toate simultan sau ca salariile viitoare sunt sustenabile.

| Tara | Buget EUR | Interval taxe EUR | Oferte club in buget | Liberi |
|---|---:|---:|---:|---:|
| AND | 40.500 | 10.200-13.500 | 16/16 | 12 |
| GIB | 48.500 | 14.400-18.900 | 16/16 | 12 |
| CAN | 48.500 | 18.000-22.500 | 16/16 | 12 |

24 de perechi de oferte de club cu OVR egal si varste diferite; de exemplu GIB OVR69, varsta 23/34, aceeasi taxa 17.700 EUR si acelasi salariu propus 35 EUR/30 zile; CAN OVR81, varsta 23/34, taxa 21.300 EUR si salariu 41 EUR. Valoarea si salariul propus sunt calculate din OVR, nu direct din varsta sau potential. Acesta este un punct de pornire pentru R24.10.5: testarea preturilor, varstei, dezvoltarii, salariilor, accesibilitatii si echilibrului multianual. Nu s-au modificat formulele de pret/dezvoltare sau salariile/contractele active in acest increment; nu este o concluzie de echilibru economic universal. Modelul de crestere a atributelor, potentialul si pensionarea sunt intacte; nu au fost recalibrate.

## Verificari proportionale

- Static 4/4 pe pachetul runtime final: pornire, resurse, sintaxa, hash-uri cache. Node v22.16.0. Nu s-a rulat suita motorului din nou, fiind neschimbat, nici simulari multianuale ori migrari istorice.
- Chromium izolat 5/5 grupe, zero erori de pagina. Date sintetice AND: numar lot/atribute reale, filtre, sortari, antrenament individual cu detalii deschise; oferte/fee/salariu/imbunatatire comparate cu motorul, fara scrieri la navigare; draft de trei sezoane pastrat la selectii si watchlist, raport real datat si refuz duplicat; semnare libera in lot 19, aceeasi stare ca executarea exacta a comenzii motorului, contract pana la S3, protectie revanzare si acces la imprumuturi de iesire, sloturi 2/3 intacte. Opt teme la 390px pe ambele sectiuni, 320px si desktop EN tema Minimalist. Au fost facute ajustari de compactare dupa inspectarea capturilor; rerularea finala trece toate cinci grupele. Harness cu asset-uri injectate, stocare simulata, nu PWA reala/dispozitiv fizic. Capturile sunt din interfata functionala, nu mockup-uri.
- Comparatie de continut a arhivei de baza: 33 fisiere JS in `js/` exceptand `r23-manager-ui.js` au ramas identice. Singurele schimbari runtime sunt UI JS/CSS, versiunea resurselor din index/start/manifest si inventarul service worker. Formatul `mf-r24.8.3`, revizia de meci 2, economia, contractele AI, sanctiunile si cheile de salvare raman neschimbate. Nicio migratie.

Reproducere, numai verificari relevante:

```sh
npm run check:static
npm run test:browser
node scripts/check-r24104-market-snapshot.mjs /tmp/market-snapshot.json
```

Next R24.10.5 - Economic Calibration, apoi Career & Football World si Performance & Final Polish. Nu publica fara acord explicit. Advanced ramane in asteptare. Cele doua puncte de aprobare Basic ale proprietarului nu se extind.
