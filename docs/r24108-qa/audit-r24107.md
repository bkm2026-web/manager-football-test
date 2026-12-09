# R24.10.7 - Audit focalizat dupa Basic Refinement

Data: 9 decembrie 2026. Baza: `MF-Football-World-R24.10.7-Candidat.zip`, SHA-256 `ebc8f5b5478a5b604aa749d42bf642172971e9c625faccf18d76a93ded8564f7`, 1431 intrari, CRC verificat. Codul a fost inspectat din arhiva extrasa separat; arhiva originala nu a fost modificata. Nu exista un candidat nou, nu s-a publicat nimic. Auditul este focalizat, nu o certificare exhaustiva. Nu introduce noi gate-uri.

## 1. Corectie functionala prioritara - piata si inscrierea

`js/r24-market.js`, `resizeDeal`: dupa reducerea lotului, recomandarea primului 11 se calculeaza inainte ca `js/r23-career.js`, `command`, sa sincronizeze listele prin `B.syncRegistration`. Caz controlat valid, AND seed 42, Basic unificat: semnare libera portar suplimentar, lista de campionat de 18 care il exclude, suspendare introdusa controlat pentru portarul de rezerva. Oferta de vanzare pentru titularul eligibil este disponibila (3250 EUR). Comanda `market-sell`, `mode:reduce` esueaza cu `lineup`; `C.pack` al intrarii este identic. Nu s-a observat pierdere de date. Nu este o incidenta naturala masurata.

Workaround executat: inscrie al treilea portar in locul celui suspendat, apoi executa vanzarea. PASS: lot 18, lista 18, noul portar titular, sold 45250 EUR. Propunere: calculeaza eligibilitatea si primul 11 dupa sincronizarea listelor; verifica tranzactia atomica, restrictiile si acoperirea posturilor. Nu relaxa lista minima sau politica sanctiunilor.

## 2. Antrenament si comenzi fara efect

`js/r24-squad.js`, `command`: reaplicarea aceluiasi focus individual reseteaza progresul. Proba cu doua etape naturale AND seed 42: Pablo Lopez, focus team, progres 14/28 -> 0/28. Comanda repetata a fost apelata direct; selectorul nativ normal trimite eveniment de schimbare, deci nu afirmam ca simpla afisare a ecranului reseteaza progresul. Propunere: pastreaza progresul cand focusul este neschimbat.

`js/r23-career.js`, `command`: setarea capitanului null cand este deja null si delegarea lineup false cand este deja false au crescut revizia de la 0 la 1; restul starii a ramas identic. Evita trimiterea comenzilor identice din UI, pastrand semantica de retry/conflict si comanda manuala care dezactiveaza delegarea intentionat.

## 3. UX: prioritatile managerului

`js/r24-core.js`, `briefing`: disponibilitatile jucatorilor sunt adaugate inaintea avertismentelor financiare si scadentelor. `js/r23-manager-ui.js`, `dashboard`, afiseaza primele trei. Din inspectia codului, trei indisponibilitati pot ascunde o avertizare financiara importanta din dashboard (ea ramane in informarea completa). Propunere: ordonare dupa urgenta si termen, sumar grupat pe tip, fara campuri noi in salvare. Nicio schimbare de design general, teme sau identitate.

## 4. Continuitatea sportiva - decizii optionale, nu defecte certificate

`js/r23-career.js`, `enterNational` si `enterWorld`: `resetPlayer` seteaza energia la 100 pentru lotul turneului. Checkpoint natural reutilizat din R24.10.6, citit cu motorul actual: la deschiderea cupei, media lotului din campionat 79.07%, minim 46%; media cupei 100%, minim 100%. Acest lucru reflecta modelul de cupa separat. Daca se doreste continuitate, calibrarea recuperarii dupa calendar este de discutat; nu modifica automat regula si nu adauga sisteme.

`js/r23-match.js`, `runTo`, `incident`, `coach`: AI nu are schimbari voluntare pe criteriu de energie in timpul meciului; doar inlocuirea medicala automata. Schimbarile voluntare ale managerului sunt deja implementate. O rotatie Basic foarte simpla poate fi evaluata ulterior daca probele de joc arata o asimetrie deranjanta. Reactiile tactice complexe in meci raman Advanced.

## 5. Performanta si stocare

Pe checkpoint-ul natural de cinci sezoane reutilizat din R24.10.7, Node 22.16.0, stocare in memorie, warm-up, mediane din 15 masuratori (9 pentru trei sloturi): validare 8.561 ms, proiectie piata 3.000 ms, briefing 10.230 ms, citire+validare a celor trei copii compacte 32.502 ms, proiectie Club 3.134 ms. Proba punctuala, nu comparatie A/B, nu masuratoare pe telefon. `S.list` decodeaza si valideaza fiecare slot, `K.query` valideaza din nou starea pentru fiecare proiectie, `T.view` construieste oferte chiar cand fereastra este inchisa. Posibile optimizari: reutilizarea proiectiilor pentru aceeasi stare confirmata, sumar slot pe aceiasi bytes, separarea starii ferestrei de lista de oferte. Evita cache-ul bazat numai pe revizie, nu elimina validarea la citire/import/scriere si nu modifica formatul. Meniul si interfata nu au fost reprofilate in browser in acest audit.

Fondari sintetice (seed 42) cu motorul actual, dimensiuni UTF-8 efective:

| Tara | Cluburi nationale (inclusiv utilizator) | Standard | Compact |
|---|---:|---:|---:|
| AND | 19 | 112276 B | 32678 B |
| ROU | 63 | 354421 B | 99474 B |
| ENG | 93 | 515814 B | 140618 B |

Nu extrapola aceste trei fondari la durata maxima a carierei. Tarile mai mari merita folosite la o viitoare masuratoare justificata de stocare; nu este necesara migrarea acum. Nu sunt probe ale cotei reale sau ale memoriei fizice.

## Recomandare

Un singur patch optional R24.10.8 Basic Precision: corectie sincronizare inscrieri/vanzari, pastrare progres la acelasi focus, comenzi fara efect si ierarhizare informari. Optimizari suplimentare doar cu beneficiu masurat. Continuitatea energiei si rotatia AI sunt decizii sportive separate; niciuna nu trebuie introdusa automat. Nu recalibra economia, sanctiunile sau formulele generale fara dovada. Pastreaza identitatea, cele opt teme, RO/EN, accesul gratuit, un singur Basic, formatul si progresul carierelor. Nu relua suite istorice. Pentru patch, teste tintite + verificarile minimale conform tipului modificarilor. Nu este o conditie suplimentara de aprobare si nu presupune trecerea la Advanced.
