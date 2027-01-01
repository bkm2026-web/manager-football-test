# R25.10.3.1 — Advanced UI/UX Fix & Polish

**Candidat nepublicat.** Intervenție cerută de proprietar pe baza capturilor Android din R25.10.2 și a observației că activarea fiecărui modul Advanced nu trebuie să fie o sarcină a utilizatorului. Baza cumulativă este arhiva completă R25.10.3, SHA-256 `76795be7eabd939359129841ec60225e9e4addd88c56f774ed05ff4af25295c7`, 1.889 fișiere. Extragerea inițială a fost comparată octet cu octet cu fiecare intrare a arhivei; nicio diferență. Cele 10 milestone-uri originale rămân neschimbate; această versiune este mentenanță, înaintea Audit IV economic.

## 1. Defecte raportate și corecții

| Problemă | Diagnostic / intervenție |
|---|---|
| Standings & results | Reprodus direct cu motorul și CSS-ul R25.10.2, Chromium izolat, EN, Compact, 732×292, după o etapă ROU, seed 42. Rândurile grid erau micșorate pentru a încăpea în înălțimea disponibilă, dar wrapperul tabelului ocupa în continuare înălțimea intrinsecă. Tabelul se suprapunea peste titlul obiectivului cu 127,109 px CSS, iar scrollHeight era egal cu clientHeight (228 px). |
| Squad | Captura Android indică elemente tăiate și senzația de blocaj. În proba locală veche containerul avea 303 px conținut pentru 228 px înălțime; blocajul exact al dispozitivului fizic nu a fost reprodus independent. Dialogurile Home folosesc acum un flux vertical flex, cu elemente care nu se comprimă, zonă de derulare explicită, padding inferior și touch-action pan-y. |
| Pre-match | Coloana de comenzi putea fi centrată când conținutul depășea înălțimea disponibilă. Aliniere la început și scroll separat, fără micșorarea comenzilor; eliminarea butonului Enable Advanced engine reduce aglomerarea. |
| Submeniuri | Selectoarele cu alegere unică din panoul carierei (inclusiv fondare și administrare) au un picker MFW cu dialog, grilă, stare selectată, contrast din tema activă, buton Închide, Escape și focus vizibil. Opțiunile dezactivate rămân dezactivate; lista de peste 12 opțiuni oferă căutare. |

În landscape scurt meniul pieței este o grilă cu trei coloane; pe desktop rămân taburile directe ale pieței. Select-ul sursă este păstrat ascuns pentru valoarea semantică, handler-ele input/change existente și formularele originale. Nu se introduc opțiuni fictive; există opt secțiuni ale pieței în scenariul complet actual. Toate selectoarele simple din panoul MFW beneficiază de aceeași componentă, nu doar piața. Selectoarele globale din meniul exterior al aplicației (de ex. limbă și monedă) rămân în afara intervenției; nu sunt redenumite sau eliminate. Ferestrele de confirmare a tranzacțiilor și acțiunilor ireversibile rămân existente, pentru siguranța utilizatorului. Nu s-au redesenat toate ecranele sau artwork-ul Campus.

## 2. Advanced implicit — politica produsului

Activările manuale au avut rol de compatibilitate în implementarea incrementală R25.1–R25.10.3, dar nu trebuie repetate de jucător. La cererea proprietarului, politica UI este schimbată:

- Carieră nouă creată prin interfață: toate cele nouă module funcționale sunt active de la revizia 0 (inclusiv dezvoltarea individuală, academia, dinamica, tactica, motorul, negocierile, scoutingul, lumea și clubul). Modulul zece este integrarea, nu un comutator. Nu există alegerea unei ediții noi.
- Carieră Basic unificată sau Advanced existentă: intrarea în joc activează automat într-o singură scriere toate modulele disponibile la limita sportivă sigură, fără debit, fără RNG nou, fără reset. Când există deja un focus, intensitate, plan sau modul, acesta rămâne neschimbat. Nu se schimbă nivelurile personalului sau infrastructurii, nu se comandă misiuni plătite și nu se fac transferuri automat. Acestea rămân deciziile managerului.
- Meci existent la pauză, live, raport sau cupă activă: nu se rescrie snapshot-ul. Activarea rămasă se face la revenirea în pregătirea unei etape de campionat, după comanda normală de continuare, în aceeași scriere și revizie a comenzii. Lumea externă se activează doar înaintea primei etape a unui sezon; nu se inventează arhive istorice. În test, o carieră din mijlocul sezonului are 8/9 module până la începerea sezonului următor.
- Administrarea și exportul înainte de intrarea în joc nu modifică salvarea. Intrarea în joc poate actualiza markerul de format existent și revizia. Pentru posibilitatea revenirii la versiuni mai vechi, exportă înainte din Administrare. Restartul explicit din UI creează noua carieră cu Advanced; importul UI într-un slot liber aplică aceeași politică la intrarea în joc. Dacă actualizarea nu poate fi scrisă (cotă, conflict, blocare), se afișează mesaj, copia confirmată nu este înlocuită cu o salvare nouă.
- Cariera complet pre-unificare (fără basicEdition=1) rămâne în fluxul istoric compatibil; nu forțăm migrarea structurală Basic. API-ul de motor, comenzile istorice și opțiunile de test sunt păstrate: `C.create` acceptă `advancedDefaults`, `C.prepareAdvanced` pregătește copia, iar `L.forSlot` acceptă `autoAdvanced`. Interfața de joc folosește politica implicită; scripturile vechi pot reproduce stările vechi fără activare. Nu se adaugă format de salvare separat. Compresia și cheile sloturilor sunt neschimbate.

Butoanele de activare Advanced nu mai sunt afișate pentru Basic unificat/Advanced; panoul de administrare este informativ și explică automatizarea/amânarea. Schimbarea regulii de produs are efect asupra meciurilor și mecanicilor viitoare într-o carieră care nu avea Advanced activ; nu se pretinde că progresul viitor va fi identic cu Basic. Formulele sportive și financiare din R25.10.3 rămân neschimbate.

## 3. Dovezi și teste

Node 22.16.0; Chromium 144.0.7559.96, resurse locale injectate, stocare sintetică, fără HTTP/Drive/service worker. Regresie `npm test`: 165/165 teste funcționale (160 vechi + 5 noi), 4/4 grupe statice; index/start identice, 63 digest-uri cache verificate. Teste noi: fondare 9/9 în AND/ROU/BRA, fără modificare sold/RNG și revizia zero; actualizare pură, compactă, idempotentă, cotă refuzată și conflict fără alterarea slotului; continuare de la pauză până la fluierul final identică cu motorul vechi; activare la next într-o singură scriere; lume activată natural în sezonul 2, cu cupa națională și istoricul vechi conservat; restart explicit Advanced, API de recuperare vechi neschimbat.

Compatibilitate: 30/30 stări generate direct cu motoarele originale R25.1–R25.10 (10 arhive), inclusiv pauze și compresie reversibilă. Nu se revendică testarea fiecărui fișier posibil.

Browser: 129 măsurători (48 Standings, 48 Squad, 32 picker piață, 1 controale pre-match) în matricea RO/EN, 8 teme, 732×292, 844×390 și 1366×768; meniul compact este testat în cele două dimensiuni landscape scurte. Minimul spațiului vertical dintre secțiunile Home este +6 px, fără overflow orizontal; toate ultimele elemente sunt accesibile. Toate opțiunile picker-ului au minimum 44 px înălțime. Verificate efectiv selecția Loans out, filtrul Squad, selectarea țării prin căutare la fondare, lipsa comutatorului motorului, administrarea read-only, migrarea o singură dată, reluarea fără scrieri suplimentare, sloturile independente și crearea din UI a carierei cu 9/9 module active. Nicio eroare JS observată. Primele probe au necesitat adaptarea scriptului pentru schimbarea limbii din meniul exterior și eticheta RO a împrumuturilor; rularea finală a trecut.

Emulare mobilă/tactilă suplimentară, Compact EN, DPR 2: 4 probe de viewport. La 732×292, gestul tactil a derulat până la capăt ambele dialoguri: Standings 144/144 px, Squad 68/68 px. La 844×390, Standings 46/46 px; Squad încape integral fără scroll. Tapping efectiv pentru selectarea Loans out, fără rescrierea salvării. Aceasta este emulare Chromium, nu test pe Android fizic.

Dovezi: `docs/r25-10-3-1-qa/` (rapoarte JSON, log-uri, capturi baseline și candidat). Comenzi de reproducere:

```sh
npm test
npm run test:browser
npm run test:touch
node scripts/check-r25-10-1-compatibility.mjs /cale/catre/arhive
python3 scripts/check-r25-10-3-1-baseline-browser.py /cale/catre/R25.10.2 /tmp/mfw-baseline/report.json
```

## 4. Limite și acceptare

- Bugul Standings a fost reprodus și corectat; pentru Squad s-a demonstrat accesibilitatea conținutului și gesturilor în candidat, nu cauza exactă a înghețului de pe telefonul proprietarului.
- Validarea pe dispozitiv Android fizic rămâne obligatorie înainte de publicare. Test recomandat: carieră nouă, intrare în Match (fără Enable), Home → Squad și Standings, swipe până la ultimul rând, Market → Loans out/Scouting, profil jucător și închidere picker. Repetă cu barele de sistem vizibile; verifică actualizarea cache-ului PWA și o carieră existentă (export anterior).
- Nu se declară test complet PWA, cotă reală, Drive, accesibilitate certificată, sau audit exhaustiv al tuturor ecranelor. Verificarea anterioară HTTP a fost blocată; această livrare utilizează Chromium izolat. Nu schimbă economia și nu rezolvă riscul de restanțe din Audit III.
- Următoarea etapă după acceptarea UI/UX: R25.10.4 Advanced Audit IV — sustenabilitate economică. Nu publicăm, nu facem merge, nu redenumim cele zece milestone-uri.
