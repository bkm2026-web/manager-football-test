# BAL-12 · Negocieri pentru titulari

[Deschide jocul de Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-bal12) · [Compară piețele din 79 de țări](https://bkm2026-web.github.io/manager-football-test/docs/titulari.html) · [Descarcă datele](titulari.csv)

## Cum faci o ofertă

Într-o carieră nouă, intră în **Transferuri → Cumpără → Titulari**. Alege postul și jucătorul din liga ta. Vezi estimarea OVR din scouting, condiția clubului, suma necesară, bugetul și salariul. Dacă ai deja jucătorul pe lista de urmărire și lipsește din ofertele obișnuite, folosește **Întreabă clubul**.

1. Propune 90%, 95% sau 100% din preț. Oferta este pentru o cumpărare definitivă cu adăugare în lot, salariu standard și contract de două sezoane. Poți deschide și o ofertă obișnuită pe același post.
2. Continuă în **Activitate**. Dacă propui prea puțin, clubul urcă suma cu cinci puncte procentuale pe rundă. Poți continua sau renunța. Negocierile expiră când avansezi ziua sportivă.
3. Confirmă doar dacă accepți suma și costul salarial. Trimiterea ofertei nu rezervă bani sau jucători. După semnare se actualizează soldul și ambele loturi. Un transfer intermediar poate invalida o negociere.

## Când acceptă clubul

Am păstrat calculul [BAL-07](bal-07.md). Comparăm titularul cu cea mai bună soluție eligibilă dintre prima rezervă disponibilă și cel mai bun jucător liber pe post. Protejăm numărul mai mare de titulari dintre formația preferată a clubului și 4-3-3. Un jucător indisponibil nu ține loc de rezervă.

| Diferență de valoare | Răspuns |
| --- | --- |
| Cel mult 3 OVR | Rămâne în selecția obișnuită a pieței, sub rezerva celorlalte reguli. |
| 4 OVR | Acceptă cel puțin 95% din preț. |
| 5–6 OVR | Cere prețul integral. |
| Peste 6 OVR sau fără agent liber eligibil pentru completarea lotului | Refuză. Majorarea sumei nu rezolvă lipsa de acoperire. |

Pragurile de 4 și 6 OVR sunt alegeri experimentale pentru Test. Oferta poate fi condiționată de buget, fereastra de transferuri, salarii și locurile din lot. Pentru comparație apar, când există, un jucător de la club și un agent liber, pe același post, cu taxa în buget. Dintre ofertele cluburilor acordăm prioritate aceluiași vânzător. Salariile și eligibilitatea se verifică din nou la transfer.

## Rezultate la fondare

Am creat **79 de cariere**, câte una în D5 din fiecare țară, cu inițializarea 7. Am comparat toate ofertele obișnuite cu aceleași piețe fără regula nouă. Listele au fost identice. Din **7.668 de titulari protejați**, 1.475 au pragul de 95%, 2.584 cer 100% și 3.609 au fost refuzați din motive sportive. Pentru fiecare refuz a existat cel puțin o ofertă obișnuită pe același post cu taxa în buget.

| Oferta inițială | Prag atins | Contraofertă necesară | Refuz sportiv |
| --- | ---: | ---: | ---: |
| 90% | 0 | 4.059 | 3.609 |
| 95% | 1.475 | 2.584 | 3.609 |
| 100% | 4.059 | 0 | 3.609 |

Tabelul aplică pragurile observate fiecărei oferte. Am executat efectiv **79 de transferuri**, câte unul pentru primul titular negociabil în buget din fiecare carieră. Am pornit de fiecare dată de la 90%. În 16 cariere am semnat la 95% în două runde, în celelalte 63 la 100% în trei. Am verificat debitul și intrarea în lot. Sumele individuale nu pot fi cheltuite toate din același buget. Eșantionul acoperă ziua inaugurală, nu efectul recrutării pe mai multe sezoane.

În [România](https://bkm2026-web.github.io/manager-football-test/docs/titulari.html?tara=ROU&oferta=95), dintre cei 124 de titulari protejați, 20 acceptă 95%, 31 cer prețul întreg, iar 73 rămân la club. În simularea cu FC Nucșoara, pentru Adrian Ene oferta a pornit la 12.870 €, a ajuns la 13.585 € și s-a încheiat la 14.300 €. Soldul a coborât de la 19.000 € la 4.700 € numai după confirmare.

## Compatibilitate și reproducere

Interfața activează `starterTalksVersion: 1` la fondare, împreună cu `retentionVersion: 1`. Salvările anterioare păstrează regulile la încărcare, import și repornire. În carierele BAL-07 compatibile, poți consulta refuzurile și alternativele. Pentru carierele fără protecția BAL-07, meniul anterior se păstrează. Sesiunile de negociere folosesc structura deja existentă. Nu schimbăm ofertele standard, delegarea, împrumuturile sau piața altor divizii.

```sh
npm run bal:starters -- ../titulari.csv
cmp ../titulari.csv docs/titulari.csv
node --test --test-isolation=none tests/free-bal07.test.mjs tests/free-bal12.test.mjs
npm run bal:depth:quick
npm test
```

Pentru a compara regulile anterioare în simulările de carieră poți folosi `BAL_11=1` cu `bal:depth:quick`. Testele tactice măsoară deciziile din meci. Ele nu înlocuiesc verificările tranzacțiilor.

## Verificări

- `npm test` a trecut cu codul 0 la rularea separată. Verificările statice au trecut 4/4, părțile motorului corespund, Basic a trecut 177/177 și Free 74/74.
- Testele dedicate BAL-07 și BAL-12 au trecut 11/11. Am verificat și anularea, expirarea cotației, lipsa înlocuitorului, refuzul peste buget și compatibilitatea la repornire.
- `npm run bal:starters` a reprodus integral CSV-ul. În Chromium am verificat toate cele 79 de țări plus totalul pentru fiecare procent, la 320 × 640, 390 × 844, 844 × 390 și 1440 × 900.
- Am testat dialogul în română și engleză, transferul după două contraoferte, alternativa după refuz, anularea confirmării și valoarea finală din IndexedDB. Am verificat și o carieră redeschisă offline. Dimensiunile testate în joc au fost 640 × 360, 844 × 390 și 1440 × 900.
- `npm run pwa:generate` a actualizat cache-ul offline. Intrările `index.html` și `start.html` sunt identice.

### Tactici

`npm run bal:depth:quick` a comparat 15 variante, patru inițializări și două momente de carieră, pe BAL-11 și BAL-12. Toate valorile publicate de script au rămas identice. Trei obiective de balans rămân deschise.

| Reper BAL-02 | Înainte | După | Țintă |
| --- | ---: | ---: | --- |
| Avantajul maxim al unei alegeri fixe, 4-5-1 | +8,8 | +8,8 | Cel mult +3 puncte |
| Dezavantajul maxim, 3-5-2 | −10,1 | −10,1 | Cel puțin −8 puncte |
| Adaptarea față de cea mai bună alegere fixă | +7,8 | +7,8 | Cel puțin +4 puncte |
| Mentalități care câștigă într-un context | 2 din 3 | 2 din 3 | Toate trei |
| Primul 11 slăbit | −25,1 | −25,1 | Cel mult −8 puncte |

Atacul și apărarea câștigă fiecare în cel puțin un context. Mentalitatea echilibrată rămâne de verificat. BAL-12 păstrează regulile meciurilor.
