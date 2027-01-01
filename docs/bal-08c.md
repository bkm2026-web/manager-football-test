# BAL-08c · Primul sezon după promovare

[Test · r25.10.36-bal08c](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-bal08c) · [Analiza anterioară](bal-08b.md) · [Roadmap MFW RPG](mfw-rpg-roadmap.md) · [Continuare în BAL-08d](bal-08d.md)

Într-o carieră nouă, după promovare, deschide **Acasă → Staff → Ce post întăresc după promovare?**. Recomandarea apare când un post are un deficit de cel puțin șase puncte față de noua divizie. O poți consulta și când alegi singur transferurile.

## Ce face stafful

1. **Compară posturile din formația ta.** Pentru o linie de patru fundași, stafful compară al patrulea fundaș al tău cu al patrulea fundaș al fiecărei rivale care poate acoperi poziția. Folosește valoarea jucătorilor pe postul de bază. Mediana este valoarea din mijlocul listei ordonate. Recomandarea arată postul cu diferența cea mai mare.
2. **Caută întăriri.** În modurile Asistat și Automat, când există un deficit de cel puțin șase puncte, stafful acordă prioritate jucătorilor care reduc diferențele pe posturi. Prețul, vârsta, salariul și calitatea rămân importante. Stafful poate alege o altă achiziție dacă oferta e mai bună. În modul Asistat, managerul păstrează controlul listei de vânzări.
3. **Păstrează bani pentru prima fereastră.** Dacă delegi și transferurile, și investițiile, iar lotul are loc pentru încă un jucător și un deficit important, stafful amână proiectele și angajările noi. Reia evaluarea la prima sosire prin piață, la închiderea ferestrei sau dacă dispar condițiile. Poate recepționa proiectele deja plătite. Poți continua să investești manual.

Regula durează un sezon după fiecare promovare confirmată. Se aplică în toate țările. La preluarea manuală a transferurilor, amânarea se ridică. Regulile de lichiditate, salariile și limitele de transfer rămân în vigoare. Carierele existente păstrează regulile anterioare, inclusiv la repornire.

## Ce am măsurat

Am comparat 12 cluburi promovate din D5 în D4 din România, Anglia, Brazilia și Gibraltar. Pentru fiecare club am reluat același moment dinaintea schimbării de sezon în patru configurații, cu regula anterioară și cu cea nouă. Cele 48 de perechi reprezintă 96 de sezoane simulate. Am verificat loturile pe posturi la intrarea în D4, cele 38 de etape și soldurile din registru.

În toate variantele stafful gestionează titularii, antrenamentul, contractele, transferurile în modul Asistat și academia. În tabel apar responsabilitățile suplimentare delegate după încheierea D5. Punctele sunt însumate pe cele 12 cluburi din fiecare rând.

| Investiții delegate | Puncte înainte → după | Retrogradări înainte → după | Jucători aduși înainte → după | Minutele noilor jucători înainte → după |
| --- | ---: | ---: | ---: | ---: |
| Niciuna | 650 → 642 | 0 → 0 | 9 → 9 | 23.215 → 23.630 |
| Campus | 620 → 640 | 0 → 0 | 9 → 9 | 23.215 → 23.520 |
| Personal | 606 → 634 | 1 → 0 | 6 → 6 | 18.275 → 19.040 |
| Campus și personal | 604 → 632 | 1 → 0 | 7 → 7 | 19.715 → 20.480 |

**Efectul este concentrat în câteva starturi.** În 11 perechi clubul a câștigat mai multe puncte, în 36 a obținut același punctaj și într-una a pierdut opt puncte. Ambele retrogradări evitate provin din același start din Anglia, repetat cu personal și cu personal plus campus. Cele 12 promovări în D3 au rămas aceleași, toate în Gibraltar. Dezechilibrul dintre țări rămâne deschis.

**Anglia, startul 11.** Cu ambele delegări, clubul avea un fundaș de 44 la ultimul loc de titular, față de 56 în liga nouă. Înainte, stafful comanda imediat un proiect pentru antrenor și cumpăra un fundaș de 50. După schimbare a păstrat banii și a adus un fundaș de 59. Clubul a urcat de pe locul 20 cu 27 de puncte pe locul 17 cu 36.

**România, startul 2.** Fără investiții delegate, în locul unui fundaș de 48 a venit un atacant de 53. Clubul a coborât de la 53 la 45 de puncte. Un jucător mai valoros poate îmbunătăți o poziție fără să asigure mai multe victorii.

**Costul.** La același număr de achiziții, 31, valoarea medie la sosire a crescut de la 49,77 la 52,10. Totalul plătit pe transferuri a crescut de la 366.000 € la 392.050 €. Proiectele și primele de semnare ale specialiștilor au scăzut de la 96.361 € la 86.867 €. Aceste valori nu includ toate salariile și costurile de întreținere.

## Reproducere și limite

```sh
node scripts/bal-promoted.mjs --countries ROU,ENG,BRA,GIB --seeds 2,7,11 --json ../bal-08c.json
node --test --test-isolation=none tests/free-bal08c.test.mjs
npm run bal:depth:quick
npm test
```

[Scriptul de comparație](../scripts/bal-promoted.mjs) folosește cariere sintetice și verifică starea la limita dintre sezoane. Pentru noile reguli se folosește marcajul `promotionPlanVersion: 1` împreună cu BAL-07. Comparația dezactivează marcajul doar în copia de test. Dacă o inițializare nu promovează în patru sezoane, scriptul semnalează cazul separat și oprește raportul. Nu deschide salvările managerilor. Pentru reproducerea [BAL-08b](bal-08b.md), folosește `BAL_08B=1` la comanda de simulare.

Eșantionul acoperă prima campanie în D4, cu transferuri asistate. Pragul de șase puncte este un parametru experimental. Urmează verificări în diviziile superioare și în cariere jucate manual. Pentru Gibraltar merită măsurate separat forța loturilor la intrarea în fiecare ligă și recrutarea rivalelor.

## Verificări pe Test

- `npm test` a trecut cu 4/4 grupe statice, verificarea părților motorului, 177 de teste Basic și 69 Free. Am regenerat fișierele offline prin `npm run pwa:generate`.
- `npm run bal:depth:quick` a produs rapoarte JSON identice înainte și după. Trei dintre cele cinci repere sunt atinse. Formația 4-5-1 păstrează avantajul de 7,8 puncte față de ținta de cel mult 3. Mentalitatea echilibrată nu câștigă niciunul dintre cele trei contexte. Adaptarea depășește cea mai bună alegere fixă cu 11,9 puncte.
- În Chromium, am verificat fondarea și reîncărcarea în D5, importul unui club promovat în D4, deschiderea recomandării și trecerea la transferuri manuale. Testul de import a acoperit 640 × 360, 844 × 390 și 1440 × 900. În două simulări cu transferuri și investiții manuale, starea de la începutul sezonului următor a rămas identică în afara marcajului de versiune.
