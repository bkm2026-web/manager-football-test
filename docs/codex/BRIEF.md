# Brief pentru Codex · redesign „Nocturnă de stadion”

Scop: interfața jocului să arate și să funcționeze ca ecranele de referință din `docs/codex/screens/`, pe mobil (390 px) și desktop (1440 px), în modurile întunecat și luminos. Tokenii, fonturile și fazele sunt în `docs/design.md`.

Respectă `AGENTS.md` în tot: interfață în română, câte un PR pentru fiecare fază, fără schimbări la cheile de salvare, la ID-uri sau la `index1.0.html`, fără dependențe noi, fără fonturi sau resurse încărcate din rețea.

## Referințe

| Fișier | Ce arată |
| --- | --- |
| `screens/Main.png` | Mobil · Centrul de comandă |
| `screens/Mobil-Meci-live.png` | Mobil · Meci live |
| `screens/Mobil-Echipa.png` | Mobil · Echipa (primul 11) |
| `screens/Mobil-Clasament.png` | Mobil · Competiții, clasament |
| `screens/Mobil-Club.png` | Mobil · Club și finanțe |
| `screens/Mobil-Facilitati.png` | Mobil · Facilități (pagina derulată) |
| `screens/Desktop-Centru.png` | Desktop · Centrul de comandă |
| `screens/Desktop-Echipa.png` | Desktop · Echipa |
| `screens/Desktop-Facilitati.png` | Desktop · Facilități |

`reference-html/` conține aceleași ecrane ca HTML static. Sunt machete, nu cod de copiat: folosește-le pentru structură, ierarhie și text. Capturile sunt randate cu fonturi de rezervă, deci spațierea poate diferi puțin. Datele din machete (jucători, scoruri, bani) sunt exemple; în joc vin din stare.

## Reguli de design (pentru toate fazele)

- Un singur element cu accent (`--st-accent`) pe ecran: acțiunea principală. Restul butoanelor sunt contur (`.btn.ghost`).
- Cifrele și titlurile cu `--st-display`; textul cu `--st-text`.
- Ținte de atingere de minimum 44 px; contrast ≥ 4,5:1 pentru text în ambele moduri; focus vizibil la tastatură.
- Rezultatele (V, E, Î), zonele și stările se disting și prin formă sau text, nu doar prin culoare.
- Text scurt, la persoana a doua, în română; acțiunile spun exact ce fac („Joacă etapa 5”, „Extinde stadionul”).
- Fără emoji ca iconițe; iconițele sunt SVG de contur, ca cele existente.

## Faze (câte un PR, în ordine)

### DES-00 · Tema
Dacă tema 2.9.5 nu e deja în `main`, aplic-o întâi: `git apply patches/tema-stadion.diff`. Doar CSS.

### DES-01 · Navigare pe mobil
- Bara de jos: 5 taburi, în ordinea Meci, Echipă (fostul Lot), Piață, Competiții (fostul Ligi), Club. Rutele și cheile `data-tab` rămân `meci`, `lot`, `piata`, `liga`, `club`; se schimbă doar etichetele.
- Mesaje și Ghid trec în antet, ca butoane-iconiță de 44 px, cu `aria-label`. Mesaje păstrează insigna cu numărul necitit.
- Bara „Intră în meci” rămâne o singură bară. Pe ecranul Meci, unde cardul meciului are deja butonul principal, bara nu se mai afișează.
- Desktop: bara laterală păstrează toate secțiunile, inclusiv Mesaje și Ghid.
- Acceptare: nicio secțiune inaccesibilă; testele de browser existente actualizate pentru etichete noi.

### DES-02 · Centrul de comandă
- Cardul meciului (vezi `Main.png`, `Desktop-Centru.png`): competiția și etapa, cele două embleme, forma ultimelor meciuri, comparația atac și apărare din datele folosite deja în ecranul Pregătire, formația și familiaritatea, butonul principal „Joacă etapa N” (aceeași acțiune ca `play`) și butonul secundar „Simulează”.
- „Înainte de meci”: o listă de 0–4 rânduri, generată din situații reale: sponsor nesemnat, contracte care expiră (din asistentul existent), accidentați și suspendați, ofertă de transfer primită. Fiecare rând deschide ecranul potrivit. Fără rânduri, lista nu apare.
- Poziția în clasament: un rând (locul, punctele, linkul spre clasament).
- Cartonașele de acces la secțiuni rămân accesibile, dar sub conținutul de mai sus și mai compacte.
- Desktop: două coloane (meciul și „Înainte de meci” în stânga; clasament scurt, ultimul meci și conducerea în dreapta).
- Acceptare: primul meci se poate porni dintr-o atingere din acest ecran; lista „Înainte de meci” are test pentru fiecare tip de rând.

### DES-03 · Echipa
- Primul 11 desenat pe teren, pe formația curentă, cu ratingul și numele scurt pe fiecare jucător (vezi `Mobil-Echipa.png`, `Desktop-Echipa.png`).
- Comutatorul „Aleg eu / Alege stafful” înlocuiește „Manual / Automat” (aceeași stare: `club.manual`).
- Jucătorul în afara postului: contur punctat și post marcat „adaptat”; postul fixat din Tactică: pioneză. Datele vin din `bestXI()` / `arrange22()` (`off`, `slot`, `position`) și din `slotConfig22`.
- Atingerea unui jucător de pe teren deschide fișa lui; selectarea titularilor rămâne în Lot.
- Rezerve sub teren pe mobil; pe desktop, tabelele „Titulari” și „Rezerve” în dreapta.
- Acceptare: `tests/lineup.test.mjs` rămâne verde; terenul afișează exact jucătorii și posturile din `bestXI()`.

### DES-04 · Meci live
- Un singur ecran pe 390 × 844, fără derulare: tabela de marcaj (echipe, scor, minut, progres), terenul, controalele `live23advance` (+1′, +5′, +15′) și `live23auto`, statisticile (goluri așteptate, șuturi, posesie), ultimele 3 faze, apoi Tactică, Schimbări (cu numărul rămas), Analiză și „Simulează restul meciului”.
- Acțiunile existente `live23*` și confirmarea pentru „Simulează restul meciului” rămân neschimbate.
- Acceptare: niciun control live pierdut; la 390 × 844 controalele sunt vizibile fără derulare.

### DES-05 · Clasament
- Rândul clubului tău în accent; pătrat plin pentru locurile de promovare directă, după regulile ligii (nu valori fixe); o linie punctată cu eticheta obiectivului conducerii, când obiectivul e o poziție.
- Pe mobil: coloanele #, Echipa, M, P; restul rămân pe desktop.
- Acceptare: zonele provin din aceleași reguli ca promovarea din motor; testat pe Liga 1 și Liga 2.

### DES-06 · Club și finanțe
- Ecranul Club: conducerea (încredere și obiectiv), „Bani pe un an” (venituri recurente, salarii, bara salarii/venituri cu limita fair-play de 70%, rezerva, soldul estimat) și secțiunile clubului ca listă, cu un punct de accent doar pentru ce cere o acțiune (ex. sponsor nesemnat).
- Cifrele din funcțiile existente (`payrollRule176`, `account176`, prognoza).
- Acceptare: nicio cifră nouă calculată în interfață; aceleași valori ca în Finanțe.

### DES-07 · Facilități
- Stadionul ca element principal: capacitatea, ocuparea estimată, un desen al stadionului văzut de sus cu următoarea extindere marcată, costul, durata, costul în plus pe etapă și butonul principal „Extinde stadionul”.
- Celelalte facilități pe grupele existente (Pregătire și dezvoltare; Stadion și comerț), ca rânduri pe mobil și cartonașe pe desktop: nivelul ca 5 trepte, beneficiul următorului nivel, cost, durată, cost pe etapă, „Modernizează”. Lucrările în curs arată progresul.
- Proiecte strategice blocate cu condiția reală de deblocare.
- Datele din `facilitySpecs()`, `state.projects`, `expectedAttendance()`; acțiunile `project` neschimbate.
- Acceptare: aceleași costuri și condiții ca acum; butoanele dezactivate au motivul afișat.

### DES-08 · Fonturi incluse
- Big Shoulders și Barlow (licență OFL) în `fonts/`, cu `OFL.txt`; `@font-face` cu `url()` după `local()`; fișierele adăugate în `pwaAssets`.
- Acceptare: pornire offline cu fonturile corecte; testele PWA verzi.

## La fiecare PR

1. Release ID nou în `index.html`, `start.html`, `manifest.webmanifest` și `tests/browser.test.mjs`, apoi `npm run pwa:generate`.
2. Intrare în `CHANGELOG.md` și, dacă se schimbă un comportament, în documentația din `docs/`.
3. `npm test` verde, inclusiv `save-compatibility` și `test:browser`.
4. Capturi la 390 × 844 (întunecat și luminos) și la 1440 × 900 pentru ecranele atinse, atașate în PR.
5. Verificare: 0 depășiri orizontale la 360, 390, 430, 1366 și 1920 px; fără erori în consolă.
