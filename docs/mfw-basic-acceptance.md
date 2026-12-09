# MFW Basic — matrice de acceptanta

Baza R24.1.3. Cerintele sunt teste de acceptanta propuse pentru implementarea urmatoare, nu teste deja trecute. Fiecare cerinta este obligatorie pentru Basic, exceptand unde este marcata ca etapa ulterioara. Parametrii de echilibru raman de calibrat.

| ID | Domeniu | Scenariu de acceptanta | Rezultat necesar |
|---|---|---|---|
| B01 | Core | Fondare in fiecare dintre cele 79 asociatii | Club in ultima divizie, identitate si lot valid, calendar valid |
| B02 | Core | Aceeasi stare + comanda + seed; comanda respinsa | Reproducere identica; respingerea nu modifica stare/RNG |
| B03 | Match | Rapid vs detaliat fara interventii | Acelasi scor, jurnal, statistici si stare finala |
| B04 | Match | Schimbare tactica, cartonas, accidentare, faza fixa | Doar viitorul este afectat; evenimentele produc scor si disponibilitate reale |
| B05 | Match/Squad | Eliminare si selectie in etapa urmatoare | Fara jucatori suspendati, accidentati indisponibili sau revenire ilegala |
| B06 | Squad | Antrenament, odihna, utilizare si final de sezon | Efecte vizibile, progres limitat de reguli; identitate si istoric pastrate |
| B07 | Squad | Expirarea contractului si promovarea juniorului | Tranzitie valida, niciun jucator dublat sau blocaj de lot |
| B08 | Market | Cumparare, vanzare, imprumut, liber | Cost si contract corecte; proprietate unica, transfer atomic logic, revenirea imprumutului |
| B09 | Market | Browsing, oferta invalida, reexecutare comanda | Nicio schimbare de bani sau RNG sportiv prin simpla explorare; fara plata dubla |
| B10 | Competition | Liga + cupa interna + cupa internationala | Calendar fara conflicte, rezultat unic, calificare bazata pe rezultate |
| B11 | Competition | Promovare, retrogradare, calificari | Apartenenta la divizii corecta, istoricul nu se rescrie |
| B12 | World AI | Reintalnire club dupa cateva sezoane | Club persistent, lot evoluat coerent, istoric real; fara statistici inventate |
| B13 | Club | Incasare, salarii, transfer, investitie | Sold reconciliat cu fluxurile; nicio dubla creditare; efectul investitiei vizibil |
| B14 | Club | Resurse reduse si rezultate slabe | Restrictii clare si cale de redresare; fara succes artificial sau soft-lock |
| B15 | Integration | Academie -> junior -> antrenament -> meci -> vanzare | Acelasi ID, statistici, proprietate, contract, resurse coerente |
| B16 | Integration | Promovare -> reputatie/suporteri -> venituri -> investitie -> lot | Progres castigat si legaturi observabile; niciun bonus acordat doar prin deschiderea UI |
| B17 | Save | Salvare veche + migrare + restore + mid-match | Original conservat; niciun rezultat schimbat; migrare explicita si reproductibila |
| B18 | Save | Restart, delete, export, conflict intre file | Confirmare, sloturi izolate, original protejat la eroare; restart fidel fondarii |
| B19 | UX | Meniu, cariera, preferinte, cinci taburi | Settings si administrare doar in meniu; fara Classic/R22 in interfata standard; fara Your journey duplicat |
| B20 | Platform | Telefon, desktop, offline, update PWA, stocare plina | Salvare si reluare verificata fizic; actualizare si fallback validate; raport CI real |
| B21 | Longevity | Cariere 1/5/10/25 sezoane, mai multe tari/seed-uri | Fara erori, cluburi/jucatori dublati, rezultate rescrise sau crestere nejustificata de stocare; masuratori de performanta |
| B22 | Product | Test voluntar cu utilizatori existenti | Pot lua deciziile esentiale si explica efectele; colectam feedback si verificam revenirea reala fara a pretinde concluzii reprezentative |

Gate-uri pentru fiecare patch: static + unitare domeniu + regresii R24.1.3 aplicabile + teste de compatibilitate specifice + test de parcurs UI. Pentru modificari de formule, utilizam comparatii sportive controlate si marcam diferentele intentionate; nu cerem paritate falsa cu formule schimbate. Pentru refactorizare pura cerem paritate. Nu consideram testele simulate echivalente cu un test real de PWA, Drive ori telefon. Nicio publicare automata.

## Baseline verificat in aceasta etapa

- Arhiva R24.1.3: 891 fisiere, integritate ZIP OK.
- Node v22.16.0.
- `npm run check:static`: 347/347 PASS.
- `npm run test:r2411`: 105/105 PASS, 0 FAIL.
- Catalog citit direct: 79 asociatii, 174 divizii, 2590 cluburi.
- Nu s-au rulat browserul real, PWA, Google Drive, Node 24, testele istorice de migrare ori suita integrala `npm test` in aceasta etapa.
- Nu s-a modificat codul activ, build-ul, salvarile sau repository-ul live. Aceste rezultate valideaza baza actuala, nu noua arhitectura propusa.
