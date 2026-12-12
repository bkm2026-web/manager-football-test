# MFW Advanced — Etapa 1: Clubul meu crește | checkpoint 12.12.2026

**IMPLEMENTED / CI PENDING — nu considera etapa închisă înainte de rezultatele probelor.** Test rămâne publicat la 4634de6938b04e041c27735c2ef1153d83d12d9f; Advanced OPEN; Production HOLD. O singură ramură activă: advanced-evolution-ii. Bază merge: e139315ebd61dbf8ce5006f213219f6b82f970d7 + Test 4634de6938b04e041c27735c2ef1153d83d12d9f; fără conflict runtime/QA, păstrează ambele istorii. Nu se face merge în Test.

## Direcție aprobată
Simplu de jucat, profund de descoperit, satisfăcător de progresat. Managerul vede o decizie utilă și efectul real, fără sarcini noi obligatorii. Dezvoltare pe etape, handover la fiecare final. Prioritate domeniile incipiente: parcurs/istorie, staff, Campus/stadion, suporteri/comercial; fundamentele calendar/contract doar când sunt necesare. AEII-02A/B rămân laborator; 02C–E și 03 nu sunt implementate aici.

## Livrare
- `C.clubJourney(s)` este proiecție read-only a obiectivului real, rezultatului final de sezon și unui reper relevant din cel mai recent sezon disponibil. Surse: clasament/istoric, winner confirmat, promovări academy și completion/investment din clubBasic. Alege un reper notabil (prioritate trofeu/titlu/promovare, apoi proiect/junior, apoi victorii); nu pretinde cronologia exactă când arhiva oferă doar sezonul. Nu creează stare, recompense, RNG, reputație sau comandă sportivă.
- Home: lista existentă de priorități (maximum 3) păstrează primele avertismente financiare și de lot. Când există spațiu, oferă recomandarea de antrenament și reperul clubului. Clasamentul păstrează obiectivul și spune dacă a fost atins numai după finalul ligii. Link Story către Club; următorul meci nu are precondiții administrative noi.
- Club: rezumatul existent include reperul real. Corectat clasificarea primei participări internaționale: supercupa națională nu este internațională; cere participarea reală a clubului. Istoricul vechi rămâne.
- Mesaje/Instrumentele managerului: explică recomandarea deja calculată de `trainingRecommendation` prin energie medie și număr de jucători obosiți. Aplică direct comanda existentă squad-training numai dacă recomandarea este încă validă și nu există delegare activă; delegarea rămâne opțională, controlul manual o oprește. Nicio nouă comandă de domeniu.
- Staff Campus: candidații existenți arată grupă/beneficiu, taxă, salariu, termen sportiv, sold după taxă sau motiv de refuz. Alternativa este continuarea cu staff-ul actual. Contractul folosește confirmarea și registrul existente.
- RO/EN, ecrane existente, 44px pe noile acțiuni. Motor sportiv, economie, calendar, format .33, codec și schema IDB .34 neschimbate.

## Verificări
Înainte de commit, proiecția exactă a fost probată local pe modulul carieră FA1 (identic cu Test înaintea adăugării funcției): Node 22.16, carieră AND seed42 cu promovare reală, proiect, contract/refuz dublură, delegare/manual; trei exporturi mature S10/S25/S50 identice după citire. Acesta nu este verdict pe checkout-ul complet final.
CI nou: normal npm test, generator oficial + diff, staging allowlist, două configurații de UI (RO 800x360 touch și EN 1366x768), carieră nouă și progresată, confirmare/anulare contract, recomandare reală, acces la meci, alte sloturi intacte. Rularea este încă de verificat. Workflow AEII-01 istoric devine numai manual și pin la e139315ebd61dbf8ce5006f213219f6b82f970d7; nu repetăm matricele native exhaustive la fiecare funcție.
Release: 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2-aeii1
PWA signature: 565d067846e031384a732a3920715bf5c29d26d35ea338e50eae5e4c9da9470a
78 active; 6 asset-uri actualizate față de Test (career, UI, CSS, index, start, manifest). sw.js bloc regenerat; confirmare generator oficial necesară.

## NEXT
1. Citește rezultatele CI pentru acest commit; dacă eșuează, separă eroarea de harness de bug runtime, corectează punctual în aceeași ramură. Actualizează handover-ul cu SHA și dovezi, nu declara final înainte de PASS.
2. După închiderea etapei 1: Staff, Campus și stadion. Alege un rol de sprijin cu efect existent; proiectează contractul minim și integrarea calendar/obligații necesară înainte de noi efecte persistente. O singură alegere clară, efect explicat, cost/termen, delegare reversibilă. Nu activa tot plannerul experimental sau toate rolurile simultan.
3. Urmează suporteri/comercial, lume vie și parcurs sportiv, cariera opțională cu schimbare de club după dependențe, analitică și acceptare finală. Păstrează roadmap AEII original pentru dependențe; această ordine este prioritatea de produs aprobată.
4. Teste proporționale, handover actualizat la fiecare etapă, fără alte ramuri. Nu modifica Test fără aprobare separată. Originea HTTPS, Android A01–A12, S50 și lanțul .34 autentic (SHA256 3b28239772c177f24b85b4d6b5fe81872186d7cab7a444c902403c9ec51d7663) rămân gate final, nu blocaj artificial pentru read-only. Backup înainte de migrare, nu șterge datele site-ului.

---

## Checkpoint AEII istoric (păstrat)

# MFW — Advanced Evolution II / STATUS

Bază Test: 3786990485dad095a5a1e379dee6ce1657613abf (HOTFIX6). Ramură: advanced-evolution-ii. Roadmap: ROADMAP.md.

- AEII-01 OPEN — automated baseline PASS. Run 49003686921 complet SUCCESS (301/301 Node, static 4/4, worker 11/11, UI 512/512, native 20/20). Run 49004397119 regression 305/305, static 4/4, worker 11/11, native SUCCESS, UI încă neconfirmat la inspecție. Census run 49004018377 FAIL (68 profile body selector în QA); corectat și extins în checkpoint 8, retestare necesară. Acceptare semantică completă, Android A01–A12 și lanț .34 OPEN.
- AEII-02A DESIGN EXECUTABLE — planner experimental QA, nu runtime. Izolat V8 1392/1392, 66496 ferestre; Node CI 4/4 PASS, fixture S10 și calendar vechi neschimbate.
- AEII-02B DESIGN EXECUTABLE — clock reducer QA; V8 12/12 perechi daily/bulk, 6548 comenzi, 5820 facts, 720 ferestre. Node nou PENDING. Nicio integrare runtime. Vezi RAPORT-AEII02B.md.
- AEII-02C–E și AEII-03 ... AEII-17 PLANNED.
- Runtime, motor, finanțe, schema save și Test neatinse. Producție HOLD. Nu activa componente experimentale înainte de acceptarea dependențelor.
- NEXT: verifică CI și census, pregătește contractul adaptorului de competiții/ceas, validare semantică și fizică, lanț istoric; integrare numai conform ROADMAP.
