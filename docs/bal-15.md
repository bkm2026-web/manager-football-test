# BAL-15 · Coeficienții țărilor

[Deschide jocul de Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-bal15) · [Compară cele 79 de țări](https://bkm2026-web.github.io/manager-football-test/docs/coeficienti.html) · [România, start 7](https://bkm2026-web.github.io/manager-football-test/docs/coeficienti.html?tara=ROU&start=7)

În **Club → Palmares → Cupe continentale → Coeficienții țărilor** poți selecta o țară și un sezon încheiat. Vezi locul pe continent, coeficientul și numărul de locuri în cupe. La **Cum se calculează?** găsești punctele fiecărui club. Poți intra și din **Calificări** în competițiile continentale sau D1.

## Ce influențează rezultatele externe

**Poziția țării se schimbă, iar numărul de locuri rămâne fix.** În 24 de cariere și 444 de sezoane am urmărit 35.076 de clasări naționale. Din 33.180 de comparații între sezoane consecutive, 11.062 au arătat o urcare, 11.636 o coborâre și 10.482 aceeași poziție. Nicio cotă nu s-a modificat. Am numărat 95.281 de participări ale unor cluburi absente în sezonul precedent, inclusiv reveniri.

În piramida actuală de 5 × 20, fiecare țară europeană trimite câte două echipe în Liga de Elită, Cupa Federațiilor și Cupa Orizont. Celelalte țări trimit câte două în competiția regională. Rezultatele interne și Cupa Națională stabilesc cine ocupă locurile după ediția inaugurală. Accesul ulterior la [Mondialul Cluburilor](bal-14.md) ține cont de titluri și de rezultatele continentale în ciclul de patru ani.

**Atractivitatea se calculează pentru fiecare club AI.** Am folosit media în D1, pe o scară de la 0 la 100. Motorul acordă 60% prestigiului și 40% bazei de suporteri, cu plafon la 50.000 de suporteri. Prestigiul ia în calcul inclusiv clasările interne din ultimele trei sezoane. Pentru fiecare sezon am păstrat același grup de cluburi la început și la final. Clubul managerului este exclus. Nu afișăm media pentru carierele fără această regulă.

În cele 444 de sezoane din țările managerilor am verificat 8.718 observații ale cluburilor AI. Recalcularea fără arhiva externă, păstrând clasamentele interne și identitățile cluburilor, a dat aceleași medii. Aceasta verifică dependența directă a formulei. Efectele indirecte prin încasări, jucători sau performanța internă necesită simulări separate.

## Evoluția coeficientului

Comparăm primul interval complet de cinci sezoane cu ultimele cinci din fiecare carieră. Fiecare dintre cele 24 de cariere are aceeași pondere. În graficul anual, numărul de cariere disponibile scade după S14. La S27 rămân două. Pozițiile se compară în interiorul fiecărui continent.

| Țară | Medie la S5 | Medie finală | Loc mediu la S5 | Loc mediu final | Locuri în cupe |
| --- | ---: | ---: | ---: | ---: | ---: |
| România | 14,48 | 15,49 | 16,04 | 15,58 | 6 |
| Anglia | 38,24 | 36,28 | 1,83 | 2,50 | 6 |
| Andorra | 1,56 | 2,80 | 51,33 | 48,96 | 6 |
| Gibraltar | 1,58 | 3,62 | 52,17 | 46,21 | 6 |
| San Marino | 1,46 | 2,28 | 52,38 | 49,42 | 6 |
| Brazilia | 25,42 | 27,48 | 2,21 | 1,50 | 2 |
| Canada | 15,63 | 16,29 | 3,83 | 3,33 | 2 |
| Papua Noua Guinee | 11,31 | 15,08 | 3,83 | 3,83 | 2 |

## Formula informativă

Am adaptat punctajul istoric al jocului la tablourile eliminatorii din carierele actuale. Acest clasament nu intervine în alocarea locurilor, tragerea la sorți, transferuri sau sponsorizări.

1. Un club primește 2 puncte la victorie, 1 la egal și 0 la înfrângere. Un egal decis la penalty-uri rămâne egal.
2. Fiecare tur jucat din ultimele patru aduce 1 punct suplimentar. Trecerea directă într-un tur nu acordă puncte pentru turul sărit. Trofeul aduce încă 2 puncte.
3. Adunăm punctele cluburilor țării, împărțim la numărul de participante și rotunjim la o zecimală. Folosim cele trei cupe europene sau cupa regională. Excludem supercupele, turneele mondiale și cupele interne.
4. Adunăm cel mult cinci medii anuale consecutive, începând de la ultimul sezon încheiat. La egalitate comparăm mediile anuale de la cea mai recentă spre cea mai veche, apoi codurile țărilor. Sezoanele cu arhive incomplete pentru un continent întrerup seria.

În [Gibraltar, start 11](https://bkm2026-web.github.io/manager-football-test/docs/coeficienti.html?tara=GIB&start=11), cele șase echipe au strâns 16 puncte în S18. Media a fost 2,7. Suma pe cinci sezoane a fost 1,8 + 2,5 + 4,2 + 6,3 + 2,7 = 17,5, locul 10 în Europa.

## Reproducere

Folosim tablourile și clasamentele din [BAL-11](bal-11.md), verificate față de sezoanele [BAL-13](bal-13.md) și edițiile [BAL-14](bal-14.md). Dacă există deja arhivele, începe direct cu `bal:coefficients`.

```sh
npm run bal:d1 -- --annual --json ../deceniu.json
npm run bal:rivals -- ../arhive ../deceniu.json
npm run bal:coefficients -- ../arhive
node --test --test-isolation=none tests/free-bal15.test.mjs
npm test
```

[Țări](coeficienti.csv) conține mediile pe carieră agregate pentru fiecare țară, [evoluție](evolutie.csv) conține mediile fiecărui sezon și numărul de cariere disponibile, iar [atractivitate](atractivitate.csv) include cele 444 de sezoane cu istoricul integral al diviziilor din țara managerului. Salvările și datele brute rămân în afara Git.
