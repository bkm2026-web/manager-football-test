# R25.10.11 — Academy & Youth Football Evolution

Candidat cumulativ nepublicat, baza exactă R25.10.10 (2.220 fișiere). Milestone 3/6 din Advanced Gameplay Evolution; cele zece milestone-uri Advanced originale nu sunt renumerotate.

## Mecanici implementate

- Academie U20: 18 juniori, cu țintă 2 GK, 6 DEF, 6 MID și 4 FWD. Generarea este deterministă; juniorii existenți sunt păstrați la extinderea lotului. Cohortele noi intră la 17 ani; cei nepromovați ies la 20 ani. Recrutarea completează locurile la schimbarea sezonului, nu imediat după fiecare promovare.
- Competiție U20 în eșalonul activ, sincronizată cu programul campionatului seniorilor. Toate partidele din etapa respectivă, inclusiv cele din etapa în care managerul are bye, sunt simulate automat 11 contra 11 cu MFW Match Engine 2D (aceleași create/advance/score). Clasament, ultimul și următorul adversar, istoricul etapelor, golurile și minutele individuale sunt reale. Meciurile U20 nu consumă RNG-ul seniorilor și nu dublează decontările sau calendarul. Jurnalele vizuale ale juniorilor nu sunt păstrate.
- Selecție automată orientată spre performanță sau rotație/dezvoltare. A doua prioritizează juniorii cu mai puține minute, în limitele selecției tactice și ale posturilor. Nu reprezintă un editor manual al primului 11.
- Plan individual: echilibrat, tehnică, tactică, fizic sau recuperare. XP din pregătire și minute: 2 + floor(minute/30) puncte pe etapă disputată, plus bonus de nivel al academiei; 12 XP pentru o creștere, cel mult 5 creșteri pe sezon, plafon de potențial și atribut. Recuperarea favorizează energia în locul progresului de atribut. Ritmul și energia rezultă din minute și simulare. Atributele tehnico-mentale de pregătire ale juniorilor sunt proiectate determinist din atributele existente pentru meci, nu o a doua schemă persistentă de atribute.
- Promovarea păstrează ID-ul, numele, vârsta, atributele, potențialul și înregistrează profilul U20 în istoricul promovărilor. Ritmul și minutele medii sunt transferate în profilul de pregătire senior. Se respectă ferestrele, plafonul de seniori, salariul și contractul; un lot U20 trebuie să păstreze un portar și minimum zece jucători de câmp. Juniorii rămași sunt completați la sezonul următor.
- Toate cluburile domestice au loturi U20 persistente, inclusiv cluburile din eșaloane inactive. AI folosește selecție automată și dezvoltare; cluburile din afara eșalonului activ primesc progres anual simplificat dacă nu au jucat. La înlocuirea unui senior retras, clubul AI poate promova un junior de minimum 18 ani, pe același post, după calitate și minute. Identitatea este păstrată, iar contractul intră în registrul seniorilor. Nu se acordă bani sau bonusuri artificiale. Potențialul AI nu are încă profil de dezvoltare senior echivalent cu cel al managerului.
- Academia folosește costurile existente de întreținere ale infrastructurii; nu există salarii separate, venituri din bilete sau transferuri de juniori. Riscul de accidentare există în meciul simulat, dar accidentarea nu este încă persistentă între etapele U20.

## Arhitectură și compatibilitate

`js/r23-career.js`: stare `academyEvolution.version:1`, openingSeason/openingRound, selection, results, history, ai și graduates. `academy.players[].youth` include focus, XP, gains, apps, minutes, goals, sharpness și energy. Activarea automată se face la o limită sigură de campionat (ready, fără competiție de cupă deschisă). Pentru o migrare în curs de sezon, numai etapele ulterioare sunt simulate U20, fără a inventa rezultate vechi. Meciurile deja începute rămân pe regulile lor originale. Format portabil `mf-r25.10.11`; cititorii vechi îl refuză explicit. Exportă backup JSON înainte de actualizare. Codec-ul, sloturile și calculul economic rămân neschimbate.

`validateYouth`: verificări structurale și reconciliere scor/goluri, calendar, apartenență cluburi, istorice, vârstă/potențial, limite ale lotului și unicitate ID. Un senior provenit dintr-o academie AI trebuie să aibă origine în registrul graduates. Nu este o semnătură criptografică și nu reexecută jurnalele U20 eliminate. Arhivarea păstrează rezultatele competiției și statisticile individuale ale juniorilor managerului; statisticile individuale AI sunt resetate anual, nu arhivate integral.

`js/r24-core.js`: comenzile `academy-training` (id, focus), `academy-lineup` (mode), faptele `academy.training.changed`, `academy.selection.changed`, `academy.round.finalized`, `academy.season.archived`. Repetarea unei selecții este no-op la nivelul sesiunii locale; comanda nevalidă nu alterează salvarea.

`js/r23-manager-ui.js`, `css/r23-manager.css`, `js/r25-ui-workspace.js`: Club > MFW Academy U20, navigare retractabilă Lot U20 / Campionat / Istoric, plan individual, selecție, promovare, detalii expandabile. Tabelul are corp scrollabil pe mobil și desktop; eliminat rezumatul paralel redundant pentru acest panou. Păstrate cele opt teme, RO/EN, cele șase monede, trei sloturi, Campus, motor Canvas și meniurile adaptive. Entry/manifest/cache versionate și SHA-256 regenerate.

## Simulări de carieră

| Țară | Sezoane finalizate | Partide U20 | Promovări AI la seniori |
|---|---:|---:|---:|
| Andorra, seed 42, promovare manager și rotație | 3 | 216 | 40 |
| România, seed 73, rotație și plan tehnic | 2 | 312 | 73 |
| Total | 5 | 528 | 113 |

În Andorra, în testul multianual, cele trei sezoane au fiecare câte 72 de partide U20, 16/15/22 goluri proprii și 0/23/17 absolvenți AI. În România, 63 academii domestice persistente, 114 comenzi seniori/academie, 156 meciuri U20 în fiecare sezon, 439 și 434 goluri totale (2,81 și 2,78 pe meci), 17/18 și 18/18 juniori proprii utilizați, 89 creșteri cumulate de atribute în fiecare sezon, 73 de absolvenți AI după sezonul 2. Sold senior la finalul celor două sezoane: 30.428 și 36.578 EUR. Au fost verificate identitatea și contractele AI, istoricul, restaurarea standard și compactă. Aceste scenarii sintetice nu demonstrează echilibrul tuturor țărilor.

## Costul funcționalității și performanța

Prima etapă din România, seed 73, comparație alternată cu baza exactă R25.10.10, mediane din câte 7 repetări după warm-up. Include validările și comanda completă a motorului, fără măsurarea afișării și a scrierii browser. Rezultatele seniorilor, RNG și registrul financiar sunt identice la această etapă. După promovările AI rezultatele carierelor pot diverge legitim.

| Indicator | R25.10.10 | R25.10.11 |
|---|---:|---:|
| Comandă etapă completă | 84,50 ms | 128,69 ms |
| Salvare standard | 424.571 B | 885.462 B |
| Salvare compactă | 121.526 B | 220.198 B |

Costul median al comenzii crește cu circa 52%; salvarea compactă de la prima etapă crește cu circa 81%. După două sezoane în România și rollover: 1.069.463 B standard, 331.851 B compact. Stocarea agregată a meciurilor, RNG separat și reutilizarea motorului reduc complexitatea și evită stocarea jurnalelor complete pentru toate partidele. Nu am relaxat verificările salvărilor sau introdus compresie cu pierderi. Cota browserului, memoria și timpii pe hardware slab sau în cariere de zeci de sezoane necesită măsurători suplimentare.

## Verificări executate

| Probă | Rezultat |
|---|---:|
| Regresie funcțională finală | 197/197 |
| Teste noi din total | 5/5 |
| Statice / inventar PWA | 4/4; 72 amprente |
| Restaurări istorice din 14 arhive | 56/56 |
| Migrări suplimentare din 3 versiuni | 3/3 |
| Full/live la aceeași etapă | stări identice, exceptând revizia |
| Simulări U20 (cele două cariere de mai sus) | 528 |
| Grupe browser Academy | 8/8 |
| Geometrie browser (8 teme × 2 configurații × 3 pagini) | 48/48 |
| Worker VM | 11/11 |

Probele browser în Chromium 144, cu resurse locale injectate și stocare sintetică, la 732×292 EN cu atingere emulată și 1366×768 RO. Verifică dimensiunea corpului panoului, lipsa depășirilor orizontale, accesul programatic la ultimul rând, conservarea salvării la navigare, comenzi tematice cu o singură revizie și zero erori JS. Nu este o certificare de scroll prin gest pe Android fizic. Worker-ul simulat refolosește 64/72 resurse; 723.457 B descărcați din 4.858.873 B, inclusiv activul corupt intenționat. Dovezi în `docs/r25-10-11-qa/`.

## Reproducere și predare

- `npm test` și `npm run test:youth`.
- `npm run test:youth-audit` sau `node scripts/check-r25-10-11-youth-audit.mjs ROU 2 73 <director-R25.10.10>` pentru comparație.
- `node scripts/check-r25-10-11-compat.mjs <director-arhive>` (14 arhive istorice).
- `npm run test:youth-browser` (Python Playwright + Chromium local, variabilă MF_CHROMIUM opțională).
- `npm run pwa:generate`, `npm run check:static`, `node scripts/check-r25-10-6-worker.mjs <director-R25.10.10> .`.
- Livrări obligatorii: ZIP complet, raport MD, HANDOVER.docx separat și în rădăcina repository-ului. Păstrează HANDOVER.md cu istoricul tehnic. Nu publica sau face merge fără aprobare.

## Limite și următorul milestone

Nu există încă campionate U20 independente în toate eșaloanele sau țările, cupe U20, meciuri live de juniori, editor manual XI, transferuri de juniori, staff distinct, salarii juniori, istoric individual AI complet ori accidentări U20 persistente. Simularea AI domestică este persistentă, dar doar eșalonul activ dispută campionatul U20 în această etapă. Nu s-au verificat toate țările și carierele foarte lungi cu noul sistem; Android fizic, FPS, bateria și PWA real rămân nevalidate. Nu se livrează APK sau Drive nou.

R25.10.12 — Transfer Market & Scouting Evolution: negocieri în mai multe runde, oferte concurente, căutare cu incertitudine și integrare a talentelor în piață, fără a rupe identitatea/contractele sau separarea RNG-ului. Următoarele: R25.10.13 Football World, Economy & Staff; R25.10.14 Advanced Gameplay Integration & Balancing.
