# EVO-01b · Generațiile rivalelor

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/) · [Compară trei versiuni](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#evo-01b) · [Planul EVO](mfw-rpg-roadmap.md#evoluția-mfw)

În [EVO-01](evo-01.md), 61 din 624 de campionate străine au avut o serie de cel puțin zece titluri consecutive. În străinătate, lotul se schimba, dar valoarea inițială a clubului rămânea baza de recrutare chiar și după promovare. Un club fondat în D2 putea petrece zece ani în D1 cu aceeași limitare.

## Ce se întâmplă într-o carieră nouă

Din sezonul 2, celelalte cluburi din D1 recrutează dintr-o generație locală care se schimbă la patru sezoane. Dacă o echipă promovează, poate aduce în timp jucători mai competitivi. La retrogradare, păstrează jucătorii formați și revine la regulile de recrutare ale ligii inferioare. În joc poți urmări loturile din clasament și istoricul campioanelor din Palmares. Ai în continuare controlul academiei și al transferurilor proprii.

- **La recrutare**, baza este media ponderată a valorii inițiale a clubului (35%) și a mediei de referință a D1 din țară (65%). O variație între −7 și +7 depinde de carieră, club și generație. Aceste valori sunt parametri de test. Generațiile acoperă S2–S5, S6–S9 și așa mai departe. Jucătorii unui lot își păstrează atributele la trecerea dintre generații, cu evoluția obișnuită a fiecăruia.
- **În țara managerului**, regula se aplică noilor juniori ai cluburilor rivale din D1. Păstrăm pragul de recrutare câștigat prin promovare acolo unde BAL-17b acordă un spor. Juniorii ajung la seniori prin mecanismul existent de promovare.
- **În campionatele străine**, componența D1 rezultă din promovările și retrogradările anului precedent. Pe lângă retragerile naturale, un club de D1 poate înlocui în fiecare an cel mult un veteran de 29–35 de ani, cel cu cea mai mică valoare dintre cei eligibili. În celelalte ligi se păstrează ritmul de o dată la trei sezoane. Istoricul diviziilor face parte din cheia folosită pentru refolosirea loturilor calculate.
- **Scorurile** se calculează în continuare cu motorul anterior. Recrutarea nu citește seria de titluri sau poziția managerului. Identitatea jucătorilor, calificările, transferurile și adversarii pot evolua diferit în timp.
- **Salvările** primesc marcajul opțional `rivalIntakeVersion: 1` doar la fondare în interfața actualizată. Salvările fără marcaj continuă cu regulile proprii, inclusiv la import și repornire. Pentru comparație cu EVO-01 poți folosi un slot liber.

## Verificarea pe termen lung

Am comparat aceleași opt starturi BAL-21 din România, Brazilia, Gibraltar, San Marino, Canada, Maroc, Japonia și Noua Zeelandă. Fiecare carieră a folosit delegarea sportivă timp de 20 de sezoane. Arhivele EVO-01 provin din măsurarea precedentă. Fiecare start simulează alte 78 de țări în fundal. Analiza separă cele 624 de campionate străine de țara managerului.

**Mai multe campioane, dar o primă ligă mai greu de păstrat.** Pentru seriile de titluri folosim toate cele 12.480 de ediții ale ligilor străine. Pentru promovări și comparații cu anul anterior folosim doar S2–S20.

| Indicator | EVO-01 | EVO-01b |
| --- | ---: | ---: |
| Campioane distincte pe campionat în 20 de sezoane | 3,96 | 5,38 |
| Campionate în care același club a luat cel puțin 10 titluri, consecutive sau nu | 473 | 273 |
| Campionate cu o serie de cel puțin 5 titluri | 370 | 291 |
| Campionate cu o serie de cel puțin 10 titluri | 61 | 40 |
| Campionate cu o singură campioană în 20 de ani | 1 | 1 |
| Ediții cu maximum 3 puncte între primele două | 4.303 (34,5%) | 4.567 (36,6%) |
| Titluri apărate, din 11.856 | 5.546 (46,8%) | 4.791 (40,4%) |
| Campioane de pe locurile 3–10, excluzând rivalele consacrate | 2.474 (20,9%) | 3.618 (30,5%) |
| Campioane de pe locurile 11–20, excluzând rivalele consacrate | 11 (0,1%) | 152 (1,3%) |

În EVO-01b, FC Bardzrashen a câștigat toate cele 20 de titluri în Armenia în cariera începută în Noua Zeelandă. În cariera din România, FC Lloqan a promovat și a câștigat imediat titlul în Kosovo, în sezonul 20. Asemenea rezultate rămân posibile.

### Ce se întâmplă cu nou-promovatele

Numărăm fiecare promovare din D2, inclusiv revenirea aceluiași club. Menținerea înseamnă o clasare pe locurile 1–18 la finalul primului sezon după promovare. Separăm cluburile după divizia în care au început cariera.

| Originea clubului | Mențineri EVO-01 | Mențineri EVO-01b |
| --- | ---: | ---: |
| A pornit sub D1 | 8.495 din 17.456 (48,7%) | 6.571 din 17.080 (38,5%) |
| A pornit în D1 și a revenit | 3.969 din 6.256 (63,4%) | 3.382 din 6.632 (51,0%) |
| Toate promovările | 12.464 din 23.712 (52,6%) | 9.953 din 23.712 (42,0%) |

Scăderea apare în ambele grupuri. Recrutarea îmbunătățită acționează treptat și poate ajuta și adversarii care au deja mai multe sezoane în D1. Pentru următoarea probă trebuie măsurată diferența dintre generațiile recrutate și jucătorii care intră efectiv în primul 11, pe aceleași loturi de la promovare.

### Clubul fondat și cupele

În EVO-01b șase dintre cele opt cluburi fondate au atins D1 în 20 de sezoane, față de șapte anterior. În România și Japonia clubul nu a ajuns în D1 în acest interval. În Maroc a urcat în D1 în S18. În San Marino seria de 13 titluri consecutive a rămas. Numărul de ediții cu managerul în D1 a scăzut de la 63 la 51. Un singur start pe țară nu permite concluzii despre ritmul normal de promovare sau despre o strategie optimă.

După clasificarea BAL-21 a ligilor, favoritele au luat 777 din 960 de cupe continentale principale (înainte 750) și 29 din 40 de Mondiale ale Cluburilor (înainte 27). Formula meciurilor a rămas aceeași, însă loturile și calificările pot fi diferite.

**Decizie pentru Test.** Păstrăm evaluarea separată de producție. Surprizele moderate depășesc reperul de 10%, cele din jumătatea inferioară rămân sub cel de 5%, iar nou-promovatele rezistă mai greu. Următoarea verificare trebuie să țină cont de aceste trei rezultate simultan. Reperele nu produc cote de victorii.

## Probe și reproducere

Pentru simulările lungi, comenzile obișnuite ale jocului rulează cu validarea completă la trecerea dintre sezoane. Am urmărit concordanța dintre clasamente și componența D1 folosită la recrutare. Pentru fiecare dintre cele 100 de cluburi din fiecare țară străină verificăm prezența în D1 din S2 până în S20. Datele nu impun rezultate jocului.

Verificarea a acoperit 1.185.600 de participări sau absențe din D1 (624 × 100 × 19). În Chromium offline, două exporturi la începutul S21 au păstrat profilurile EVO-01 și EVO-01b, inclusiv cele 38 de etape ale D1 din Anglia în S20. În fiecare dintre cele două exporturi, 40 de clasamente arhivate și opt clasamente curente au fost identice după reîncărcare. Exporturile anterioare S8, S16 și S28 au păstrat progresul și aceleași rezultate la comparația cu motorul anterior. QA-01 a verificat transferul prin fișier între două profiluri Chromium. Sincronizarea Drive pe dispozitive fizice rămâne separată.

**Teste automate.** `npm test` a trecut. Verificarea statică a acoperit toate cele patru grupuri, motorul corespunde surselor și au trecut 178 de teste Basic și 88 Free. Cele opt verificări EVO-01 și EVO-01b au trecut și separat.

**Tactici.** `npm run bal:depth:quick` a rulat înainte și după pe 15 variante, patru starturi și două stadii de carieră. În ambele cazuri au fost atinse patru din cinci repere. Înainte, atacul total (−13,0 puncte), 4-4-2 (−9,0) și 4-5-1 (−8,9) coborau sub pragul de −8 față de bază. După schimbare, apărarea totală a câștigat 4,5 puncte peste bază, peste limita orientativă de 3. Adaptarea la adversar a câștigat 5,8 puncte față de cel mai bun plan fix, comparativ cu 7,0 înainte. În primul start, scenariul matur a trecut din S6 cu patru adversari mai slabi în S5 cu zece. O comparație cu adversari diferiți nu poate izola efectul tacticii.

```sh
work=$(mktemp -d)
EVO_01=1 npm run bal:21 -- "$work/old"
EVO_01B=1 npm run bal:21 -- "$work/new"
npm run bal:21:report -- "$work/old" "$work/before.json"
npm run bal:21:report -- "$work/new" "$work/after.json"
node scripts/evo-01-report.mjs "$work/before.json" "$work/after.json" "$work/evo-01b.csv" "$work/old" "$work/new"
cmp "$work/evo-01b.csv" docs/evo-01b.csv
EVO_01=1 npm run bal:depth:quick
npm run bal:depth:quick
node --test --test-isolation=none tests/free-evo01b.test.mjs tests/free-evo01.test.mjs
npm test
```

[Date pe țări](evo-01b.csv) · Coloanele cu sufixul `Old` corespund EVO-01. Cele trei rânduri inițiale separă ligile străine, prima ligă internă cu managerul în D2–D5 și prima ligă internă cu managerul în D1. Rândurile pe țări combină aceste situații.
