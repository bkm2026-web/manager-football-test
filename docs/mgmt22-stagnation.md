# MGMT-22 · De ce stagnează unele cluburi cu deciziile delegate?

**Recomandare** — testați mai întâi pregătirea jucătorilor și felul în care antrenamentele pregătesc următorul meci. În reluări, uniformizarea pregătirii a schimbat mai mult punctajul cluburilor aflate în stagnare decât pe cel al celorlalte echipe din ligile inferioare. Avantajul unui pressing ridicat a fost asemănător în ambele grupuri și a avut un cost de energie. Regulile jocului rămân neschimbate.

## Ce s-a măsurat

Am reprodus [MGMT-21](https://github.com/bkm2026-web/manager-football-test/commit/2e761e531b2d783d2bbf47485b35e6eff0965d43) pentru toate cele 12 cluburi din cele patru țări în care a apărut stagnarea. Am păstrat delegarea formației, antrenamentului, contractelor, transferurilor, listării rezervelor și academiei, cu asistent automat la meciuri. Personalul și facilitățile au rămas la nivelul inițial. Cele 148 de salvări de final de sezon au coincis octet cu octet cu cele originale. Am reprodus evenimentele, scorul și starea finală a generatorului aleatoriu în toate cele 3.924 de meciuri de campionat. Cupele au fost simulate în cariere, dar nu intră în comparații.

| Grup | Sezoane | Meciuri | Puncte/meci | Diferență xG/meci | Diferență OVR titulari |
|---|---:|---:|---:|---:|---:|
| Stagnare în S1–S10 | 42 | 956 | 1,388 | +0,056 | +1,280 |
| Alte sezoane de ligă inferioară în S1–S10 | 74 | 1.970 | 1,582 | +0,320 | +0,482 |
| D1 în S1–S10 | 4 | 152 | 1,842 | +0,693 | −0,805 |
| Continuări separate S11–S17 | 28 | 846 | 1,548 | +0,356 | −2,652 |

Stagnarea înseamnă minimum cinci sezoane consecutive în aceeași divizie inferioară fără promovare sau retrogradare, în primii zece ani. Anul ieșirii din serie este exclus. Grupul de comparație include și alte sezoane ale acelorași cluburi. Fiecare meci are aceeași pondere. Diferențele sunt calculate din perspectiva clubului delegat. xG estimează golurile așteptate conform motorului. OVR este evaluarea titularilor pe posturile ocupate la start, înainte de efectele energiei și pregătirii.

**Valoarea lotului poate induce în eroare.** În 604 din 956 de meciuri de stagnare, titularii au avut OVR cel puțin egal cu adversarii. Totuși, jucătorii de câmp aveau în medie cu 5,27 puncte mai puțin la pase și cu 4,87 mai puțin la viteză. Aceste atribute intră în calculul paselor reușite. Și în restul ligilor inferioare au existat deficite la pase și viteză (4,46 și 4,71). Singure, ele nu explică diferența.

## Ce schimbă rezultatul unui meci

Fiecare probă pornește dintr-o copie a meciului înainte de start. Am păstrat terenul, adversarul, eligibilitatea și asistentul automat. Cele două variante comparate folosesc aceeași inițializare aleatorie. Reluările nu scriu în carieră. Pentru a evita selectarea unui rezultat favorabil, efectele sunt calculate pe două inițializări noi, separat de meciurile istorice. Referințele sunt 1,396 și 1,586 puncte/meci. Tabelul arată diferența față de referință, calculată din mediile afișate la trei zecimale.

| Probă izolată | Stagnare | Alte sezoane inferioare |
|---|---:|---:|
| Recomandarea standard de titulari în aceeași schemă | +0,005 | +0,006 |
| Energie 100 pentru ambele loturi | −0,118 | −0,126 |
| Pregătire uniformă pentru ambele loturi | +0,115 | −0,007 |
| Portari titulari cu aceeași valoare la intervenții | +0,017 | −0,013 |
| Pressing ridicat la start | +0,110 | +0,104 |
| Pressing redus la start | −0,019 | −0,081 |
| Construcție prin pase scurte | +0,050 | +0,028 |
| Construcție directă | −0,051 | −0,108 |
| 4-4-2 cu titulari recomandați pentru această schemă | −0,128 | −0,132 |

- **Selecția** a diferit ca jucători în doar 72 din 956 de meciuri. Delegarea folosește deja recomandarea motorului și poate acorda minute unui junior. Niciun titular al clubului delegat nu a început în afara postului natural în intervalele de stagnare.
- **Energia** a fost un avantaj la start, cu 98,58 în medie față de 92,82 la adversari. Refacerea ambelor echipe a eliminat acest avantaj. Testul nu exclude oboseala acumulată în timpul partidei.
- **Tactica** a început în toate cele 956 de meciuri cu 4-3-3, construcție mixtă, pressing echilibrat și linie medie. Asistentul poate adapta planul în timpul jocului. Cu pressing ridicat, cei 11 titulari inițiali, inclusiv cei înlocuiți, au încheiat cu 71,08 energie în loc de 79,40 înainte de recuperare. Asistentul a făcut în medie cu 0,62 schimbări mai mult. Rezultatele nu susțin folosirea automată a pressingului ridicat tot sezonul.

## Verificare separată a pregătirii

Am repetat proba cu două inițializări suplimentare, pe aceleași meciuri din ligile inferioare. Cu pregătire uniformă de ambele părți, grupul de stagnare a trecut de la 1,393 la 1,498 puncte/meci. Diferența xG a crescut de la +0,060 la +0,126. În grupul de comparație, punctajul a trecut de la 1,558 la 1,570. Schimbarea este aceeași ca direcție în ambele serii ale grupului de stagnare.

| Componentă uniformizată separat | Stagnare | Alte sezoane inferioare |
|---|---:|---:|
| Tehnică | +0,024 | +0,037 |
| Decizii | −0,041 | +0,020 |
| Calm la finalizare | +0,023 | +0,016 |
| Ritm de joc (sharpness) | +0,071 | +0,008 |
| Încărcare | 0,000 | +0,005 |

Cele cinci componente interacționează, iar efectele nu se adună. Valorile de referință pentru ambele loturi au fost 50 la tehnică, decizii și calm, 70 la ritm și 0 la încărcare. Uniformizarea schimbă atât nivelul absolut, cât și variația între jucători. Proba nu dovedește că managerul are un deficit de ritm sau că ar trebui crescut artificial. Componenta ritm a adus doar +0,013 la diferența xG, deși punctajul s-a mișcat mai mult.

## Șase trasee diferite

| Club | Serie | Meciuri | Puncte/meci | OVR față de adversar | Diferență xG/meci | Efect pregătire la reverificare |
|---|---|---:|---:|---:|---:|---:|
| Hillford Athletic | D5, S2–S9 | 176 | 1,222 | −1,655 | −0,176 | +0,122 |
| Westmere Rovers | D5, S4–S10 | 154 | 1,532 | +1,892 | +0,192 | +0,100 |
| Viitorul Arges | D3, S2–S7 | 132 | 1,402 | −1,479 | +0,080 | +0,242 |
| Estrela do Vale | D3, S5–S9 | 110 | 1,618 | +5,060 | +0,417 | 0,000 |
| União das Pedras | D4, S4–S9 | 144 | 1,535 | +2,936 | +0,391 | −0,035 |
| Sierra Norte | D4, S1–S10 | 240 | 1,217 | +1,830 | −0,239 | +0,150 |

**România.** Viitorul a jucat șase sezoane în D3 fără să urce. Titularii pierdeau 1,48 OVR față de adversari și portarul pierdea 5,23 la intervenții. Cu pregătire uniformă, ambele serii de verificare au adus mai multe puncte. Clubul a promovat natural în S8.

**Spania.** Prima decadă a lui Sierra Norte arată contrastul cel mai clar între avantajul OVR și calitatea ocaziilor. În S11–S17, echipa a coborât la −0,41 OVR, −0,432 diferență xG și 0,994 puncte/meci. Efectul uniformizării pregătirii în proba inițială a scăzut de la +0,131 la +0,003. Explicația primelor zece sezoane nu acoperă întreaga carieră.

**Brazilia.** Ambele cluburi au creat ocazii mai bune decât adversarii în medie. Uniformizarea pregătirii nu a produs un câștig consistent. Într-o ligă cu doar două promovări, superioritatea față de adversarul mediu poate să nu ajungă.

## Limite și pasul următor

Cluburile au fost selectate după rezultate. Meciurile din aceeași carieră sunt corelate. Alte inițializări ale meciului nu înseamnă cariere independente. Experimentul estimează efecte imediate, fără a propaga oboseala, accidentările, transferurile sau noul clasament în etapa următoare. Nu putem deduce câte promovări ar fi schimbat o variantă.

**MGMT-23 propus** — comparați în cariere complete, pe inițializări noi, delegarea actuală cu o variantă care adaptează pregătirea și planul la jucătorii disponibili. Izolați mai întâi pregătirea și tactica separat. Urmăriți promovările, retrogradările imediate, energia înaintea etapei următoare, accidentările și efectele asupra echipelor deja competitive.

## Reproducere

Din rădăcina proiectului, cu Node.js, fără salvări de intrare și fără publicarea datelor meciurilor individuale.

```sh
work=$(mktemp -d)
node scripts/audit-mgmt22.mjs > "$work/result.json"
cmp "$work/result.json" docs/mgmt22-results.json
node --test tests/basic-current-mgmt21.test.mjs tests/basic-current-mgmt22.test.mjs
```

[Reluarea carierelor](../scripts/mgmt22-replay.mjs) verifică rezultatele și delegarea. La auditul inițial am verificat suplimentar salvările locale MGMT-21. [Experimentele](../scripts/audit-mgmt22.mjs) refac echipele de start din jurnalul motorului. [Rezultatele](mgmt22-results.json) sunt agregate pe grup și sezon.

În `trials`, ordinea valorilor este punctajul mediu pe cele două serii noi, golaverajul mediu, diferența medie xG, punctajul cu inițializarea istorică și punctajele separate ale celor două serii noi. În `confirmation` sunt punctajul mediu, diferența medie xG și cele două punctaje separate. În `rows`, `ppg` urmează ordinea din `variants`. Subgrupurile pe club sunt deja incluse în totaluri.
