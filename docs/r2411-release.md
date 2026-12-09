# R24.1.1 — Club si administrarea carierei

Candidat incremental peste arhiva `MF-Football-World-R24.1-Candidat.zip` (SHA-256 `4e48aa75b9517b5740eba3258d6a5b6913d4e5a5ba87cf5ef0df7a936f11c721`). Cele 842 de fisiere de intrare au fost verificate fata de copia extrasa a bazei. Niciun release public si niciun checkout Git verificat.

## Experienta utilizatorului

- Navigare: Match / Squad / Market / Competition / Club, tradusa RO/EN. Club afiseaza identitatea, managerul, tara/divizia, lotul, formatia, victorii/promovari/titluri, bugetul de recrutare si istoricul sportiv existent. Nu introduce contabilitate, staff sau taxe noi.
- Fiecare cariera ocupata are butonul Manage career, care deschide sectiunea de administrare din Club. Exportul, restartul si stergerea sunt accesibile si din Club. Exportul ramane disponibil si in celelalte sectiuni, inclusiv in timpul meciului. Ambele actiuni distructive cer confirmare explicita. Anularea nu scrie nimic.
- Restart: foloseste acelasi seed, tara, manager, nume si culoare, reconstruind determinist starea de fondare cu catalogul nemodificat. Reseteaza divizia, sezonul, meciurile, progresul sportiv, transferurile, trofeele si tactica. Nu este o reluare din checkpoint. Pastreaza acelasi slot, nu sterge intai salvarea: noua stare este validata si comisa cu verificarea exacta a octetilor anteriori si readback. Exportati o copie inainte; actiunea nu poate fi anulata automat.
- Delete: elibereaza doar slotul selectat dupa confirmare si verificarea starii asteptate. Copiile deteriorate pot fi exportate sau sterse explicit, nu restartate. Nu se sterg datele browserului, celelalte sloturi sau salvarile vechi.
- In interfata standard nu mai exista buton, lista sau explicatie despre modul clasic ori R22. Meniurile vechi raman in cod dar sunt ascunse, chiar daca exista o cariera veche selectata. Au ramas selectoarele globale de limba/moneda/tema, linkurile legale si mecanismul de actualizare. Pentru proprietar: ruta tehnica `index.html?recovery=1`, pe aceeasi origine, afiseaza numai interfata de recuperare a carierelor arhivate. Nu exista link catre aceasta in interfata standard. Actualizarea din ruta de recuperare pastreaza parametrul. Informati individual utilizatorii vechi despre ruta, faceti export si validati deschiderea carierelor lor inainte de publicare. Nu exista migrare in motorul nou.

## Compatibilitate si verificari

Motoarele `js/r23-match.js`, `js/r23-career.js`, `js/engine.js`, configuratia Drive si cheile sloturilor sunt nemodificate. Nu se introduce format de salvare nou. Pentru rollback la RC1 anterior R24.1 ramane avertismentul formatului tactic `mf-r24.1`. R24.1 poate citi salvarile ramase din acest patch. Inaintea oricarei actualizari exportati fiecare cariera si nu stergeti datele site-ului.

- Static: 347/347.
- R23/R24: 105/105, inclusiv 6 teste noi (restart exact, cariera multisezon, esec de scriere, conflict, ruta de recuperare in VM, interfata declarativa).
- Offline/localizare/codec: 16/16.
- Chromium izolat: 13/13 probe, stocare simulata, resurse injectate, CSP eliminat pentru fixture. Verificare vizuala 390px si latimi 320/390/768/1440. Testul initial de navigare la URL a fost blocat de politica browserului; ramura de rutare a fost verificata separat in VM, iar interfata de recuperare a fost verificata cu stare DOM echivalenta in fixture. Nu este o validare a accesarii URL pe site real.
- Update VM: 8/8, folosind inventarele si octetii efectivi R24.1 / R24.1.1.
- Testele browser legacy in CI au fost redirectionate explicit catre ruta de recuperare; testul PWA al motorului nou include restart/delete. Aceste suite reale, Node24, migrarile istorice, Drive real si telefonul raman de validat. Node 22.16.0 a fost folosit local. Nu s-a rulat npm test integral.

Dovezi: `docs/r2411-qa/`. O proba de testare unitara a fost corectata pentru a transmite planul la finish. In urma verificarii vizuale, coloana Competition a fost latita ca sa nu rupa cuvantul la 390px. Urmatorul pas sportiv ramane R24.2: roluri individuale, opozitie tactica si decizii ale adversarului.
