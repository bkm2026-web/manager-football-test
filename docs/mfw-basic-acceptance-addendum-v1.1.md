# MFW Basic Acceptance 1.1 — completare

Se aplica impreuna cu B01-B22 din versiunea 1.0. B23-B40 sunt noi scenarii propuse. Total: 40 criterii, nu teste executate. Functiile optionale de viitor (3D, multiplayer, nationale, editor, cluburi multiple) nu sunt criterii de lansare Basic.

| ID | Scenariu | Rezultat obligatoriu |
|---|---|---|
| B23 | Profilul jucatorului din Squad, Market, Competition | Acelasi ID, apartenenta si fapte istorice; informatii estimate etichetate; filtre/cautare fara mutatie |
| B24 | Promovare junior, imprumut, liber, retragere, restart | Identitate unica, nicio reutilizare neintentionata a ID-urilor; restart fidel fondarii; date istorice pastrate |
| B25 | Slot comun: contract scadent, suspendare, meci, fereastra transfer | Ordine explicita, fara doua meciuri simultan sau selectie ilegala; scadente aplicate o data |
| B26 | Doua seturi de reguli competitionale si update in mijlocul unui sezon | Reguli versionate, calificari/departajari corecte; meciul inceput nu se rescrie |
| B27 | Doi fotbalisti cu aceeasi valoare, dar posturi/calitatile diferite; pregatire | Planul potrivit produce diferente observabile statistic; fara un singur plan universal dominant demonstrat in scenarii testate |
| B28 | Capitan, minute, rezultate slabe, antrenament si odihna | Moral/coeziune/energie au efect explicabil, limitat; nu se acumuleaza bonusuri prin vizitarea UI |
| B29 | Raport adversar si post-meci | Recomandarile folosesc fapte sau estimari marcate; statistici reconciliate; nu afirma cauze nedovedite |
| B30 | Scouting, lista de interes, oferte si expirare | Raport persistent cu provenienta/moment; valoare orientativa; niciun cost sau RNG sportiv schimbat prin browsing |
| B31 | Oferta acceptata, esec la commit, retry si expirare imprumut | Proprietate si contract unice; sold, angajamente si registre reconciliate; fara dubla plata |
| B32 | AI pe mai multe ferestre si niveluri ale lumii | Reguli esentiale respectate; loturi eligibile, constrangeri de resurse si istoric; nicio informatie ascunsa despre RNG viitor |
| B33 | Deschidere club extern in doua ordine diferite si reintalnire | Date autoritare identice; date derivate stabile; informatii necalculate absente sau marcate |
| B34 | Delegare antrenament/selectie, apoi preluare manuala | Managerul poate schimba responsabilitatea; automatizarea nu cheltuie bani neautorizat si nu modifica decizii confirmate |
| B35 | Accidentare, oferta, contract expirat si rezultat de cupa | Mesaje relevante cu link contextual, termen si stare; nicio duplicare; numai actiunile necesare blocheaza avansarea |
| B36 | Obiectiv ratat, suporteri nemultumiti si resurse insuficiente | Consecinte reale, explicate; cariera de fondator poate continua si se redresa, fara demitere sau succes fortat |
| B37 | Investitie in stadion/academie/staff si avansare | Cost unic; efectul apare la momentul corect, pe baza capacitatii/rolului; fara bonusuri multiple pentru acelasi fapt |
| B38 | Salvare veche, update in meci, doua file, import malformat si rollback | Conflict detectat sau scriere serializata; original recuperabil; importul respins in siguranta; nicio executie de cod importat |
| B39 | Catalog nou, limba/moneda/tema, ecrane pe telefon si offline | ID-uri si reguli existente pastrate; preferintele nu schimba RNG; navigare, contrast si touch utilizabile; probe fizice si bugete de performanta masurate |
| B40 | Laborator de echilibru si parcurs complet cu utilizatori | Seed-uri, tari, niveluri si strategii documentate; indicatori sportivi si financiari fara exploatari triviale in scenariile testate; feedback voluntar si blocaje raportate; niciun rezultat ajustat pentru retentie |

Nota: B25, B31, B38 necesita probe de esec, nu doar trasee de succes. B27, B32 si B40 cer distributii comparative, nu ca fiecare meci sa confirme un avantaj. B40 nu demonstreaza lipsa tuturor exploatarilor. Pentru B39, pragurile de performanta se definesc din baseline si dispozitive reale inaintea acceptantei. Un raport de testare statica nu substituie acceptanta de produs.
