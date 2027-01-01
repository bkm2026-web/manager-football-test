# MGMT-20 – Dezvoltarea individuală a seniorilor AI

În 1.680 de perechi de rejucări, managerul a obținut 3.172 de puncte cu progresul AI activ și 3.173 fără el. Diferența directă a fost mică în eșantionul testat. În carierele complete, managerul a câștigat 26 de titluri în cele 45 de sezoane comune în D1, față de 25 anterior. Rezultatele diferă între țări, mai ales în privința promovării.

## Cum se acordă progresul

În campionatul activ, după închiderea ultimei ferestre de transfer, un senior AI poate primi anticipat **un singur punct din creșterea anuală**. La finalul fiecărei etape se verifică minutele de campionat și vârsta curentă.

| Vârsta | Minute necesare |
|---|---:|
| Până la 23 de ani | 900 |
| 24–27 de ani | 1.350 |
| Cel puțin 28 de ani | Fără avans |

Punctul merge la intervenții pentru portar, apărare pentru fundaș, pasă pentru mijlocaș și finalizare pentru atacant. Se respectă potențialul înregistrat, dacă există, și plafonul de 95. Jucătorii împrumutați de la manager sunt excluși. Minutele de cupă nu se adună la prag. Jucătorul trebuie să facă parte din lotul unui adversar din liga activă. Echipele simulate statistic și U20 rămân pe regulile lor.

[Profilul de pregătire](../js/r24-squad.js) păstrează valoarea inițială a atributului pentru fiecare beneficiar. La trecerea dintre sezoane, după închiderea competițiilor, [cariera](../js/r23-career.js) reface baza anuală pe copia de lucru înainte de succesiune, îmbătrânire și dezvoltare. Abia apoi se aplică progresul anual obișnuit. Salvările anterioare nu se rescriu la citire. Formulele motorului de meci, antrenamentul managerului și bugetele nu se modifică.

## Efectul direct asupra meciurilor

În sezonul 11 al celor 12 cariere, 926 de jucători au primit punctul anticipat. În 610 cazuri a crescut și OVR. Formula ponderată a postului poate păstra același OVR după rotunjire.

Din 332 de meciuri ale managerului, 105 au avut în lotul advers cel puțin un beneficiar. Pentru fiecare am comparat 16 perechi de simulări cu aceiași titulari, tactici, energie și valori inițiale ale generatorului aleatoriu. În control am retras punctul și am recalculat atributele derivate. Ritmul și încărcarea au rămas identice. Scorurile originale au fost reproduse înaintea comparației. La închiderea sezonului, în toate cele 12 cariere salvarea a fost identică cu cea obținută prin acordarea integrală a progresului la final, pornind de la același rezultat sportiv.

| Indicator al managerului | Fără avans | Cu avans |
|---|---:|---:|
| Puncte | 3.173 | 3.172 |
| Puncte pe meci | 1,889 | 1,888 |
| Victorii | 955 | 953 |

Repetările aceluiași meci nu sunt observații independente. Testul izolează execuția cu un prim 11 fix. Efectul asupra selecției, rezultatelor ulterioare și recrutării apare în comparația de carieră.

## Carieră completă, decizii delegate

Am comparat 60 de sezoane noi cu cele 60 de referință din [MGMT-19](mgmt19-preparation.md), verificate după amprenta fiecărei salvări. Ambele variante pornesc de la aceleași 12 salvări de la finalul sezonului 10. Simularea verifică înainte de fiecare pas delegarea echipei, pregătirii, contractelor, academiei, transferurilor și listării rezervelor. Asistentul automat gestionează meciurile. În fiecare variantă au fost 13.360 de meciuri de ligă, dintre care 1.660 ale managerului.

| Indicator | MGMT-19 | MGMT-20 |
|---|---:|---:|
| Puncte manager în 1.250 de meciuri din sezoanele comune D1 | 2.651 | 2.793 |
| Puncte pe meci în aceleași sezoane | 2,121 | 2,234 |
| Titluri în 45 de sezoane comune D1 | 25 | 26 |
| OVR titulari AI în aceleași sezoane | 81,63 | 81,75 |
| Accidentări AI la 100 de participări ale unei echipe în aceleași sezoane | 20,26 | 20,36 |
| Promovări / retrogradări manager în toate eșaloanele | 3 / 3 | 1 / 1 |

Pentru jucătorii prezenți la același club în loturile primului și ultimului meci din cele 45 de sezoane comune D1, creșterea medie a OVR în timpul campionatului a trecut de la zero la +0,310 pentru AI de maximum 23 de ani și +0,158 la 24–29 de ani. La 30+ a rămas zero. La manager, tinerii au câștigat în medie +3,559. Diferența de progres în timpul sezonului trebuie interpretată împreună cu evoluția anuală.

| Țară | Titluri / participări în D1 înainte | După |
|---|---:|---:|
| România | 0 / 10 | 2 / 10 |
| Brazilia | 0 / 6 | 0 / 5 |
| Anglia | Fără D1 | Fără D1 |
| Canada | 9 / 10 | 8 / 10 |
| Danemarca | 8 / 10 | 7 / 10 |
| Japonia | 8 / 10 | 9 / 10 |

**De urmărit.** În seria 123, clubul englez a rămas cinci sezoane în D5, iar cel brazilian a rămas în D2. Două cariere pe țară nu pot demonstra că progresul AI a cauzat aceste rezultate. Înainte de a modifica dificultatea sau de a adăuga efecte pentru staff, merită testate promovările cu mai multe cluburi și serii independente. În D1, nicio medie globală nu descrie singură diferențele dintre ligi.

## Reproducere

Folosește Node.js 24 și directoare separate, în afara depozitului. Directorul mfw17 conține salvările inițiale S10, iar mfw19 conține datele și salvările variantei noi din MGMT-19. Pentru fiecare serie, prima comandă rulează cariera până la finalul S15, a doua verifică separat S11. Salvează numai rezultatele agregate în proiect.

```sh
for c in ROU BRA ENG CAN DEN JPN; do
  for seed in 42 123; do
    key="${c}${seed}"
    node scripts/trace-mgmt19.cjs . ../mfw17 ../mfw20 "$key"
    node scripts/replay-mgmt20.cjs ../mfw17 ../replay20 "$key"
  done
done
node scripts/audit-mgmt19.mjs ../mfw19 ../mfw20 --mgmt20 ../replay20 > ../mgmt20.json
cmp ../mgmt20.json docs/mgmt20-results.json
```

[Rezultate pe sezoane și rejucări](mgmt20-results.json)
