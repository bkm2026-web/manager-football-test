# BAL-04 · Campionatele reale și simularea

BAL-04 adaugă repere istorice la [măsurătorile BAL-03](bal-03.md). Motorul, interfața și salvările rămân la fel. Un profil descrie distribuția titlurilor într-o perioadă. Nu acordă un calificativ jocului și nu impune cine trebuie să câștige.

## Rulare

- `npm run bal:history` afișează toate cele 174 de divizii din catalog. Semnul „—” indică date indisponibile.
- `npm run bal:balance:quick -- --json ../romania.json` compară două cariere de zece sezoane cu istoricul țării.
- `node scripts/bal-balance.mjs --country ENG --seeds 7 --seasons 25` compară S1–10 și S16–25. Tabelul BAL-03 rămâne cumulativ.

În JSON, fiecare element din `summary[].checkpoints[].divisions` primește câmpul `historical`. Acesta conține `real` și `simulated`, fiecare cu `champions` și `matches`. Ratele sunt fracții. Un câmp `null` înseamnă că lipsește reperul, că perioada este prea scurtă sau că acel indicator nu se aplică. Comparația privește ultimele zece sezoane încheiate din aceeași divizie, indiferent de promovările managerului. Un parcurs cu erori trebuie verificat înainte de interpretare.

## Titlurile

[Seriile și sursele individuale](../scripts/data/bal-titles.json) sunt transcrise din [listele RSSSF](https://www.rsssf.org/country.html#champ) pentru prima divizie a celor 79 de țări. Am folosit zece cicluri până în 2025, de regulă 2015/16–2024/25 sau 2016–2025. O literă identifică același club doar în țara respectivă, în ordinea primei apariții. Virgula separă ciclurile. Mai multe litere în aceeași poziție păstrează mai multe titluri. Semnul `-` marchează o ediție fără campioană, iar `?` o perioadă fără istoric comparabil.

- România are Astra, Viitorul, CFR Cluj de cinci ori, Farul și FCSB de două ori. RSSSF contabilizează Viitorul și Farul separat. Am grupat redenumirile aceluiași club, inclusiv Saburtalo și Iberia 1999, Lae și Toti City, Shanghai SIPG și Port.
- În Mexic, Honduras și Costa Rica am grupat cele două turnee pe sezon. În Columbia, Chile și Argentina le-am grupat pe an competițional. Chile începe cu cele două titluri din 2016. Argentina include cele trei titluri listate în 2025, inclusiv clasamentul anual. Un turneu anulat nu adaugă un câștigător.
- În Georgia și Uruguay începem cu ediția de tranziție din 2016. Pentru Moldova includem ambele ediții încheiate în 2017. Pentru Insulele Solomon pornim cu Marist în 2016. În Noua Zeelandă am păstrat campioana din 2020/21 și am omis turneul suplimentar anulat în 2021. Belarus 2022 rămâne vacant după retragerea titlului.
- Pentru SUA și Australia am folosit câștigătoarele finalelor. În Canada, Canadian Premier League are doar șapte ediții în interval, din 2019. Raportăm titlurile separat, fără profil. Cupa Canadei nu completează anii lipsă.

### Cum se citește profilul

Alegem două titluri diferite din perioadă. Cât de des aparțin aceluiași club? Pentru fiecare club cu `k` titluri adunăm `k × (k − 1)` și împărțim suma la `N × (N − 1)`, unde `N` este numărul titlurilor acordate. În România sunt 11 perechi cu aceeași campioană din 45 posibile, adică 24,44%. Ordinea anilor nu schimbă acest indicator. Seria consecutivă rămâne un indicator BAL-03 separat.

Am ales împărțirea în treimi a celor 78 de valori istorice, cu o singură observație pentru fiecare țară. Limitele sunt valorile de pe pozițiile 26 și 52 în ordine crescătoare. Egalitățile rămân în aceeași grupă. Calculele folosesc valorile nerotunjite.

| Profil | Concentrarea titlurilor | Țări | Exemplu |
|---|---:|---:|---|
| Echilibrat | până la 24,44% inclusiv | 26 | România |
| Competitiv | peste prima limită și până la 35,56% inclusiv | 27 | Anglia |
| Dominant | peste a doua limită | 25 | Germania |

Aceste grupe sunt relative la eșantion. România și Anglia sunt chiar la limite. Un singur titlu poate schimba grupa. Numărul cluburilor, turneele multiple și regulile de play-off diferă între țări. Pentru decizii, citește și numărul de campioane, titlurile liderului și frecvențele brute.

## Goluri și egaluri

[Agregatele anuale](../scripts/data/bal-results.json) acoperă 120.880 de meciuri contabilizate în 37 de divizii din 27 de țări. Fiecare serie are un cod de sursă și zece triplete în ordinea meciuri, goluri, egaluri. Împărțim totalul golurilor și al egalurilor la suma meciurilor. O divizie fără date nu împrumută valorile altei ligi.

- [Football-Data.co.uk](https://www.football-data.co.uk/data.php) oferă 117.818 rezultate în 36 de divizii. Folosim scorurile finale din fișierele ligilor, inclusiv fazele prezente în sursă. Unele ediții sunt scurtate, iar acoperirea barajelor diferă.
- [RSSSF România](https://www.rsssf.org/tablesr/roem2025.html#liga2) oferă încă 3.062 de partide contabilizate în tabelele Ligii 2. Adunăm faza regulată, grupele de promovare și cele de menținere o singură dată. În 2015/16 includem ambele serii. Respectăm rezultatele anulate sau acordate administrativ din clasamente. Excludem barajele eliminatorii. Echipele primesc același meci și aceeași remiză în ambele rânduri, deci înjumătățim aceste totaluri. Golurile marcate trebuie să coincidă cu cele primite.
- În România, Liga 1 are 2.942 de rezultate, 2,39 goluri pe meci și 27,80% remize. Liga 2 are 2,62 goluri pe meci și 23,25% remize. Ligile 3 și 4 rămân fără reper. Nicio ligă secundă nu primește profilul de titluri al primei ligi.

### Reproducerea datelor

Rulările obișnuite sunt offline. Pentru audit, [importatorul Python](../scripts/bal-import.py) folosește biblioteca standard și fișiere descărcate separat. Codurile se găsesc în `EURO` și `EXTRA`.

| URL | Fișier local | Interval |
|---|---|---|
| `https://football-data.co.uk/mmz4281/1516/E0.csv` | `1516-E0.csv` | fiecare cod EURO, de la 1516 la 2425 |
| `https://football-data.co.uk/new/ROU.csv` | `ROU.csv` | fiecare cod EXTRA, an final 2016–2025 |
| `https://www.rsssf.org/tablesr/roem2025.html` | `roem2025.html` | 2016–2025 |

```sh
python3 scripts/bal-import.py ../surse > ../rezultate.json
diff -u scripts/data/bal-results.json ../rezultate.json
node tests/free-bal04.test.mjs
```

Arhivele publice pot fi corectate ulterior. Verifică diferențele înainte de înlocuire. Pentru titluri, compară manual fiecare secvență cu pagina indicată lângă ea.

## Ce merită investigat

În cele două cariere românești arhivate la `0e52e7e`, fiecare cu 50 de sezoane, șapte cluburi au luat titlul în S1–10. În S41–50 au mai câștigat doar două, iar liderul a luat 9, respectiv 8 titluri. Media golurilor a ajuns la 2,91 și 3,07. Cele două simulări nu stabilesc cauza. În BAL-05 trebuie urmărite în paralel bugetele, costurile și rezervele liderilor și rivalilor. Datele de aici nu validează praguri economice.
