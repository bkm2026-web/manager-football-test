# MFW Advanced — Etapa 1: Clubul meu crește | checkpoint 12.12.2026

**IMPLEMENTED IN TEST / P1 targeted validation PASS at c32b1fd — current scouting hotfix validation pending.** Proprietarul a corectat explicit direcția: dezvoltarea Advanced se face direct în `Test` (T mare), fără ramură paralelă. Baza Test 4634de6938b04e041c27735c2ef1153d83d12d9f. Codul runtime provine exact din 207ae67d22051f7fb529b7eeb605ebc575ac1640; se transferă numai etapa 1, nu merge-ul ramurii Advanced, nici plannerul/clockul experimental. Advanced OPEN; Production HOLD. Deploy Test automat prin Pages; verifică rezultatul, nu confunda cu producția.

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
Prima rulare pe codul sursă: [CI 49021611135](https://github.com/bkm2026-web/manager-football-test/actions/runs/49021611135), 309/310 Node; singurul FAIL: funcția nouă growthTrainingAdvice absentă din lista de funcții extrase de testul context (nu eroare din execuția runtime). Proba UI a verificat afișarea carierei noi, accesul la următorul meci și sloturile nemodificate înainte de timeout: căuta vechiul .r23-top, absent într-o carieră activă. Am inclus funcția reală în testul context, cu verificare explicită a recomandării RO/EN, și selectorul de ieșire din rail-ul autoritar. Am adaptat deschiderea dialogului de briefing dacă este necesară. CI direct în Test: static, testele creșterii clubului și contextului, generator oficial/diff, staging, două configurații UI. Nu declarăm PASS înainte de rezultate. Nu reluăm matricile exhaustive.
Release: 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2-aeii1
PWA signature: 565d067846e031384a732a3920715bf5c29d26d35ea338e50eae5e4c9da9470a
78 active; 6 asset-uri actualizate față de Test (career, UI, CSS, index, start, manifest). sw.js bloc regenerat; confirmare generator oficial necesară.

## NEXT
1. Citește rezultatele CI pentru acest commit; dacă eșuează, separă eroarea de harness de bug runtime, corectează punctual direct în Test. Actualizează handover-ul cu SHA și dovezi, nu declara final înainte de PASS.
2. După închiderea etapei 1: Staff, Campus și stadion. Alege un rol de sprijin cu efect existent; proiectează contractul minim și integrarea calendar/obligații necesară înainte de noi efecte persistente. O singură alegere clară, efect explicat, cost/termen, delegare reversibilă. Nu activa tot plannerul experimental sau toate rolurile simultan.
3. Urmează suporteri/comercial, lume vie și parcurs sportiv, cariera opțională cu schimbare de club după dependențe, analitică și acceptare finală. Păstrează roadmap AEII original pentru dependențe; această ordine este prioritatea de produs aprobată.
4. Teste proporționale, handover actualizat la fiecare etapă, dezvoltare direct în Test autorizată. Fără alte ramuri și fără publicare în producție. Originea HTTPS, Android A01–A12, S50 și lanțul .34 autentic (SHA256 3b28239772c177f24b85b4d6b5fe81872186d7cab7a444c902403c9ec51d7663) rămân gate final, nu blocaj artificial pentru read-only. Backup înainte de migrare, nu șterge datele site-ului.

## Actualizare: dialoguri compacte
Vezi [Handover hotfix dialogfix1](HANDOVER-P1-DIALOGFIX1.md): patru dialoguri cu corp comprimat, cauză reprodusă și patch CSS punctual. Release-ul din hotfix înlocuiește identificatorul inițial al etapei 1. Test direct; CI/deploy de verificat.

## Actualizare confirmată 12.12.2026
Etapa 1 și dialogfix1: CI 49023160730 ambele joburi SUCCESS, static 4/4, Node 9/9, generator/staging PASS; UI 12/12 acțiuni dialog și 6/6 trasee growth RO/EN; Pages 49023159592 SUCCESS. Vezi [scouting hotfix](HANDOVER-P1-SCOUTFIX1.md) pentru defectul ulterior, release-ul curent și NEXT. Nu considera acest PASS o acceptare Android sau de producție.

## Închidere P1
Commit bee85bdd5d928dde443a1e5ef0eac10d205f5aae: CI 49024224417 SUCCESS, Pages 49024223137 SUCCESS. Dialoguri, Growth și Market/Scouting au trecut probele punctuale RO/EN. Physical Android rămâne deschis. Următoarea etapă [P2A — specialist medical](HANDOVER-P2A.md).
