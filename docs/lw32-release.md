# Manager Fotbal — LW32 RC2, integrare pentru GitHub

Data: 5 decembrie 2026. Destinație: `bkm2026-web/manager-football`. Bază fixată: `dd8c055e0fe99881a9eab50aa6e5c961b5e6085d`, build `2.9.5-des08-beta`. Ramura de lucru: `codex/test-environment`, conform AGENTS.md. Candidat: `2.9.5-lw32-rc2`. Nicio publicare.

## Integrare

Motorul păstrează M6B + E1 + E2 + LW27B + LW28 + LW29J + LW31-D3. Istoricul vechi `3500fba8974ecff47b67f5c1ea98bcce03d9cbc0` este cu 15 commituri în urma main. Motorul main exact a fost reconstruit din patch-ul GitHub verificat prin Git blob SHA-1 `de2929a9f192f450f4c39ef35dd2088fe079d728`. Merge în trei căi între acel blob, motorul istoric și RC1 a ieșit cu cod 0, fără conflicte. Rezultatul inclus are Git blob `8ab32a4448227b52ef63cce73c7db169ea7f8f07`, SHA-256 `b0360348853caf840dc19869f3c5b3df24517d1e97bab354ae9b36c134bac415`. Modificările LW32 de sprijin decizional sunt în UI și CSS, nu în formulele sportive. D3 din RC1 modifică alegerea planului, nu formulele xG de bază.

Nu înlocuim UI-ul și CSS-ul DES-08 cu copii vechi: importatorul corectează punctual ghidul și adaugă blocuri LW32. Actualizează eticheta build și URL-urile versionate în ambele pagini active și manifest, regenerează SW cu scriptul actual din main. Păstrează toate celelalte fișiere (inclusiv aliasuri, fonturi, OAuth/Drive, analytics, index1.0.html, căi publice și istoricul repo). Păstrează testele actuale și adaugă probe LW31, LW32 și un test browser în suita existentă.

## Sprijin vizibil la decizie

| Ecran | Date și explicații | Acțiune |
|---|---|---|
| Meci / centru | Spațiu salarial, acoperire lot, statutul clubului | Legături către ecranele relevante |
| Tactică | Plan recomandat, motiv, energie, putere efectivă atac/apărare, mandat | Tactică / adversar / responsabilități |
| Finanțe | Salarii anualizate, venit eligibil, reper FFP 70%, capacitate teoretică, rezervă și stres venituri −20% | Contracte / redresare |
| Staff | Nivel responsabil, comparație costuri 3 vs. 5, costul upgrade-ului și eligibilitatea | Responsabilități |
| Piață | Necesar pe post, contracte expirante, origine ofertă, rating verificat sau estimat, preț + comision + 52 salarii săptămânale | Piață / contracte; oferta existentă |
| Facilități | Rezervă și opțiune de investiție sportivă, cost și beneficiu | Finanțe / cardul facilității |
| Academie / antrenamente | Juniori eligibili ca vârstă, potențial rar și explicație despre minute | Antrenamente / academie |
| Conducere | Încredere, reputație, obiective, eșecuri consecutive, protecția fondatorului | Evaluarea conducerii |
| Wizard | Reputație și încredere inițiale după scenariu și dificultate (LW31) | Configurare înainte de start |

Recomandările sunt estimări bazate pe starea curentă și formulele existente; nu garantează rezultate și nu aprobă acțiuni. Costul anual de transfer nu include bonusuri sau renegocieri. Valorile de capacitate nu sunt aprobare de semnare. Nivelul 5 poate aduce avantaj, nu promite victorii. Pentru salvări vechi după plecarea din clubul propriu, identitatea de proprietate nu se inventează.

## Validări efectiv realizate

- Comparație GitHub main vs. baza istorică, identificare 15 commituri ulterioare; blobul main exact verificat; merge motor în trei căi fără conflicte; syntax Node a trecut.
- 6/6 teste noi LW32 în VM pe motorul integrat și blocul de prezentare. Carieră sintetică România Liga IV, Expert, seed 2917; 11 rute cu panouri, estimare cost, ofertă reală de piață simulată, protecție club propriu, mandat manual, snapshot neschimbat pentru datele de club urmărite și navigație păstrată. Testele nu substituie browserul.
- 22/22 teste LW31 fără checkpoint istoric pe motorul integrat; inițializare 15 combinații, protecție/demitere, reputație, identitate club și salvare validată în testele de start. Probe suplimentare de recuperare efectuate anterior LW31 (raport separat).
- 117/117 verificări statice pe replica locală cu motorul integrat și UI LW32, dar activele complete DES-08 nu au fost importate local. Pe checkout-ul GitHub complet, importatorul repetă verificările cu inventarul real de resurse și raportează numărul rezultat.
- Transformarea importatorului a fost executată cu succes pe o replică locală (motor main exact, UI/active din arhiva de lucru, fără verificarea tuturor bloburilor DES-08); static 117/117, LW31 22/22, LW32 6/6 și syntax test browser. Log: `evidence/import-transform-replica.log`.
- Test browser LW32 nou inclus în suita PR, neexecutat aici. Browser/PWA și salvări reale rămân deschise, la fel și testele istorice care nu au putut fi rulate local fără istoricul Git. LW30 a validat două cariere de 100 sezoane pe LW29J, nu RC2 după D3. Rulați un test de anduranță suplimentar dacă se dorește certificare specifică RC2.

## Gate de producție

Importul nu publică. Scriptul refuză alt HEAD, alt origin, altă ramură, fișiere cu hash diferit sau checkout murdar. Construiește copia temporară din Git, verifică patch-ul, regenerează PWA, rulează static și testele dedicate înainte de a scrie fișierele în checkout. Verificarea integrală a transformării pe checkout-ul real DES-08 se face la import; nicio afirmație că PR-ul sau browserul au trecut înainte de execuție. După import, rulați suitele standard din repository și checklist-ul. Înainte de merge: backup al salvărilor și verificare pe cariere sintetice, nu datele reale ale utilizatorilor. Owner aprobă merge/deploy. Păstrați versiunea drept RC până la închiderea gate-urilor.
