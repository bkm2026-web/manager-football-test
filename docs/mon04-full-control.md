# MON-04 · Full Control & Challenges

Candidat TEST `2.9.5-mon04-full-control-rc1`, bază GitHub `64c34ce28e3ff36bbc592642daa5ade1cd58672d` (PRIV-01). Nu publicați direct în producție. Nu există plăți, conturi comerciale sau verificări de licență pe server; activările sunt demo de sesiune.

## Catalog și drepturi

| Produs | Preț propus (lei) | Drepturi |
|---|---:|---|
| FREE | 0 | Management normal, toate dificultățile și țările, 3 sloturi noi |
| PRO | 49,99 | 6 sloturi locale, statistici istorice integrale, CSV, simulare avansată |
| ULTIMATE | 89,99 | PRO, toate cele 20 de provocări și cele 4 colecții |
| World Studio Full Control | 139,99 | Licență separată de editor, editare în masă, raport 30 sezoane, simulare standard |
| Complete Edition | 179,99 | ULTIMATE + Full Control |
| Club Identity Pack | 14,99 | Echipamente, embleme, teme, stadion |
| Colecție vizuală | 4,99 | 5 variante premium + varianta standard |
| Provocare individuală | 9,99 | O provocare |
| Pachet tematic | 24,99 | 4 provocări |
| Toate provocările | 69,99 | 20 de provocări |

Pachetele de capital Sandbox rămân 500.000 € / 4,99 lei; 2.000.000 € / 9,99 lei; 10.000.000 € / 19,99 lei; 50.000.000 € / 39,99 lei. Pentru titularii editorului, cardurile duc la editorul de capital, în loc de activări redundante. PRO/ULTIMATE nu includ editorul. Navigarea normală, inclusiv finanțele, rămâne gratuită. Accesul la salvările deja existente din sloturile 4–6 nu depinde de ediția activă. Drive sincronizează numai sloturile 1–3. La reîncărcare drepturile demo se resetează, dar modificările și progresul salvat rămân.

## Provocări

`js/mf-challenges.js` este registrul comun al provocărilor și contoarelor, încărcat înaintea motorului și inclus în Workers. O provocare nouă per carieră, înainte de primul meci, fără editări sportive/economice anterioare. Inițializarea aplică presetul specific și marchează cariera Sandbox. Certificarea locală (nu anti-cheat comercial) verifică rezultatele jocului după inițializare. Editorul și capitalul suplimentar invalidează certificarea; cosmeticele nu. Undo poate restabili exact starea anterioară dacă nu a intervenit altă operațiune. Reluare într-un slot nou. Provocările MON-02 sunt păstrate, fără a inventa contoare retroactive.

| Categorie | Provocări | Verificare |
|---|---|---|
| Ascensiune | Road to Glory; Fallen Giants; Great Escape; Against All Odds | Titlu L1 din ultima ligă, trofeu intern, menținere S1, 3 sezoane consecutive L1 |
| Academie | Academy Challenge; Golden Generation; Under 23; Wonderkid Factory | 5 absolvenți în lot; titlu cu 6 absolvenți titulari în minimum jumătate dintre meciuri; promovare cu cel puțin 50% minute U23; 3 absolvenți diferiți OVR85 |
| Finanțe | Moneyball; Financial Rescue; Club Builder; Free Agents Only | Promovare + bilanț transferuri; 3 sezoane profitabile consecutive fără datorii; trei facilități nivel 5 + finanțe sănătoase; promovare fără transferuri/împrumuturi de intrare |
| Sport | Invincibles; Giant Killer; Double; Treble | Campionat neînvins; cupă din ligă inferioară; titlu+cupă; titlu+cupă+Liga de Elită |
| Carieră | World Tour; International Master; Football Dynasty; One Club Legend | 2 țări; 3 țări cu titlu L1; 5 titluri consecutive același club; 25 sezoane și 5 trofee |

Filtre după categorie/dificultate. Progresul, trofeul și statutul se păstrează în palmaresul provocării din salvarea respectivă, accesibil în Club → Provocări MF și meniul Club HQ. Nu există palmares global/server sau recompense financiare. `Free Agents Only` permite completarea locală de urgență. `Golden Generation` și `Under 23` folosesc numai campionatul; datele lipsă nu sunt presupuse. `Moneyball` folosește bilanțul transferurilor și comisioanelor înregistrate. `Financial Rescue` începe cu credit de 300.000 € și 220.000 € sold. Restricții de eligibilitate: promovare disponibilă, liga de start și regiunea europeană pentru Treble. Obiectivele nu sunt garantate a fi ușor de îndeplinit; echilibrul pe cariere lungi nu a fost validat exhaustiv.

## Full Control

Păstrează toate funcțiile editorului MON-03, adaugă sponsori proprii editabili (sumă/etapă, bonus victorie, top 3 și top 5), finanțe/reputație/infrastructură cluburi AI, salarii și contracte jucători AI și editarea în masă sub licența editorului. Previzualizare, confirmare, jurnal, anularea ultimei modificări și export backup. Nu pretinde control arbitrar asupra codului, formulelor, țărilor, formatelor, premiilor sau numărului echipelor. Cluburile noi înlocuiesc locuri existente; componența ligilor inferioare se configurează înainte de primul meci. Salariile staffului sunt determinate de nivel, iar proiectele, datoriile dedicate, loturile și tranzacțiile active păstrează restricțiile de integritate. Aceste limite sunt afișate în magazin/editor.

## Validări efectuate local

- Static: 178/178, inventar PWA regenerat și sintaxă JS.
- 9/9 teste MON-04: 20 activări distincte pe motorul real, buget, codec, restricții, ramuri pozitive și negative ale regulilor. Sezon real RO U23: 22 meciuri, 21.509 minute, 9.373 minute U23, 0 meciuri lipsă. Rezultat activ, nu finalizat.
- Test suplimentar 1/1: sponsor, club AI, salariu și contract jucător AI, meci ulterior real.
- 26/26 teste Studio, Club HQ, privacy; 3/3 MON-03. Testul istoric PRIV-01 de hash al motorului a fost actualizat deoarece MON-04 adaugă hook-uri de contabilizare, nu schimbă configurația Drive. Hash-ul vechi rămâne în istoricul PRIV-01.
- Comparare deterministă a motorului PRIV-01 cu MON-04, fără provocare, Canada seed 2917: stări JSON identice la inițializare și după fiecare dintre 5 etape.
- Chromium inline cu HTML/JS/CSS reale și stocare locală simulată: ediții, filtre, activare World Tour, centru provocări 320/390/768/1536 px, editare capital → statut invalid, un meci în Worker real, zero erori JS. Accesul la server HTTP local și originea web interceptată a fost blocat de mediul de execuție. Nu este test de IndexedDB real, PWA sau Drive.

## Înainte de promovarea în producție

Executați CI complet (`npm run test` cu Playwright și istoricul Git), `npm run test:mon04`, probe PWA/update, backup și reîncărcare cariere vechi, Drive și telefoane reale. Verificați obiectivele de durată în cariere reale; testele de atingere a obiectivelor de 25 de sezoane etc. folosesc fixture-uri, nu cariere jucate integral. Finalizați politica de confidențialitate și licențierea de server înainte de orice plată. Nu activați plăți în acest build.
