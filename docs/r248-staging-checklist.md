# R24.8 — Checklist de acceptanță reală (neexecutată pe producție)

Scop: candidat pe origine separată, date sintetice; nu copiem cariere reale sau token-uri fără acord. Nu publicăm și nu modificăm main. R24.8 păstrează formatul `mf-r24.7d4` și toate formatele anterioare; exportul JSON rămâne portabil. Arhiva include CNAME de proiect neschimbat pentru compatibilitate; **staging nu trebuie să configureze domeniul de producție** (elimină CNAME numai din copia de staging, nu din candidatul canonic). Aceste probe sunt NOT RUN, cu excepția dovezilor explicit marcate în raportul livrării.

| Gate | Procedură pe staging | Rezultat obligatoriu | Stare la R24.8 |
|---|---|---|---|
| G1 | Checkout cu istoricul integral, compară ZIP cu main, PR fără merge; Node24, `npm ci`, `npm test` | SHA/commit, CI verde inclusiv 6 migrări | BLOCKED în ZIP / Node22 |
| G2 | Desktop Chromium, trei sloturi de test; standard și compact, export fișiere externe, import valid și invalid | Hash JSON identic; eroare fără pierdere a originalului | VM/izolat parțial; origin BLOCKED |
| G3 | Două file deschise pe aceeași carieră, acțiuni aproape simultane, import la slot ocupat | Conflict sigur sau scrieri serializate, fără progres pierdut | NOT RUN real |
| G4 | Trei cariere lungi pe origine de test, măsoară quota, latenta commit/restore, RAM; forțează quota prin date sintetice | Eroare explicită, retry, original recuperabil; praguri de performanță convenite pe dispozitive | NOT RUN real |
| G5 | Instalează R24.7D.4 pe origine HTTPS separată, meci minut 15; export înainte de update; upgrade la R24.8, reluare, offline, refresh, rețea întreruptă, rollback | Nicio modificare rezultat/RNG, vechea copie disponibilă, cache și salvări intacte | 8/8 VM; PWA reală NOT RUN |
| G6 | Android fizic și desktop; RO/EN, monedă/temă, cinci taburi, înscrieri, piață, cupă, delegare, restart pe slot sintetic | Touch, contrast, overflow, durate măsurate; decizii explicabile | Chromium injectat 390 px; fizic NOT RUN |
| G7 | R22 clasic și Drive cu cont de test autorizat, două dispozitive, export/restore, conflict, offline/reconnect | Copii divergente păstrate, autorizare și backup confirmate; fără date reale | NOT RUN |
| G8 | Cazuri adverse: sancțiuni pe același post în categorii diferite, contracte/împrumut la rollover, costuri salarii, ofertă expirată, lot maxim | Nicio selecție ilegală după politica aprobată; reconciliere și cale de redresare | Model/fixture parțial, politica neaprobată |
| G9 | Proprietarul confirmă matricea, limitele lumii, eligibilitatea și obiectivele de calibrare | Contractul Basic îndeplinit sau revizuit explicit cu versiune nouă | PENDING |
| G10 | Utilizatori voluntari, fără date personale obligatorii; fondare, primul meci, decizii de lot, salvare/continuare, revenire voluntară | Feedback și blocaje documentate, fără afirmații reprezentative nejustificate | NOT RUN |

**NO-GO** dacă lipsesc G1–G10 sau există risc de pierdere a progresului. Nicio aprobare implicită din simpla continuare a dezvoltării. Online O01–O12 are gate separat; nu există multiplayer funcțional.
