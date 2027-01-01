# R24.7D.3 — Addendum acceptanță Market, Contracts & Eligibility

Completează matricea `r247-acceptance.md` și addendumurile R24.7B/C/D/D.2. Nu redefinește Basic 1.2. D = demonstrat în scope, P = parțial, N = nevalidat; nu acceptanță de produs.

| Criteriu | Stare reținută | Dovezi noi și limite |
|---|---|---|
| B02/B03/B09/B41/B43 | D | 1.966 comenzi identice byte cu R24.7D.2 fără opt-in în 24 trasee; query de piață fără mutație/RNG, respingere quote expirat, retry după scriere eșuată și replay, paritate Node/Chromium pentru două tipuri de tranzacții. Nu deduplicare distribuită. |
| B05/B25/B26 | P | Sancțiunile neexecutate rămân pe competiție pentru jucătorii păstrați la club; 37 prezențe la checkpoint-uri de rollover în 25 sezoane cu opt-in (nu jucători unici), fixture controlat suspendare ligă, selecție și executare la primul meci al clubului. Accidentările expiră după calendar. Excepție explicită: restricțiile jucătorilor mutați la revenirea împrumuturilor se resetează ca înainte, pentru a evita blocarea lotului; plafon un incident/post, fără acumulare galbene, reguli generice configurabile și registru separat de înscriere. |
| B06/B07 | P/D | Durata 1–3 sezoane pentru noile semnări permanente, salariu explicit și scadență în jurnal. Expirare și înlocuire existentă, reînnoire și salariu comun. Nu renegociere detaliată, precontract, clauze, registru complet al reînnoirilor sau antrenament atribute în cupe. |
| B08/B24/B31 | P/D/D | Împrumut unilateral de intrare: 28 în 15 sezoane active, reveniri, taxă, salariu și proprietate temporară reconciliate; 2 împrumuturi reciproce, 9 cumpărări, 45 semnări libere și 28 vânzări în toate cele 25 sezoane cu opt-in. Acoperirea permanentă pe post rămâne obligatorie; fără împrumut unilateral de ieșire, prelungire anticipată sau recall. Înlocuitor temporar AI din pool, nu contract AI complet. |
| B11/B12/B32/B33 | P | 50 schimburi AI-AI în 25 sezoane cu opt-in, registru și fonduri reconciliate; numai divizia activă, fără piață globală/contracte AI persistente, conturi operaționale sau simulare completă a ligilor inactive. |
| B13 | D | Prețurile, rezerva 1.500 EUR și registrul financiar unic neschimbate; total transferuri AI și manager reconciliat la fiecare checkpoint. |
| B14/B16/B27/B40 | P | Două perechi A/B × 5 sezoane cu aceeași politică de semnare/revânzare, seed și ediție sportivă. Sold final AND 197.131→155.490 EUR, GIB 188.354→136.599 EUR; vânzări 12→5 și 12→4. Ediția nouă diferă și prin durate și sancțiuni, nu izolare cauzală a unui parametru. Excedentul rămâne, pot exista exploatări prin alte strategii. Nicio recalibrare a kernel-ului sau veniturilor/costurilor fixe. |
| B17/B18/B21/B38/B46 | P | Format `mf-r24.7d3` numai la opt-in, 440 restaurări minut 15 și 50 checkpoint-uri anuale compact/standard pentru 25 sezoane noi; încă 180/20 control. 8 upgrade VM. Nu quota reală, CI Node24, migrări Git, atomicitate inter-tab sau PWA reală. |
| B19/B39 | P | RO/EN, interfață contract, oferte cu termen, împrumut fără schimb, motiv revânzare blocată, 9 Chromium izolat la 390 px fără erori. Nu dispozitiv fizic sau buget de performanță măsurat pe telefon. |
| B20/B22 | N | CI/PWA/telefon/Drive reale și feedback voluntar restante. |
| B23/B30/B35 | P | Quote determinist cu termen zi sportivă și valoare/club/ID; numai termenii tranzacției confirmate sunt persistenți, nu emiterea/expirarea independentă pentru fiecare ofertă ori inbox de oferte expirate; scouting și watchlist vechi păstrate. |
| B28/B34/B37 | D | Instrumentele managerului și investițiile păstrate; regresii selectate trecute. |

**Total neschimbat: 17 D / 27 P / 2 N (46)**. O01–O12 online rămân nevalidate. Propun increment final focalizat R24.7D.4 (înscriere/competiții, eligibilitate inclusiv la reveniri, împrumuturi de ieșire și decizie explicită despre continuitatea AI Basic); R24.8 este gate de acceptanță, nu un număr de versiune care închide automat criteriile. Nu publica fără aprobare.
