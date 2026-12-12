# Audit CX — capturi și criterii de acceptare

## Probleme observate (nu cauze confirmate)

| ID | Captură | Observație | Prioritate și intervenție |
|---|---|---|---|
| CX01 | 39113.jpg | Home: două săgeți alăturate; funcțiile nu sunt clare din pictograme | P1: inspectează handler-ele; nume accesibile RO/EN, expand/collapse distinct de Back; ascunde Back la rădăcină numai dacă nu are destinație utilă; nu suprima o funcție existentă. |
| CX02 | 39111.jpg | Club identity: numele Q, culori și navigare laterală, restul aproape gol | P0: verifică date, tab activ, render, înălțime și starea de încărcare; dacă este doar rezumat, integrează în Overview cu aprobare; dacă are editare/istoric, oferă acces și valoare reală. |
| CX03 | 39107.jpg | Club identity: Back ocupă aproape toată lățimea, titlu jos, conținut tăiat spre dreapta | P0: antet compact sus și layout în flux; verifică grid tracks, flex shrink, scroll și CSS moștenit. |
| CX04 | 39109.jpg | Ecran cu imagine ilustrativă, Projects și Staff; Back foarte lat, conținut împins jos | P0: confirmă ruta reală și repară layoutul; rezumat cu proiecte, roluri, progres, cost/următoarea acțiune numai dacă datele există deja; imaginea secundară. |
| CX05 | 39101.jpg | Match: coloană cu replay/2×/All/Keys, butoane mari, text asistent înghesuit | P1: toolbar compact, teren prioritar, rezumat scurt cu detalii expandabile; energie/substituții/scor/minut și stări de simulare intacte. Nu modifica motorul, durata sau handler-ele. |
| CX06 | 39105.jpg | Transfers: Filters & sort prea mare; rânduri înalte și panou secundar | P1: toolbar după conținut, filtre active/vizibile, sortare și reset, păstrează compararea OVR, preț și club. |
| CX07 | 39103.jpg | Squad: Filters & sort, Analysis, Team prea mari; puține rânduri vizibile | P1: acțiuni compacte, rânduri actionabile 44 CSS px, OVR/energie/rol intacte; verifică starea filtrelor la Back. |
| CX08 | 39097.jpg | Squad secundar: trei jucători vizibili, Profile mare, Ability jos | P1: verifică traseul real și scopul distinct; profil accesibil, informație compactă, secțiuni lizibile; dacă dublează lotul principal, propune consolidare după testare. |
| CX09 | 39099.jpg | Calendar: Full season și cardurile Market/Review due date/Review contracts prea mari | P1: acțiuni compacte inline unde încape, evenimente prioritare, date reale, 0 contracte -> stare informativă/CTA justificat; nu elimina accesul la contracte. |

P0 blochează acceptarea. Nu se poate determina din imagini dacă paginile aparent goale sunt neimplementate, în încărcare, cu date lipsă ori defect CSS. Nu se afirmă că PASS 3 le-a provocat. Reproducerea cu/fără overlay este obligatorie.

## Contract CX pentru FIECARE rută și stare reală

1. **Scop:** ce întrebare a managerului rezolvă? Ce decizie permite? Este distinctă de altă pagină?
2. **Date și stări:** afișează numai date existente/validate; loading, eroare, zero rezultate, date incomplete au stări explicite și acțiune utilă dacă disponibilă. Nu confunda o pagină neimplementată cu un rezultat valid zero. Nu inventa valori.
3. **Navigare:** destinație, Back, expand/collapse, filtru, dialog și scroll până la ultima opțiune verificate. Păstrează contextul carierei și al selecției; fără rute moarte.
4. **Densitate:** toate componentele, inclusiv butoane izolate, headere, rânduri, carduri, panouri expandate, dropdown, modale și meniuri de meci. Aspect compact în stil Ligi, fără min-height/width artificial, hit area 44×44 CSS px fără suprapuneri. Text lung RO/EN integral ori accesibil prin detaliu.
5. **Brand:** MFW + Manager Football World vizibil pe shell și pagini standalone; Match Centre are identitate discretă persistentă; nu acoperă terenul sau datele. Respectă paleta reală și stema clubului. Nu obliga watermark peste tabele, nu adăuga reclamă internă.
6. **Decizie de produs:** KEEP / REPAIR / MERGE-PROPOSED / REMOVE-PROPOSED. Comasare/eliminare numai după inventarierea destinațiilor, acțiunilor, datelor, revenirii și acordul proprietarului. Nu șterge pagini pe baza unei capturi.
7. **Dovezi:** sursa/ruta, scenariul, viewport CSS, tema, limba, screenshot înainte/după, rezultat funcțional, feedback pe telefon. Fără verdict PASS pentru cazuri neexecutate.

## Brand system

- Denumire canonică: **Manager Football World**. Abreviere: **MFW**. Folosește exact aceste forme; nu Football Manager World sau alte variante.
- Header shell: combinație compactă de wordmark MFW și nume complet, separată de stema și numele clubului. Pe viewport îngust rearanjează în flux; nu micșora textul până devine ilizibil.
- Match Centre: branding în antetul/ramă deja existente și elementele grafice existente ale stadionului; nu overlay pe scor, teren, butoane, comentariu. Păstrează în special brandul în timpul simulării și la rezultat.
- Home, Squad, Market, Competitions, Calendar, Club, Finances, Inbox, carieră și pagini standalone: identitate consecventă, fără repetiții inutile pe fiecare card.
- Sloganul observat în grafica terenului, Start small. Dream big., poate fi păstrat acolo unde există; nu este obligatoriu pe fiecare ecran.
- Nu inventa o stemă, nu înlocui cluburile, nu modifica culorile tuturor temelor. Utilizează logo/wordmark autorizat din repo, dacă există. În lipsă, wordmark text, nu asset nou neaprobat.

## Gate

Inventariază din router/renderer/toate linkurile și acțiunile, nu doar meniul principal. Include pornire și recovery, onboarding dacă există, cariere mature și istorice, meci în progres / pauză / rezultat, fereastră transferuri deschisă/închisă, confirmări/deschideri dinamice și tot ce există în realitate. Matrice: 360×800, 390×844, 732×292, 800×360, 844×390, 1024×768, 1366×768, 1920×1080 CSS px, RO/EN, opt teme reale; verifică explicit expandat/restrâns, ecrane secundare, scroll până jos și navigare de întoarcere. Include inspecție fizică Android cu dimensiunile CSS reale, nu deduse din screenshot 1536×698. Starea actuală a gate-ului real: NEEXECUTAT. Nu accepta rezultatele geometrice ca dovadă a utilității sau integrării reale.
