# Manager Football World — R24.12.1

## Basic: informație clară și așezare în landscape

**Candidat nepublicat, 10 decembrie 2026.** Corecțiile de prezentare sunt implementate, iar verificările funcționale locale au trecut. Verificarea într-un browser a noii așezări este **blocată în acest mediu**; această livrare nu declară aprobarea vizuală a interfeței.

Bază: arhiva exactă `MF-Football-World-R24.12-Candidat.zip`, SHA-256 `d85f11873a9ae0848e2b906ab83e49654123688a15b696731c68d3df041113d5`.

Intervenția închide problemele identificate în auditul Basic care țin de informația existentă, navigarea către ea și prezentarea ei. Datele afișate provin din cariera curentă și din regulile existente. Advanced rămâne în așteptare.

## 1. Acasă: meci, priorități, trei rezumate

Ecranul principal este organizat în jurul meciului și al lucrurilor de urmărit acum. În landscape, cele două ocupă zona principală, iar dedesubt se află trei obiecte: **Clasament și rezultate**, **Finanțe**, **Lot**. Acestea arată o informație concretă înainte de deschidere: poziția și punctele, soldul, respectiv jucătorii disponibili. Rezultatele recente și obiectivul sezonului sunt păstrate în detaliile clasamentului.

Prioritățile sunt vizibile direct. La înălțime foarte mică, interfața afișează primele două; toate rămân accesibile prin „Toate informările”. Se păstrează ordinea de prioritate existentă: restanțe și scadență, contracte, indisponibilități, sponsor, piață, cupă. Fiecare informare deschide destinația relevantă.

Am corectat rezumatul după meci: în faza de raport, adversarul și scorul se citesc din meciul disputat. Funcția care oferă următoarea partidă indică deja următoarea etapă, de aceea nu era potrivită pentru rezultatul tocmai încheiat. Scorul rămâne cu echipa utilizatorului prima, inclusiv în deplasare. După continuarea etapei, interfața revine la următorul adversar și la „VS”.

Acțiunea principală din antet explică acum destinația: „Pregătește meciul”, „Reia meciul”, „Vezi rezultatul”, „Vezi bilanțul” sau „Vezi etapa”, după context. Acțiunea deschide secțiunea Meci; timpul avansează prin comenzile existente din acea secțiune.

## 2. Lot și profil: coloanele explică sortarea

Jucătorii rămân în listă, cu profil pe toată suprafața. Rândurile folosesc metadate provenite din datele carierei pentru nume, post, vârstă, OVR, energie, contract și statut. Citirea valorilor principale nu mai depinde de extragerea textului formatat din interiorul profilului.

La sortarea după contract, lista arată **sezonul expirării și salariul la 30 de zile**, astfel încât ordinea să poată fi înțeleasă. Filtrele includ contractele permanente scadente, împrumutații din lot și indisponibilii. Un împrumut care se termină nu este prezentat drept contract propriu de prelungit.

Prima vedere a profilului conține disponibilitatea pentru competiția curentă și motivul restricției, energia individuală, forma, moralul, aparițiile/golurile/minutele din campionat, contractul, salariul și pregătirea. O sancțiune în așteptare este distinctă de indisponibilitatea activă. Atributele și comenzile de antrenament/contract rămân în taburile lor.

Numele accesibil al rândului include valorile și statutul relevante, nu doar numele jucătorului. Lista își păstrează mecanismul de revenire și scroll intern, iar controalele originale de contract, ofertă și selecție sunt menținute în context.

## 3. Piață: câștigul OVR are un reper declarat

Când lista este ordonată după câștig, coloana **Δ OVR** este vizibilă. Nota listei explică reperul: titularul din primul XI de campionat cu cel mai mic OVR pe același post. Același reper este folosit la ordonare și în valoarea afișată.

Oferta păstrează comparația cu jucătorul ales pentru tranzacție. Alegerea altui jucător de schimb sau a altei durate contractuale nu schimbă pe ascuns reperul sortării. Se păstrează selecțiile ofertei și durata aleasă.

Rapoartele de scouting arată data sportivă și vechimea lor. Deschid oferta actuală dacă aceasta există sau profilul din lot dacă jucătorul a fost semnat. Când nu există ofertă actuală, situația este explicată.

## 4. Finanțe: soldul și următoarea plată sunt în prima vedere

Pagina principală arată soldul disponibil, data următoarei scadențe, venitul periodic și **totalul de achitat**, inclusiv restanțele. Dacă soldul actual și venitul periodic nu acoperă totalul, este afișată suma lipsă. Rezumatul nu include încasări ipotetice din bilete sau transferuri.

Registrul recent are spațiu propriu, cu data în format sezon/zi și semnul sumei. Veniturile și plățile efective ale sezonului sunt separate de obligațiile viitoare.

Cardul „Scadență, costuri și rezervă” descompune suma în costuri operaționale, salarii, restanțe operaționale și salarii restante. Explicația precizează că **1.500 EUR reprezintă costul operațional la fiecare 30 de zile sportive**, la care se adaugă salariile.

**Rezerva recomandată rămâne opțională.** Ea însumează următoarele costuri și restanțele, fără să blocheze bani sau să reducă soldul disponibil. Politica economică existentă se păstrează: venitul periodic intră înaintea plăților, iar sumele neacoperite rămân datorii. Această livrare clarifică prezentarea regulii; nu o modifică.

Informarea de pe Acasă distinge suma lipsă de totalul obligațiilor. Dacă există restanțe operaționale, dar următoarea scadență este deja acoperită, informarea arată restanțele, fără să sugereze un deficit inexistent.

## 5. Informări, calendar și legături directe

Datele folosesc același format: **S2 · Ziua 1** / **S2 · Day 1**. Conversia folosește durata sezonului din motor. Sunt acoperite calendarul, informările, rapoartele și operațiunile financiare. Zilele sportive nu sunt prezentate drept date din calendarul real.

Destinațiile informărilor sunt concrete:

| Subiect | Destinație |
|---|---|
| Scadență sau restanțe | Finanțe, cu focalizare pe următoarea scadență |
| Contracte scadente | Lotul filtrat la contractele proprii care expiră |
| Accidentare sau suspendare | Profilul jucătorului indicat |
| Jucător neînscris | Lista competiției relevante și rândul jucătorului |
| Sponsor | Cardul Sponsori |
| Raport scouting | Oferta actuală sau profilul actual |
| Tranzacție / plecare | Înregistrarea tranzacției, când există |
| Rezultat de cupă | Competiția curentă sau înregistrarea păstrată în istoric |

Calendarul separă **contractele permanente de prelungit**, **împrumutații care pleacă** și **jucătorii care revin**. Un împrumut reciproc contribuie corect la ambele sensuri.

Mesajele istorice își păstrează situația și data de la înregistrare. Starea actuală a jucătorului este prezentată separat: un mesaj vechi despre o accidentare nu devine o afirmație că jucătorul este încă accidentat. Un jucător plecat nu duce la un profil inexistent. Numărul mesajelor necitite continuă să reprezinte lectura mesajelor, nu numărul problemelor nerezolvate.

## 6. Tactică, meci și Campus

În Tactică se păstrează tabul ales, postul selectat pe teren, poziția de scroll din tab și controlul activ după o schimbare a formației sau a unui titular. Contextul este temporar, separat pe carieră și competiție. Este curățat la închiderea/deschiderea carierei. Se folosesc în continuare selecțiile și comenzile originale.

Lângă tabela meciului apar șuturile, șuturile pe poartă și ultimul moment relevant disponibil. Raportul complet, evenimentele și contribuțiile individuale rămân accesibile în detalii. Valorile sunt cele ale simulării curente.

La Campus, etichetele facilităților sunt așezate în afara desenului. Fiecare obiect deschide propriul card. Nivelul actual și următorul nivel sunt prezentate explicit, împreună cu prețul și efectul deja prevăzut de motor. Situația de sold insuficient este explicată. Stafful și sponsorizarea își păstrează acțiunile existente.

## 7. Așezare și limitele verificării vizuale

Blocul final de stiluri pentru Acasă, Tactică, Campus și Finanțe a fost reorganizat într-o implementare comună. Pragurile de lățime pentru landscape sunt aliniate la 640/639 px; pragurile de înălțime sunt tratate separat. Profilurile și detaliile păstrează întreaga suprafață, iar listele lungi folosesc scroll intern.

Ținta rămâne o singură suprafață principală în landscape, cu informație secundară la cerere și spațiu mai generos pe desktop. Cele opt teme, RO/EN și modul portrait existent sunt păstrate în cod.

**Această țintă nu este declarată validată vizual în R24.12.1.** În mediul curent lipsește executabilul Chromium. Încercarea de instalare din sursa oficială a primit HTTP 403. Revizuirea automată a refuzat alternativa de deschidere a proiectului local în browserul cloud, deoarece ar transmite codul privat către un serviciu extern fără acord explicit. Acțiunea nu a fost ocolită.

Prin urmare, nu există capturi noi și nu sunt declarate măsurători noi de geometrie, contrast, ținte tactile sau focus. Capturile și rapoartele din livrările R24.12 anterioare sunt dovezi istorice, nu verificări pentru R24.12.1. Scriptul focalizat pentru noua versiune este pregătit pentru un mediu cu Chromium.

## 8. Verificări executate pe versiunea integrată

| Verificare | Rezultat și limită |
|---|---|
| `npm test` | **86/86 teste trecute**, 0 eșecuri; include cele 5 teste noi de contexte și date |
| Control static esențial | **4/4 grupe trecute**: pornire, resurse, sintaxă, cache |
| Proiecții Acasă / Finanțe | **8/8 probe trecute**, folosind funcțiile exacte și date ale motorului, în RO/EN |
| Proiecții Lot / Piață | **9/9 probe trecute**, inclusiv contracte, comparații, selecții și împrumuturi |
| Păstrarea datelor la randare | Zero scrieri localStorage în probele țintite; octeții salvării sunt păstrați |
| Integritatea bazei | **14 fișiere de motor, economie, catalog, stocare și configurare Drive identice** cu R24.12 |
| Cache PWA | **62 digesturi regenerate și verificate static**; nu reprezintă probă de instalare PWA |
| Browser | **BLOCKED — 0 probe UI executate** pe noua versiune |

Probe relevante: rezultat real acasă și în deplasare, trecere de la raport la pregătirea următoarei etape, scadență acoperită, sold zero cu lipsă de 774 EUR, descompunerea restanțelor, contract permanent separat de împrumut reciproc, raport scouting înainte și după semnarea jucătorului. Cazul financiar cu două restanțe folosește explicit o proiecție sintetică pentru verificarea randării; nu este prezentat drept o carieră jucată.

Nu s-a repetat simularea completă a unui sezon pentru această schimbare de prezentare. Probele Acasă folosesc trei partide reale ale motorului. Node v24.22.3 este versiunea disponibilă în acest mediu de verificare; nu a fost introdusă o cerință nouă de Node 24 în proiect.

## 9. Pentru continuarea verificării

Cu Python Playwright și un executabil Chromium disponibile:

```sh
npm run test:browser
```

Variabila `MF_CHROMIUM` poate indica executabilul. Proba pregătită verifică rute contextuale, scor, scadență, profiluri, comparații, schimbări tactice repetate și dimensiunile landscape/desktop relevante. Ea folosește date sintetice și resurse locale injectate; nu certifică telefonul fizic, instalarea PWA sau sincronizarea Drive.

Probe locale de informație, fără browser:

```sh
npm run test:ui-info
```

Dovezile acestei livrări sunt în `docs/r24-12-1-qa/`. Arhiva include întregul cod al aplicației, toate resursele, scripturile, testele și documentația text. Capturile și rapoartele voluminoase ale versiunilor istorice nu sunt duplicate în acest pachet; sunt păstrate dovezile curente R24.12.1. Codul livrat nu este publicat și nu include sisteme Advanced.
