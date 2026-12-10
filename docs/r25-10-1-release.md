# R25.10.1 — Primul audit Advanced, optimizări și retușuri

**Candidat nepublicat, patch de mentenanță post-R25.10.** Cele zece milestone-uri Advanced rămân implementate în scopul documentat; acest audit nu este milestone 11 și nu certifică lansarea. Baza exactă: `MF-Football-World-R25.10-Repo-Complet.zip`, 1.780 fișiere, SHA-256 `7fd7fc00bc694e2e563e6dc744e9d396e525728f3cf8e40c7a10c1dd44838309`. Lucru exclusiv local, fără modificare a repository-ului public sau a carierelor utilizatorilor. Versiunea de resurse este `r11-3-r25.10.1`, iar formatul de salvare maxim rămâne `mf-r25.9`. Nu există migrare, conversie automată, motor paralel ori selector de ediție nou.

## 1. Registrul constatărilor și intervențiilor

Priorități locale de audit: P1 = defect funcțional confirmat cu impact asupra unei acțiuni valide; P2 = risc de performanță sau claritate, fără blocare demonstrată; deschis = necesită dovezi suplimentare. Nu reprezintă un inventar exhaustiv al tuturor defectelor posibile.

| ID | Prioritate | Constatare | Intervenție / stare |
|---|---|---|---|
| AUD-01 | P1 | Validarea profilului păstrat pentru împrumut folosea lista veche de antrenamente, nu specializările Advanced. | Corectat: validare comună a selecției pentru profilul activ și cel păstrat; acceptă specializare compatibilă cu postul și versiunea, intensitate validă, păstrează restul profilului. |
| AUD-02 | P2 | Proiecția pieței repeta calcule de disponibilitate, bugete AI, liste de jucători liberi și înlocuitori. | Corectat: reutilizare locală în aceeași proiecție, fără cache între revizii. |
| AUD-03 | P2 | Verificarea proprietății reconstitua istoricul tranzacțiilor pentru fiecare jucător; transferurile AI sortau aceleași liste pentru fiecare pereche de cluburi. | Optimizat: un index de proprietate pe validare; o selecție slab/puternic pe club și post în fereastra AI, cu aceeași ordine și aceleași criterii de departajare. |
| AUD-04 | P2 | Validarea istoricului clubului rescana evenimentele și cupele pentru fiecare sezon. | Optimizat: grupare locală pe sezoane; aceleași verificări ale istoricului. |
| AUD-05 | P2 | Ecranul de pregătire evalua întreaga piață când era suficientă starea ferestrei; panoul Advanced afișa un buton dezactivat fără explicație contextuală. | Retuș: stare de piață mai ieftină; mesaj când nu mai există module activabile în acel loc și moment. |
| AUD-06 | P2 | Deficitul estimat nu explica direct cât numerar rămâne disponibil în cel mai slab punct al calendarului; deteriorarea soldului final negativ putea să nu extindă avertismentul. | Retuș: marjă estimată înainte de deficit și confirmare dacă se agravează deficitul maxim sau soldul final negativ. Informație, nu limită de cheltuieli. |
| AUD-07 | Deschis | Riscul economic multianual din R25.10; rezultatele depind de deciziile managerului și de venituri incerte. | Diagnostic comparativ suplimentar, fără modificarea formulelor, venituri fictive sau plafon obligatoriu nou. |
| AUD-08 | Deschis | Costul comenzilor pe cariere lungi și telefoane slabe; instalarea PWA, Drive/OAuth și interacțiunile tactile. | Măsurători locale de motor și geometrie; nu există validare pe dispozitive fizice sau distribuție reală. |

### Reproducerea defectului AUD-01

AND, seed 42, toate modulele disponibile activate, portarul `r23:club:p1` cu `skill-save` și intensitate `light`. Împrumut reciproc pentru `AND:2:1:p1`. Exact motorul R25.10 din arhiva de bază răspunde `marketState`; R25.10.1 acceptă aceeași comandă, păstrând potențialul 38, forma 50, moralul 65, specializarea, progresul, salariul 19 EUR/30 zile, expirarea în sezonul 2 și intensitatea. Dovadă: `scripts/check-r25-10-1-loan-repro.mjs` și `docs/r25-10-1-qa/loan-reproduction.jsonl`. Testele noi acoperă atât împrumutul reciproc, cât și plecarea temporară, restaurarea compactă, revenirea naturală în sezonul următor, debitul/creditul unic și respingerea unei specializări, intensități sau versiuni imposibile. Nu se editează manual arhivele de carieră.

## 2. Optimizări măsurate

`check-r25-10-1-equivalence.mjs`: motorul original extras din arhiva exactă și candidatul rulează același scenariu ROU, seed 42, trei sezoane, toate nouă module active. Promovare junior, specializare, intensitate, achiziție liberă negociată, scouting, investiție și sponsor, meciuri și cupe. **257 comenzi cu salvări portabile identice octet cu octet la fiecare comandă; 11 proiecții complete de piață identice.** Aceasta demonstrează echivalență pe traseul testat, nu pe toate traiectoriile posibile. Ultima salvare portabilă: 677.010 bytes, sold 16.496 EUR. Repetare identică în a doua probă.

Node v22.16.0 local. Aceeași stare la intrarea în sezonul 4, încălzire, șapte loturi alternate pe fiecare variantă (20 evaluări/lot pentru validator și piață, 10 pentru comandă). Mediana milisecundelor/evaluare, nu timpul de randare UI:

| Operație | R25.10 | R25.10.1 | Diferență timp, rulare separată |
|---|---:|---:|---:|
| Proiecție piață | 3,219 ms | 2,360 ms | -26,7% |
| Validare stare | 4,800 ms | 4,512 ms | -6,0% |
| Comandă start/bye | 19,596 ms | 21,481 ms | +9,6% |

În rularea concomitentă cu alte probe: piața -27,7%, validarea -8,5%, start/bye -3,8%. În rularea separată suma timpilor de comandă pe cariera testată a fost 5.078 ms vs 4.759 ms (-6,3%). Rezultatul punctual start/bye este mixt și poate semnala variație sau regresie; nu se declară accelerare generală a comenzilor. Nu s-au măsurat memorie, consum energetic, FPS sau latența telefoanelor. Păstrăm optimizările locale cu rezultat și echivalență observate; monitorizarea performanței end-to-end rămâne deschisă. Datele brute și ambele rulări sunt în `equivalence*.jsonl`.

## 3. Audit economic comparativ

În R25.10, scenariile de stres pe AND/ROU/BRA au terminat cu restanțe; nu sunt dovezi de defect de contabilitate sau de dezechilibru generalizat. În acest audit, `check-r25-10-1-finance-audit.mjs` a rulat patru cariere cu opt module activabile la comun, fără specializare R25.1 explicită. Pentru fiecare țară se folosește același seed, aceleași reguli, sponsor local, proiecte de antrenament și antrenor, o achiziție costisitoare fezabilă pe sezon, campionat și cupe reale. Politica agresivă acceptă cheltuielile permise; politica prudentă verifică, pe o copie de stare, dacă soldul minim proiectat după decizie acoperă rezerva calculată de motor; altfel refuză acea cheltuială. Este o politică de test, nu o regulă introdusă în joc. Loturile, rezultatele și ofertele ulterioare pot diverge după decizii diferite.

| Țară / seed | Politică | Sezoane | Cheltuieli opționale aprobate | Decizii refuzate de politica de test | Sold final EUR | Restanțe finale EUR |
|---|---|---:|---:|---:|---:|---:|
| AND 42 | Agresivă | 3 | 40.861 | 0 | 1.935 | 0 |
| AND 42 | Prudentă | 3 | 38.558 | 1 | 5.250 | 0 |
| ROU 73 | Agresivă | 3 | 29.223 | 0 | 2.773 | 0 |
| ROU 73 | Prudentă | 3 | 24.223 | 2 | 7.773 | 0 |

12 sezoane, patru scenarii, toate validările, reconcilierea registrului și restaurările compacte la rollover au trecut. Nicio restanță la finalul celor 12 sezoane din aceste probe, dar nu implică eliminarea riscului istoric: AND agresiv a intrat în sezonul 3 cu deficit proiectat de 209 EUR și a beneficiat de venituri ulterioare. Politica prudentă a încheiat cu 3.315 EUR și 5.000 EUR mai mult în cele două perechi. Nu se atribuie exclusiv diferențele avertismentului, deoarece alegerile pot schimba rezultatele sportive. Nu se modifică economia; calibrarea statistică multianuală rămâne deschisă. Date brute `finance-*.jsonl`; minimum urmărit în interiorul sezonului, soldul de la rollover raportat separat.

## 4. Retușuri de interfață

- Administrare carieră: inventarul 9 module, mesaj contextual când nu există acțiune de activare disponibilă; când toate sunt active, confirmare explicită. Specializarea individuală se face în profil, nu automat.
- Finanțe > Scadență, costuri și rezervă: marja `max(0, low)` este soldul minim pozitiv estimat pe calendarul rămas, nu buget garantat; scenariul exclude veniturile neconfirmate din cupe, premii sau transferuri. Confirmarea financiară include soldul final estimat negativ care se agravează și deficitul maxim. Confirmarea rămâne la alegerea managerului.
- Pregătirea meciului: acces la recrutare cu verificarea simplă a ferestrei și a alocării existente, fără proiecția completă a pieței pentru simplul indicator.
- Păstrate cele opt teme, RO/EN, șase monede, trei sloturi, landscape obligatoriu, desktop, Campus 3D Visual și resursele offline. Regenerat cache PWA; nu este test de instalare.

## 5. Verificări și acoperirea modulelor

| Verificare | Rezultat |
|---|---|
| `npm test` | 155/155 funcționale (3 noi), 4/4 grupe statice; 63 digest-uri cache, 0 eșecuri/skip |
| Compatibilitate R25.1–R25.10 | 30/30 stări reale generate sintetic de cele zece motoare istorice; JSON și codec compact, inclusiv pauza meciului; reîmpachetare identică |
| Comparație R25.10 / R25.10.1 | 257 comenzi, 11 proiecții, 3 sezoane; repetată, aceeași identitate de bytes |
| AUD-01 | Reproducere pe arhiva originală, corecție și două moduri de împrumut + rollover; test API motor, nu test dedicat de click pentru împrumut |
| Audit financiar | 4/4 cariere, 12 sezoane; scenarii comparative, nu calibrare |
| Browser local | Chromium 144.0.7559.96, RO și EN separat, câte 232 măsurători, total 464; 6 grupe în fiecare rulare; zero erori JS capturate |

Browser: activarea în UI, inventar fără scrieri, slot independent, scenariu financiar cu noua marjă, 732x292, 844x390, 1366x768; matrice opt teme × două dimensiuni în RO/EN pentru panoul Advanced; scenariu financiar în ambele limbi la 732x292 și 1366x768. Cele 464 de măsurători includ verificările inițiale RO repetate în rularea EN; nu sunt 464 scenarii independente. Prima probă a eșuat deoarece scriptul încă aștepta vechiul buton dezactivat; scriptul a fost corectat, ambele rulări finale au trecut. Capturi inspectate. Resurse locale injectate, stocare sintetică, CSP eliminat pentru probă, rețea blocată, fără Drive/cloud, HTTP/PWA sau dispozitive fizice; nu este audit de accesibilitate sau de uzabilitate. Nu s-au repetat toate matricile browser istorice.

| Milestone | Acoperire în auditul 1 |
|---|---|
| Player Development | Regresie și corecție transversală a specializării în profilul de împrumut. |
| Advanced Academy | Regresie și promovare în scenariul de echivalență. |
| Training & Dynamics | Regresie, intensitate păstrată la împrumut și revenire. |
| Advanced Tactics | Regresie; nu recalibrare a coeficienților. |
| Advanced Match Engine | Regresie, meciuri și pauze restaurate, echivalență cumulativă. |
| Transfer & Contract System | Corecția principală, optimizări, tranzacții și salarii/termene conservate. |
| Scouting Network | Regresie, proiecții identice, misiune plătită în scenariul cumulativ. |
| Football World | Regresie, sezoane naturale; nu se repetă testul integral de 10 sezoane din R25.8/R25.10. |
| Club Development & Staff | Regresie, index istoric, proiecte, comparație financiară. |
| Advanced Integration | Compatibilitate, inventar, sloturi și scenariu financiar. |

## 6. Reproducere

```sh
npm test
npm run pwa:generate # doar după modificări runtime
python3 scripts/check-r25-10-1-audit-browser.py . /tmp/mfw-r25101/ro/browser.json --language ro
python3 scripts/check-r25-10-1-audit-browser.py . /tmp/mfw-r25101/en/browser.json --language en
node scripts/check-r25-10-1-compatibility.mjs /cale/catre/arhive
node scripts/check-r25-10-1-loan-repro.mjs /cale/catre/MF-Football-World-R25.10-Repo-Complet.zip
node scripts/check-r25-10-1-equivalence.mjs /cale/catre/MF-Football-World-R25.10-Repo-Complet.zip ROU 3
node scripts/check-r25-10-1-finance-audit.mjs AND 42 3 aggressive
node scripts/check-r25-10-1-finance-audit.mjs AND 42 3 guarded
node scripts/check-r25-10-1-finance-audit.mjs ROU 73 3 aggressive
node scripts/check-r25-10-1-finance-audit.mjs ROU 73 3 guarded
```

Dovezi locale în `docs/r25-10-1-qa/`. Testele istorice necesită arhivele livrate separat. Browserul necesită Playwright Python și Chromium local (opțional `MF_CHROMIUM`).

## 7. Decizii de implementare și limite deschise

Numărul patchului R25.10.1, clasificarea locală, alegerea scenariilor de test, marja informativă și strategia prudentă de probă sunt decizii de audit, nu modificări ale roadmap-ului proprietarului. Nu s-au schimbat formulele de transfer, meci, antrenament, remunerație, costuri sau venituri. Nu s-a efectuat audit exhaustiv de securitate, încărcare, accesibilitate sau compatibilitate mobilă. Rămân limitele documentate pentru modulele anterioare, calibrare economică/sportivă pe mai multe țări și seed-uri, performanță pe cariere foarte lungi, dispozitive fizice, instalare PWA și Drive. Nu se concluzionează că nu mai există defecte. Recomand exportul carierei înainte de înlocuirea candidatului. Nu s-a publicat și nu s-a făcut commit/merge. Roadmap original neschimbat: **10/10 implementate în scopul documentat; primul audit executat, lansarea neaprobată**. Vezi `docs/advanced-roadmap.md`.
