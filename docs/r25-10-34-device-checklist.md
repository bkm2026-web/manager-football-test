# R25.10.34 — Checklist acceptare nativă (HOLD)

Execută pe origin de staging HTTPS aprobat, profil de browser de test, fără date de producție. Nu publica pe originul principal înainte de GO explicit. Folosește exporturile QA S10/S25/S50 din .33, nu o singură copie a carierei personale. Notează model telefon, versiune OS/browser, spațiu liber, viewport, rezultat, timp și captură/log. Înregistrează PASS/FAIL/BLOCKED, fără presupuneri.

- [ ] În .33 exportă JSON pentru fiecare slot; verifică fișierele prin import într-un profil separat. Salvează și arhiva .33.
- [ ] Încarcă .34 pe același origin de test; verifică toate trei sloturile, numele, sezoanele, clasamentele, trofeele și exporturile identice înainte de primul joc. Verifică IndexedDB în Administrare → Stocare.
- [ ] Întrerupe migrarea unui profil QA (închidere/reload), relansează; nu trebuie să apară sloturi goale fictive. Dacă markerul rămâne, verifică blocarea și exportul vechi când există.
- [ ] Deschide S50, măsoară timpul, memoria și fluiditatea; verifică navigarea prin Competition Center, apoi joacă o etapă. Așteaptă confirmarea, reîncarcă; exportă și compară revizia.
- [ ] Exportă și restaurează copia anterioară prin Administrare → Restaurare. Refuză confirmarea o dată; apoi confirmă. Verifică celelalte două sloturi intacte. Verifică vizibilitatea butoanelor landscape și text mărit.
- [ ] În două file, încearcă scrieri simultane pe aceeași carieră. Verifică writer lock și conflict CAS; verifică suspendare/relansare, fără pierderea ultimei revizii confirmate.
- [ ] Testează cotă insuficientă într-un profil QA (nu umple telefonul real deliberat). Confirmarea veche trebuie să rămână disponibilă. Nu șterge datele ca soluție.
- [ ] Testează import invalid, restart și ștergere într-un slot QA. Delete elimină și copia anterioară a acelui slot. Verifică exporturile celorlalte două.
- [ ] Instalează PWA, oprește conexiunea, reîncarcă și joacă; după confirmare închide și redeschide offline. Verifică DB nativă și rezultatul exact.
- [ ] Verifică actualizarea PWA .33→.34 pe staging, o revenire de cache și procedura de rollback într-un profil separat cu exporturi JSON. .33 nu citește indicatorii .34; nu șterge sloturi marcate indisponibile.

**GO** doar cu toate probele critice trecute, backup extern verificat, rezultate notate și aprobare explicită. **NO-GO** la pierdere, conflict nerezolvat, eroare de migrare, lipsa unui export valid sau blocarea oricărei probe native. Nu migra datele de producție pentru a testa patch-ul.
