# 1.0 Beta RC1 — acceptanta inainte de publicare

## A. Staging fara riscuri pentru jocul live

1. In repository-ul original, pastreaza istoricul Git si identifica commit-ul exact publicat pe `main`, configuratia Pages si domeniul. Fa backup al surselor live si noteaza SHA-ul commit-ului. Nu modifica domeniul, branch-ul de productie, DNS sau setarile Pages live pentru a testa candidatul.
2. Deschide o ramura de test / PR in repo-ul original din main. Suprapune arhiva completa R23.7, nu patch-ul incremental daca baza este R22. Inspecteaza diff-ul si conflictele cu modificarile care nu se afla in arhiva. Nu da merge. Ruleaza CI cu Node24, istoricul complet si `npm ci && npm test`. Testele de migrare necesita reviziile istorice din Git. Candidatul local nu le poate substitui.
3. Pentru telefon, publica separat pachetul `MF-Football-World-R23.7-Staging.zip` pe o origine HTTPS de test (de exemplu un alt repository Pages, pe domeniul github.io, fara CNAME si fara conectarea domeniului de productie). Dezarhiveaza in radacina site-ului, nu ca fisier ZIP. Este acelasi runtime, nu proiectul sursa complet. Nu folosi conturi Drive sau salvarea unica a unui jucator in acest mediu. Staging nu vede automat carierele de pe originea live. Nu adauga salvari personale in Git.
4. Testeaza o actualizare controlata la aceeasi origine de staging: mai intai R22 pe staging (omite CNAME la copiere), apoi RC1; foloseste exclusiv o cariera sintetica sau copia exportata cu acord. Pastreaza backup-ul vechi in afara repository-ului. Verifica build-ul afisat in metadate si nu sterge datele site-ului/cache-ul pentru a forta actualizarea.

## B. Lista minima pe telefon si desktop (stare initiala NOT RUN)

| Proba | Acceptare |
|---|---|
| Pornire R22 si cariera clasica | Nume, lot, sezon, divizie, sold, progres si istoric coincid cu backup-ul de test. |
| Actualizare aceeasi origine staging | Asteapta descarcarea completa; update explicit; mod clasic accesibil, cariera neschimbata. |
| Prima cariera R23 | Manager + club, alegerea asocierii, primul 11, tactica, primul meci; niciun blocaj. |
| Parcurs R23 | Schimba tactica si un jucator la minutul 15/45/60, vezi raportul si urmatorul adversar. |
| Salvare si reluare | Inchide la minutul 15; redeschide cu scor, minut si echipa exacte. |
| Cele trei sloturi | Export slot 1, import in slot liber, continua independent; slotul original si cel clasic neschimbate. |
| Offline/PWA | Instaleaza pe telefon; mod avion; deschide, joaca o etapa, inchide/redeschide, reconecteaza. |
| Conflict si actualizare | Doua file, refuz de scriere concurenta, update blocat cand salvarea nu e confirmata. |
| Drive clasic | Doar intr-un mediu autorizat pentru OAuth, cu cont de test si fara suprascrierea unei copii divergente. Staging pe origine straina poate sa nu fie autorizat; nu schimba setarile live pentru a ocoli acest lucru. |
| R23 backup | Utilizatorul intelege ca nu exista sincronizare Drive; descarca si restaureaza o copie. Proprietarul accepta explicit limita inainte de lansare sau cere integrare separata. |
| Utilizare | RO/EN, telefon si desktop: butoane clare, text vizibil, meniuri fara suprapuneri, viteza acceptabila. |
| CI | Toate probele obligatorii pe commit-ul candidat (inclusiv istoricul, browser/PWA real si proba R23 noua). |

## C. Feedback de la comunitate

Invita optional 2-3 dintre cei aproximativ 10 jucatori actuali la staging, folosind cariere noi sau copii separate. Nu le solicita parola, token-uri, sau unica salvare. Intreaba: ai inteles primul meci, ai simtit efectul tacticii, care fotbalist ti-a atras atentia, ai vrut sa pregatesti urmatoarea etapa, ce a fost obositor? Colecteaza voluntar feedback, nu transforma revenirile zilnice intr-o obligatie. Retentia nu este demonstrata de testele automate.

## D. Decizie de publicare si revenire

Orice pierdere de cariera, progres invalid, blocaj in meci, eroare de instalare/actualizare sau imposibilitate de backup blocheaza lansarea. Noteaza rezultatele PASS / FAIL / BLOCKED / NOT RUN, dispozitiv, browser, build si commit. Dupa PASS si acordul proprietarului, publica o singura versiune Beta din ramura verificata pe aceeasi origine de productie; anunta utilizatorii si recomanda exportul individual in prealabil. Mod clasic ramane disponibil, fara migrare fortata.

Daca e nevoie de rollback, revino la commit-ul publicat anterior prin procedura Git aprobata, verifica Pages si accesul pe aceeasi origine. Inainte de rollback, exporta toate sloturile R23: R22 nu le poate deschide, dar nu trebuie sterse. Un backup R23 nu este o conversie la R22. Nu sterge localStorage, IndexedDB, cache sau datele browserului ca solutie de remediere. In caz de probleme, pastreaza copiile si opreste extinderea lansarii.
