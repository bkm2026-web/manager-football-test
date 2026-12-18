# MGMT-19 – Pregătirea seniorilor AI între meciuri

În cele **46 de sezoane comune din prima ligă**, ritmul mediu al titularilor AI a ajuns de la 70 la 95,71. Titularii managerului au avut 96,17. Managerul delegat a câștigat 25 de campionate în loc de 35, iar punctajul lui a scăzut de la 2,43 la 2,08 pe meci, în 1.288 de partide pe versiune.

Efectul diferă mult între țări. În România managerul nu a mai câștigat niciun titlu în cele zece sezoane observate, dar în Canada a păstrat nouă din zece. Nu aș aplica un bonus suplimentar tuturor adversarilor. Pentru MGMT-20 aș măsura dezvoltarea seniorilor AI în funcție de vârstă, minute și potențial, cu atenție la România și Brazilia.

## Rezultatele managerului

| Eșantion | Sezoane înainte / după | Puncte înainte / după | Titluri înainte / după |
|---|---:|---:|---:|
| Aceeași carieră și același an în D1 | 46 / 46 | 3.124 / 2.685 | 35 / 25 |
| Toate participările în D1 | 48 / 46 | 3.247 / 2.685 | 35 / 25 |
| Toate eșaloanele | 60 / 60 | 3.717 / 3.203 | 35 / 25 |

Sunt câte 13.360 de partide de ligă pe versiune, dintre care 1.660 ale managerului. Promovările managerului au trecut de la două la trei, iar retrogradările de la una la trei. Cele două participări în D1 care apar doar în versiunea veche sunt în Brazilia. Chiar și în aceeași divizie se pot schimba adversarii, transferurile și bugetele.

| Țară | Titluri / participări în D1 înainte | Titluri / participări în D1 după |
|---|---:|---:|
| România | 5 / 10 | 0 / 10 |
| Brazilia | 2 / 8 | 0 / 6 |
| Canada | 9 / 10 | 9 / 10 |
| Japonia | 10 / 10 | 8 / 10 |
| Danemarca | 9 / 10 | 8 / 10 |
| Anglia | Fără participări | Fără participări |

## Verificarea pregătirii în sezoanele comune din D1

| Indicator | AI înainte | AI după | Manager înainte | Manager după |
|---|---:|---:|---:|---:|
| Ritmul titularilor | 70,00 | 95,71 | 96,14 | 96,17 |
| Ritmul rezervelor | 70,00 | 78,81 | 94,24 | 94,24 |
| Încărcarea titularilor | 2,41 | 4,69 | 9,23 | 9,16 |
| Energia titularilor | 95,18 | 95,19 | 98,62 | 98,62 |
| OVR al titularilor | 81,74 | 81,65 | 84,99 | 84,81 |
| Accidentări la 100 de participări ale unei echipe | 21,06 | 20,25 | 22,67 | 22,05 |

În noua versiune, o singură titularizare AI din 217.272 a început cu încărcare de cel puțin 70, față de 78 din 14.168 la manager. Merită investigat dacă recuperarea AI e prea generoasă. Nu putem deduce din aceste rezultate că riscul de accidentare s-a redus în general.

Creșterea medie a OVR în timpul sezonului a rămas zero la AI în fiecare grupă de vârstă. La manager s-au înregistrat +3,55 la maximum 23 de ani, +0,12 între 24 și 29 de ani și +0,98 la minimum 30 de ani. Comparația include doar jucătorii din lotul aceluiași club la prima și ultima partidă de ligă. Evoluția dintre sezoane este exclusă.

### Costul simulării

În această rulare, timpul mediu observat pe sezon a fost 50,6 s înainte și 54,1 s după. Procesele au rulat în paralel, cu încărcare variabilă, inclusiv în timpul testelor. Două procese din Brazilia au fost oprite de sistem și reluate după verificarea salvării S14. Timpii includ instrumentarea și nu izolează costul funcției noi pe telefon. Cel mai mare profil AI agregat observat a ocupat 38.612 octeți JSON înainte de compresie.

## Ce s-a schimbat în joc

Pentru carierele cu economia globală și calendarul curent (versiunea 5), cluburile AI interne păstrează ritmul și încărcarea seniorilor între partidele simulate individual. [Pregătirea](../js/r24-squad.js) folosește profilul de la start și diferența de minute din competiția respectivă, inclusiv în cupe. Nu se însumează din nou minutele din meciurile anterioare.

- Primul meci fără istoric pornește cu ritm 70 și încărcare estimată din energie. Un jucător care a jucat cel puțin 45 de minute primește 5 puncte de ritm, cel care a prins 1–44 de minute primește 2, iar rezerva nefolosită pierde 2. La încărcare se adaugă minutele împărțite la 6, rotunjite. Limitele sunt 0 și 100.
- Până la următorul meci se aplică programul Medium celor care au jucat și Basic celor nefolosiți. La încărcare de cel puțin 70 sau energie sub 55 se aplică recuperarea. Zilele de accidentare reduc ritmul și încărcarea. Evoluția se calculează când este nevoie, fără scrieri la previzualizare. O etapă liberă nu se contabilizează drept meci pe bancă.
- Identitatea jucătorului se păstrează când se mută între cluburi AI interne. Ieșirile din acest grup elimină profilul. La trecerea între sezoane se șterg înregistrările anului încheiat înainte de Supercupă. Într-o salvare veche primul meci folosește profilul disponibil, fără rescrierea trecutului.

Cluburile străine proiectate, diviziile simulate statistic și U20 păstrează regulile anterioare. Coeficienții motorului, recuperarea energiei, dezvoltarea atributelor, moralul, coeziunea și regulile pieței nu s-au modificat. Nu s-au adăugat comenzi.

### Blocaj la închiderea unui sezon cu șase trofee

În Danemarca, seria 42, în sezonul 12, managerul a câștigat campionatul, Supercupa Națională, Cupa Națională, Liga de Elită, Supercupa Europei și Intercontinentala. Registrul clubului respingea orice total peste cinci. Am reprodus eroarea, am permis până la șapte trofee inclusiv în anii cu Mondialul Cluburilor și am păstrat verificarea fiecărui total față de clasament și cupele arhivate. Am reluat aceeași comandă de schimbare a sezonului și am verificat că toate cele șase succese rămân în salvarea sezonului 13.

## Metodă și reproducere

Două versiuni, 12 cariere pe versiune și cinci sezoane complete pe carieră. Fiecare pereche pornește de la aceeași salvare de la sfârșitul S10 din [MGMT-17](mgmt17-global-market.md). Varianta de referință reproduce octet cu octet toate cele 60 de salvări istorice. În varianta nouă fiecare scor influențează normal parcursul ulterior. În ambele, scriptul verifică la fiecare pas delegarea echipei, antrenamentului, academiei, contractelor, transferurilor și listării rezervelor. Meciurile managerului rulează cu asistentul automat.

Statisticile includ campionatul activ. Observațiile de la start folosesc componența și energia inițială din jurnalul meciului. Fiecare titularizare are aceeași pondere. Rezervele includ toți jucătorii din lotul de meci în afara primului 11. Accidentările sunt evenimente raportate la 100 de participări ale unei echipe, inclusiv meciurile AI–AI. Cupele afectează cariera și pregătirea, însă nu intră în cifrele ligii. Două serii pe țară nu justifică o concluzie despre dificultatea tuturor carierelor.

Cu Node.js 24, pornește din rădăcina proiectului. Directorul de referință conține fișierele JS din [MGMT-17](https://github.com/bkm2026-web/manager-football-test/commit/69293bf9337e6da72d5cb77b41eb7f55f31c8ea2). Păstrează directoarele de lucru în afara proiectului. Fiecare proces observă o singură carieră. Pentru reluarea unei rulări întrerupte cu aceeași versiune, adaugă `--resume` la sfârșitul comenzii de simulare. Comanda verifică amprentele salvărilor deja încheiate.

```sh
for country in BRA CAN DEN ENG JPN ROU; do
  for seed in 42 123; do
    key="${country}${seed}"
    node scripts/trace-mgmt19.cjs ../mgmt17 ../mfw17 ../before "$key" reference
    node scripts/trace-mgmt19.cjs . ../mfw17 ../after "$key"
  done
done
node scripts/audit-mgmt19.mjs ../before ../after --timing > ../results19.json
cmp ../results19.json docs/mgmt19-results.json
```

[Rezultate pe sezon și amprente](mgmt19-results.json) · [Auditul anterior](mgmt18-efficiency.md)
