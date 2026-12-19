# MGMT-21 · Cât durează promovarea cu toate deciziile delegate?

**Recomandare pentru echilibru** — păstrăm regulile actuale. În 26 din 27 de cariere, prima promovare a venit în primele cinci sezoane. În schimb, un club a rămas în aceeași divizie timp de 17 sezoane. Merită investigat de ce unele loturi competitive obțin repetat rezultate slabe. Un bonus general de promovare ar ajuta inclusiv cluburile care ajung deja constant în D1.

Am testat [MGMT-20 pe Test](https://github.com/bkm2026-web/manager-football-test/commit/b8685d956e6fa2e0cb9e5ee8ba15f5ee099b55fe) fără a modifica jocul. Sunt 27 de cluburi nou înființate, trei per țară, în ultima divizie disponibilă. Setul comun acoperă **270 de sezoane**, 7.320 de meciuri de campionat și 555 de meciuri de cupă cu asistent automat. Extensia adaugă 28 de sezoane, analizate separat.

## Prima promovare și drumul spre D1

| Țara | Start | Prima promovare, în ordinea 42 / 123 / 731 | Promovări / retrogradări | D1 până la S10 | Divizia după S10 |
|---|---|---|---|---|---|
| Anglia | D6 | 3 / 1 / 3 | 6 / 3 | 0 din 3 | D4 / D6 / D5 |
| România | D4 | 3 / 1 / 4 | 8 / 2 | 0 din 3 | D2 / D2 / D2 |
| Brazilia | D4 | 4 / 2 / 4 | 6 / 1 | 0 din 3 | D2 / D3 / D2 |
| Germania | D4 | 5 / 2 / 2 | 8 / 2 | 0 din 3 | D2 / D2 / D2 |
| Spania | D4 | 2 / — / 5 | 4 / 1 | 1 din 3 | D1 / D4 / D4 |
| Japonia | D3 | 2 / 5 / 4 | 6 / 0 | 3 din 3 | D1 / D1 / D1 |
| Portugalia | D3 | 4 / 2 / 2 | 7 / 1 | 3 din 3 | D1 / D1 / D1 |
| Danemarca | D2 | 3 / 2 / 3 | 5 / 2 | 3 din 3 | D1 / D1 / D1 |
| Africa de Sud | D2 | 5 / 2 / 3 | 4 / 1 | 3 din 3 | D1 / D1 / D1 |

Prima promovare a venit pentru 2 cluburi în S1, 11 cumulativ până la finalul S2, 17 până în S3, 22 până în S4 și 26 până în S5. Mediana a fost S3. Unicul club rămas fără promovare până în S5 a rămas în ultima ligă și în S10.

În D1 au jucat 13 cluburi. Toate cele 12 pornite din D2 sau D3 au ajuns acolo. Dintre cele 12 pornite din D4, nouă au câștigat cel puțin accesul în D2, însă numai Costa Azul a urcat în D1 până în S10. Cele trei cluburi engleze au plecat din D6 și niciunul nu a depășit D4. Numărul de promovări necesare și timpul petrecut în fiecare divizie diferă mult între grupe.

## La ce treaptă se pierde ritmul?

| Poziția în piramidă | Promovări / sezoane eligibile | Rată | Reper AI în aceleași clasamente |
|---|---:|---:|---:|
| Ultima divizie, inclusiv reveniri | 32 / 108 | 29,6% | 13,9% |
| Divizii intermediare de la D3 în jos | 15 / 62 | 24,2% | 16,0% |
| D2 în țări cu cel puțin trei divizii | 7 / 38 | 18,4% | 9,8% |
| Total fără D1 | 54 / 208 | 26,0% | 13,7% |

Pentru fiecare clasament am împărțit locurile de promovare ocupate de AI la numărul de adversari și am făcut media ratelor. Este o comparație descriptivă. Adversarii au loturi și resurse diferite, iar cluburile puternice părăsesc liga. Diferența nu demonstrează că motorul favorizează managerul.

**D2 merită urmărită separat.** Cluburile pornite din D4 au câștigat 1 promovare în 17 sezoane jucate în D2. Cele pornite din D3 au obținut 6 în 21. Față de al doilea adversar ca valoare a primului unsprezece, decalajul median la începutul sezonului a fost de −10,73 puncte OVR în primul grup și −2,18 în al doilea. Comparația amestecă țări și bugete diferite. În D3, toate țările luate împreună, au fost 19 promovări în 59 de sezoane.

- **Reveniri** — 43 de promovări au dus la un nivel nou pentru club, iar 11 au recuperat un nivel deja atins. Au fost 13 retrogradări. Eastbridge Town a promovat de patru ori și a avansat efectiv două divizii.
- **După promovare** — în 48 de cazuri avem sezonul următor complet. Au retrogradat imediat 9 cluburi delegate (18,8%) și 5 dintre cele 48 de echipe AI promovate odată cu ele (10,4%). Cele 6 promovări din S10 rămân fără verdict. Dintre cele 32 de ocazii observabile de a urca din nou imediat, niciuna nu a reușit. Niciunul dintre acele 32 de loturi nu era în primele două la începutul sezonului după indicatorul OVR folosit.
- **Ratările la limită** — în 20 din 154 de sezoane eligibile fără promovare au lipsit cel mult trei puncte până la locul doi, inclusiv cinci egalități la puncte pierdute la departajare. Șase cluburi au avut cel puțin cinci sezoane consecutive în aceeași ligă inferioară, fără să urce sau să coboare.

## Ce se vede la 17 sezoane

Am continuat cele trei cluburi din România și toate cazurile fără prima promovare la S10. Cele patru continuări pornesc din starea exactă de după S10. Cele 28 de sezoane suplimentare sunt un studiu de caz selectat după primele rezultate.

**România.** Stejarul Teghes, Viitorul Arges și Olimpia Sud au trecut prima dată din D3 în D2 în S5, S8 și S6. Viitorul a ratat la egalitate de puncte în S4. Toate trei au terminat S10 cu drept de participare în D2. Primele două au obținut promovarea în D1 în S11 și Olimpia Sud în S12. Stejarul a câștigat trei titluri consecutive în S15–S17, iar Viitorul a devenit campioană în S17 în propria simulare. În acel sezon, primul unsprezece teoretic al Viitorului pornea cu 9,36 puncte OVR sub mediana adversarilor. Merită investigat și acest rezultat în sens invers. În acest eșantion nu am reprodus un blocaj de 17 sezoane în Liga 3 din România.

**Spania.** Sierra Norte a rămas în D4 toate cele 17 sezoane. Cea mai bună clasare a fost locul 5 în S10, la șase puncte de promovare. În S4 și S5 lotul era între primele două după valoarea teoretică a titularilor, dar echipa a terminat pe locurile 9 și 7. În S13 a terminat ultima. Nicio restanță nu a fost înregistrată de audit în această carieră. Asta nu exclude restricții de buget.

**Următorul experiment propus** — mai multe inițializări pentru aceleași cluburi din Spania, România și Anglia. Comparați lotul disponibil cu titularii folosiți efectiv, energia, acoperirea posturilor și calitatea înlocuitorilor la plecări. Păstrați loturile și regulile inițiale identice între variante înainte de a testa o singură modificare. Trei cluburi pe țară și valori de inițializare comune nu permit estimarea unei probabilități naționale.

## Cum se reproduce

Cu Node.js din rădăcina proiectului, folosiți un director nou în afara depozitului. Păstrați acolo fișierele temporare și salvările.

```sh
work=$(mktemp -d)
node scripts/audit-mgmt21.mjs --run "$work" > "$work/result.json"
cmp "$work/result.json" docs/mgmt21-results.json
node --test tests/basic-current-mgmt14.test.mjs tests/basic-current-mgmt21.test.mjs
```

Varianta fără `--run` recitește toate sezoanele și refuză cariere incomplete. [Matricea](../scripts/mgmt21-clubs.json) fixează numele și inițializările. [Scriptul](../scripts/audit-mgmt21.mjs) folosește simulatorul MGMT-09 cu opțiunea `listing`. Acesta verifică înainte de fiecare pas delegarea formației, antrenamentului, contractelor, transferurilor, listării rezervelor și academiei, plus asistentul automat la startul meciurilor. Personalul și facilitățile nu au comenzi de delegare în acest flux și au rămas la nivelul inițial. Nicio intervenție manuală asupra lotului.

Cele 298 de sezoane distincte însumează 8.166 de meciuri de campionat, 654 de meciuri de cupă și 626 de tranzacții delegate. La fiecare trecere de sezon verificăm clasamentul arhivat, istoricul, apartenența la noua divizie, identitatea, delegarea și restaurarea salvării. În [rezultate](mgmt21-results.json), `runs` conține seria comună. `followUp` include din nou primele zece sezoane pentru continuitate. Numărați numai S11–S17 drept sezoane suplimentare.

- `to` este divizia câștigată pentru sezonul următor. `earnedD1` și `playedD1` separă calificarea de primul sezon jucat în D1. `stalled` măsoară cea mai lungă serie de sezoane consecutive fără schimbarea diviziei inferioare.
- `margin` este diferența de puncte față de ultimul loc promovabil. Clasamentul oficial decide la egalitate. În D1 indicatorul lipsește. `aiPeers` și `aiDropped` apar doar acolo unde putem urmări încă un sezon echipele promovate simultan.
- `xi` estimează cel mai bun 4-3-3 teoretic, la energie maximă, înainte de prima etapă. `gap` compară cu mediana adversarilor, iar `gapSecond` cu adversarul de pe ultimul loc promovabil după același criteriu. `strengthRank` numără adversarii strict superiori plus unu. Aceste valori nu surprind formația efectivă, schimbările sau oboseala.
