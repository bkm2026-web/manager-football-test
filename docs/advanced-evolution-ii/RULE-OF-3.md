# MFW — Regula de 3 / Rule of 3

**Direcție globală de produs stabilită de owner, 12.12.2026. Aplicabilă întregului joc, tuturor propunerilor și tuturor schimbărilor viitoare.** Stare: regulă de design adoptată; conformitatea runtime și conversia sistemelor istorice nu sunt încă implementate sau certificate.

## 1. Regula obligatorie

Orice funcționalitate vizibilă utilizatorului care are niveluri de progresie, de complexitate, de calitate ori de dezvoltare trebuie să aibă **maximum 3 niveluri**:

| Nivel | Etichetă canonică | Semnificație |
|---|---|---|
| 1 | Basic | Accesibil, ușor de înțeles, funcțional și economic viabil. |
| 2 | Medium | Echilibru și beneficii suplimentare, cu costuri/compromisuri explicite. |
| 3 | Advanced | Capabilitate mai mare, costuri/riscuri/responsabilități proporționale. |

Un sistem poate avea unul sau două niveluri dacă acestea sunt suficiente. Nu inventa un nivel numai pentru a ajunge la trei. Nu introduce niveluri 4+, subniveluri A/B/C, stele sau redenumiri care maschează o scară mai lungă de upgrade-uri. Un proiect în construcție, un serviciu indisponibil sau lipsa unui contract reprezintă o stare, nu un nivel achiziționabil suplimentar.

Aceeași carieră și același motor pentru toți. Basic / Medium / Advanced sunt niveluri ale funcționalităților, nu ediții ale jocului, dificultăți obligatorii, paywall-uri sau selectoare globale. Managerul poate combina independent nivelurile departamentelor sale. Advanced nu trebuie să fie automat soluția optimă în orice situație.

RO/EN: păstrează etichetele canonice Basic, Medium, Advanced consecvente, cu descrieri localizate. Afișează întâi nivelul, beneficiul, costul și următoarea decizie. Detaliile suplimentare sunt opționale. Păstrează comenzile tactile de minimum 44px și navigarea compactă; preferă maximum trei opțiuni de progresie sau acțiuni principale relevante în același context. Evită sarcinile zilnice artificiale și meniurile redundante.

## 2. Distincția dintre niveluri și date

Regula se aplică scărilor de dezvoltare pe care managerul le alege sau le observă, nu numărului de entități din lumea fotbalului. Nu limitează la trei jucători, poziții, formații, cluburi, ligi, competiții, țări, sezoane, atribute, OVR, valori financiare, capacitate în locuri sau rânduri dintr-un registru. Nici temele grafice, monedele sau limbile existente nu sunt niveluri de progresie. Păstrează cele opt teme, RO/EN, monedele, cele trei sloturi și lumea existentă. Nu transforma datele continue în trei valori artificiale.

O alegere între trei strategii poate respecta spiritul regulii fără să creeze o ierarhie falsă. De exemplu, sponsorizările cu risc diferit sunt alternative, nu upgrade-uri care trebuie cumpărate în ordine. Dacă un sistem are trei moduri deja valide, reutilizează-le; nu adăuga o a doua scară.

## 3. Audit inițial pe baza Test

Baza exactă runtime P2B: `be245e38483dd5599f70ebcf06504b50f711339a`. CI și Pages PASS la acest commit. Auditul de mai jos este limitat la sursele consultate, nu inventar complet al UI.

În [js/r24-club.js](../../js/r24-club.js), `specs` declară stadion, academie, antrenament și medical nivelurile 1–5. Aceste patru scări trebuie consolidate în 1–3; nu sunt încă conforme. Staff coach, physio și scout au nivelurile achiziționabile 1–3 (0 = post absent); verifică afișarea și efectele înainte de a declara conformitate. Serviciile stadionului P2B au 0/1 (absent/activ), cu starea de proiect separată: păstrează sistemul simplu, fără niveluri noi artificiale. În [js/r23-manager-ui.js](../../js/r23-manager-ui.js) și modelul clubului, sponsorii actuali sunt două alternative sezoniere, local și performance, cu maximum un contract semnat pe sezon. P2C poate propune maximum trei alternative utile, nu o scară dublă de sponsori.

### Direcții orientative (nu valori finale, nu funcționalități implementate)

| Sistem | Basic | Medium | Advanced |
|---|---|---|---|
| Stadion | Local | Regional | Profesionist |
| Academie | Juniori | Dezvoltare | Elită |
| Centru de antrenament | Standard | Modern | Performanță |
| Medical | Recuperare | Prevenție | Specializat |
| Staff | Începător | Experimentat | Expert |
| Scouting | Local | Național | Internațional |
| Tactici | Simplificate | Echilibrate | Detaliate |
| Antrenament | Ușor | Normal | Intensiv |
| Sponsori (strategii) | Stabilitate / local | Audiență / attendance | Performanță |
| Suporteri | Local | Regional | Extins |
| Analiză adversar | Esențială | Detaliată | Completă |
| Media | Locală | Națională | Internațională |

Nu transforma exemplele în noi sisteme fără analiză: multe mecanici există deja. Nu confunda nivelul de acces/complexitate cu intensitatea fizică, calitatea jucătorului sau aria geografică dacă modelul actual nu susține acea semnificație.

## 4. Aplicarea în cariere existente

- Inventariază suprafețele UI, scările reale, fișierele domeniului, contractele, formulele de cost/beneficiu, evenimentele persistente și testele aferente. Marchează conform / neconform / nu este o scară / neverificat.
- Pentru fiecare scară cu peste trei niveluri propune o consolidare reală, nu doar redenumirea a cinci upgrade-uri. O posibilă grupare istorică pentru 1–5 este Basic = 1–2, Medium = 3–4, Advanced = 5, dar aceasta este doar o ipoteză de prezentare, nu o migrare aprobată. Nu genera două achiziții noi cu aceeași etichetă. Calibrează trecerile, costurile și beneficiile reale înaintea modificării.
- La citire, nu rescrie salvări. Păstrează exact capacitățile, beneficiile, costurile deja plătite, contractele, nivelul intern istoric, registrul, proiectele în curs și rezultatele sportive. Nu rotunji sau modifica retroactiv o investiție existentă. Detaliile tehnice istorice pot rămâne interne pentru replay și compatibilitate.
- Dacă sunt necesare reguli noi persistente, adoptă-le numai la o limită sigură și cu discriminare explicită de format conform politicii codec; vechiul cititor nu trebuie să interpreteze greșit un save nou. Testează toate nivelurile istorice 1–5, proiecte în curs, treceri viitoare, economii, cariere mature și roundtrip standard/compact; fără amestec între sloturi. Nu șterge datele site-ului.
- Nu modifica motorul unic, RNG sau jurnalul meciurilor ca efect secundar al consolidării. Menține aceleași rate și registre unde nu se schimbă explicit politica de gameplay.

## 5. P2C și ordinea de lucru

1. Confirmarea P2B este consemnată în handover. Verificarea fizică Android rămâne deschisă.
2. Următorul pas de dezvoltare: inventar Rule of 3 și propunere de consolidare a celor patru scări de infrastructură 1–5. Prioritizează fluxurile Club/Campus și financiar; stabilește compatibilitatea înainte de modificare. Nu efectua o conversie globală netestată.
3. P2C: adaptează propunerea comercială la regula de trei, reutilizând cele două contracte existente. Basic / local = stabilitate; Medium / attendance = risc legat de audiența reală; Advanced / performance = componentă dependentă de rezultate. Sunt trei strategii alternative, nu trei contracte simultane sau o progresie obligatorie. Nu promite că o strategie domină celelalte. A treia opțiune este doar candidat până la calibrare; valorile din P2B nu sunt aprobate ca valori finale.
4. Aplică regula la fiecare zonă viitoare (scouting, manager, media etc.), simplificând înainte de a extinde. Nu adăuga noi meniuri sau niveluri fără beneficiu pentru manager.

## 6. Format obligatoriu pentru propunerile viitoare

Pentru fiecare funcționalitate: problema managerului; starea actuală; maximum 3 niveluri (sau justificarea pentru 1–2 ori pentru o alegere fără niveluri); beneficiu, cost/risc și diferență reală; o decizie simplă în fluxul existent; efect asupra salvărilor și verificare concentrată. Dacă propunerea necesită un al patrulea nivel, redesenează sau simplifică. Nu ascunde nivelul suplimentar în alt meniu.

Criterii de acceptare pentru orice implementare: UI RO/EN nu oferă niveluri de progresie peste 3; nu există subniveluri mascate; tranziții și istoric validate; economie proporțională; funcționalitatea de bază rămâne viabilă; fără regresii în controale tactile, cariere, registre și cache offline. Pentru schimbări runtime, execută testele țintite și regenerarea oficială PWA; consemnează exact commitul Test, CI și Pages. Regula nu adaugă un nou gate de aprobare owner înainte de Test; producția rămâne HOLD până la gate-urile deja stabilite (Android/HTTPS/A01–A12/full .34 chain și GO owner). Nicio publicare în producție sau merge neautorizat.

## 7. Implementare și controlul regresiilor

Etapele A–C implementate în Test; dovezile exacte în handover-urile respective. D adaugă [inventarul și controlul global](HANDOVER-RULE3-D.md), verificări pentru cariera curentă și clarificări pentru datele istorice. CI D este obligatoriu; nu confunda auditul inițial cu certificare de producție. Scările din motorul istoric accesibil numai prin URL de recuperare nu sunt convertite automat. Valorile de preț și salariu, formațiile, atribuțiile poziționale, tipurile de sesiuni, competițiile și temele rămân alegeri sau date, nu trepte de progresie.
