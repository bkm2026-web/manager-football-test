# OPT-01 · Deschiderea carierei

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-opt01) · [Compară rezultatele](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#opt-01) · [Toate cele 48 de probe](opt-01-timpi.csv)

Meniul poate afișa cardurile carierelor fără să refacă de fiecare dată întregul istoric. Pentru a vedea efectul, deschide o carieră existentă, revino la meniu și reîncarcă aceeași filă. Poți continua și fără rezumatele temporare. Nu este necesară nicio conversie a carierei.

## Ce s-a măsurat

Am reluat [protocolul AUD-01](aud-01.md) pe versiunea de bază `bc1c788` și pe OPT-01. Cele două rulări folosesc aceleași fișiere QA, în aceeași ordine pentru fiecare scenariu. Tabelul arată mediana timpului total din trei reîncărcări în aceeași filă, în secunde. Timpul include încărcarea meniului și deschiderea carierei, fără pauza jucătorului. Datele istorice din AUD-01 rămân separate.

| Carieră | Normal înainte | Normal acum | CPU încetinit 4× înainte | CPU încetinit 4× acum | Reducere pe profilul încetinit |
| --- | ---: | ---: | ---: | ---: | ---: |
| S8 | 0,85 | 0,37 | 3,13 | 1,41 | 55% |
| S16 | 1,14 | 0,73 | 4,38 | 2,47 | 44% |
| S28 | 1,92 | 0,95 | 7,92 | 4,78 | 40% |
| S16, alături de S8 și S28 | 1,84 | 0,92 | 8,87 | 2,74 | 69% |

**Ținta propusă pentru S16 cu un slot a fost atinsă la mediană.** Pe profilul încetinit, măsurătorile individuale au fost 2,713 s, 2,472 s și 2,350 s. Una dintre probe a depășit 2,5 s. Cu trei sloturi, timpul median până la meniu a coborât de la 6,470 s la 1,118 s.

În S28, reluarea durează în continuare 4,78 s pe profilul încetinit. Sunt măsurători Chromium 156 la 844 × 390, cu memoria cache PWA activă în profilul de test și resurse servite local. O filă nouă poate avea nevoie de citirea tuturor sloturilor. Rezultatele pe telefoane reale, instalarea inițială și timpul pentru simularea sezonului se verifică separat.

## Ce se reutilizează

- [Lista carierelor](../js/r23-slots.js) ține câte un rezumat de afișare în `sessionStorage`, separat de salvări. Include datele de pe card, cum ar fi numele managerului și al echipei, țara, sezonul, identitatea vizuală și situația sportivă. Rezumatele sunt limitate la 4.096 de caractere fiecare. Nu stocăm acolo istoricul complet al carierei.
- La reîncărcarea în aceeași filă, rezumatul este verificat față de slot, versiune, limbă și conținutul salvării folosind SHA-256 prin Web Crypto. Acesta este un control de coerență pentru afișare. Deschiderea folosește exclusiv o stare obținută prin validarea completă a salvării. Un rezumat lipsă sau deteriorat, o cotă depășită ori un browser restrictiv permit revenirea la citirea obișnuită.
- Când lista trebuie să decodeze o carieră, poate păstra în memorie prima stare validată timp de cel mult 15 secunde. Este disponibilă pentru o singură deschidere a aceluiași slot cu aceiași octeți. Deschiderea altui slot sau schimbarea conținutului anulează reutilizarea.
- [Sesiunea locală](../js/r24-local-session.js) cere [rezumatul pentru prima afișare](../js/r24-core.js) în același pas în care se validează salvarea. [Interfața](../js/r23-manager-ui.js) îl folosește doar la prima afișare Acasă și doar dacă starea și conținutul au rămas aceleași. Scrierile, verificarea proprietarului, exportul, istoricul și restaurarea rămân pe traseele existente.

Cheile de salvare din IndexedDB și localStorage, formatul exporturilor și regulile sportive sunt neschimbate. Nu se introduc opțiuni pentru jucător.

## Verificări și reproducere

Comenzile se execută din rădăcina proiectului. Pentru generarea fișierelor QA folosește [instrucțiunile din AUD-01](aud-01.md#reproducere). Refolosește aceleași trei fișiere pentru ambele versiuni. Rulează măsurătorile de performanță separat de suita de teste.

```sh
export CHROMIUM=/usr/bin/chromium
s8=../paired/ROU-1.json.gz
s16=../extra/ROU-2.json.gz
s28=../previous/ROU-7-projects.json.gz
node scripts/audit-01-load.cjs "$s16"
node scripts/audit-01-load.cjs "$s16" "$s8" "$s28"
node scripts/audit-01-load.cjs "$s8"
node scripts/audit-01-load.cjs "$s28"
node scripts/audit-01.cjs "$s8" ../opt01-routes
node --test --test-isolation=none tests/free-opt01.test.mjs
npm test
```

- `npm test` a trecut integral. Verificări statice 4/4, fișiere motor sincronizate, Basic 177/177 și Free 81/81.
- Cele cinci teste OPT-01 verifică expirarea, utilizarea unică, schimbarea slotului, înlocuirea la aceeași revizie, invalidarea după limbă sau versiune, salvările compacte, datele deteriorate, accesul refuzat, citirile întârziate și controlul accesului la rezumat.
- Repetarea auditului la 640 × 360, 844 × 390 și 1440 × 900 a dat aceleași 36 de observații de interfață ca în AUD-01. Cele 33 de navigări offline au păstrat salvarea confirmată.
- Raportul permite compararea probelor la viteză normală și cu procesor încetinit. În CSV, `before` reprezintă baza și `post` reprezintă OPT-01. Timpii sunt în milisecunde.

În Chromium am verificat schimbarea limbii RO/EN, refacerea unui rezumat deteriorat și deschiderea cu accesul la sessionStorage blocat. A doua filă a rămas blocată la scriere cât timp prima avea cariera deschisă.

## Urmează OPT-02

Măsurăm trecerea zilei, meciul, salvarea și schimbarea sezonului. Comparăm rezultatele sportive pentru aceleași decizii. Păstrăm S28 și scenariul cu trei sloturi în verificările viitoare. Pentru OPT-03 măsurăm memoria ocupată de istoricul mare și de starea păstrată temporar la prima deschidere.
