# R25.10.31 — Continental Competition Governance

Candidat cumulativ nepublicat, baza exactă .30. Motor unic .25 și codec identice. Calificări continentale din sezonul precedent, toate cotele (321 cluburi, 79 asociații), tablouri cu preliminare și acces direct fără scor fictiv. Opt turnee continentale și Supercupa Europei arhivate canonic, inclusiv AI–AI; turneul mondial existent reutilizează aceste surse. Adoptare automată la rollover după guvernanța domestică; format `mf-r25.10.31`. Calendar comun după ligă; fazele de ligă, competițiile mondiale noi și acceptarea fizică rămân deschise. Raport `docs/r25-10-31-release.md`, dovezi `docs/r25-10-31-qa/`. NEXT .32 Global Club Competitions. Fără publicare sau merge.

---

> Actualizare R25.10.30: guvernanța națională este integrată în asociația carierei; vezi `r25-10-30-release.md` pentru regulile active și limite. Secțiunile de mai jos păstrează proiectarea istorică .29.

# MFW — arhitectura competițională țintă

## Contractul comun

O singură carieră, un singur calendar autoritar și un singur motor pentru toate meciurile noi complet simulate. Nivelurile național, continental și mondial nu sunt motoare. Nu se introduc sloturi sau registre paralele. Cheia logică a unei ediții trebuie să distingă nivelul, asociația/regiunea, competiția și sezonul. Ediția are participanți cu proveniența calificării, format, etape, rezultate confirmate, clasament/tablou, câștigător și arhivă. Meciurile viitoare nu au scor. Rezultatele istorice nu se rescriu. Etichetele trebuie să distingă eligibilitatea, pozițiile provizorii, tragerea confirmată și câștigătorii.

## Livrat în .29

MFW Competition Center, model de citire peste datele carierei. Niveluri Naționale/Continentale/Mondiale, Calendar și Lume. Navigare uniformă Clasament sau Tablou, Meciuri, Calificări, Mai multe (Prezentare, Statistici, Istoric, Regulament). Competițiile existente își păstrează regulile și denumirile MFW. Sursele de date sunt etichetate; nu se inventează scoruri lipsă. Supercupa Națională, Cupa Intercontinentală și Campionatul Mondial al Cluburilor sunt exclusiv propuneri vizibile ca atare; nu sunt active. Formatul mondial existent cu opt cluburi rămâne distinct.

## Etapa .30 propusă — guvernanță națională

- Campionat seniori și U20, Cupa Națională și Supercupa Națională, identități separate. Cupa rămâne internă, cu participanți din asociația respectivă.
- Supercupa Națională: propunere anuală la începutul sezonului, campioana D1 și câștigătoarea Cupei Naționale din sezonul precedent. În caz de dublă, vicecampioana. Teren neutru. Nicio calificare inventată înaintea existenței surselor de rezultate. Dacă sursele lipsesc, ediția este indisponibilă, nu completată artificial.
- Proiectarea înscrierilor din cupă către competițiile continentale în funcție de regulamentul asociației, cu departajarea suprapunerilor și eligibilitatea explicită; în .29 cotele sunt încă bazate pe clasamentul D1. Nu se acordă automat locuri suplimentare.
- Verificarea calendarului, a participării managerului și AI, a tuturor rundelor de cupă, a arhivei, a trofeelor și a restaurării în toate cele trei sloturi. Meciurile interne și externe au identități distincte. Fără suprapuneri imposibile pentru același club.

## Etapa continentală propusă

- Păstrarea Ligii de Elită, Cupei Federațiilor, Cupei Orizont și Supercupei Europei, ultima între câștigătoarele primelor două. Competițiile extraeuropene urmează particularitățile regiunilor MFW, nu obligatoriu trei niveluri identice.
- Extinderea trasabilității calificărilor și rezultatelor externe persistente. Formatele mai mari, fazele de ligă/grupe și tururile preliminare necesită reguli aprobate, cote și buget de performanță. Nicio copiere automată a formatului real UEFA în toate continentele.
- Orice nouă supercupă continentală trebuie definită prin surse reale din carieră și prin regulament regional, separat de Supercupa Națională.

## Etapa mondială propusă

- Cupa Intercontinentală MFW anuală: șase câștigătoare ale competițiilor continentale principale, tablou eliminatoriu cu acces etapizat. Definirea exactă a ordinii accesului este necesară înainte de activare.
- Campionatul Mondial al Cluburilor MFW: la patru sezoane, 32 cluburi, opt grupe de patru, primele două în optimi, apoi eliminare directă. Calificare prin campioni continentali și clasament multianual. Cotele, plafonul pe asociație, departajarea, redistribuirea locurilor, perioada de acumulare și calendarul se definesc și testează înaintea activării. Nu se preiau automat coeficienți FIFA reali.
- Cupa Mondială a Campionilor existentă (opt cluburi) rămâne activă până la o migrare versionată și aprobată. Istoricul vechi rămâne citibil sub formatul vechi; nu se acordă retroactiv titluri Intercontinentală sau Mondial 32.

## Gate-uri comune

Teste pe calificare, duplicări, egalități/penalty-uri, echipe eliminate, evenimente concomitente, câștigători și trofee, replays, continuitate cariere lungi, codec, backup/restore, performanță pe dispozitiv fizic și PWA HTTPS. RO/EN, opt teme, landscape compact și acces din Lume. Fără publicare sau merge fără aprobare explicită. Această foaie de parcurs nu declară implementate regulile viitoare.
