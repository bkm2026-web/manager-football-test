# Dezvoltare - verificari esentiale Basic actual

Valabil pentru motorul reconstruit, editia unificata `mf-r24.8.3` si versiunile care continua aceasta arhitectura. Documentatia anterioara este istorica si nu este o lista de conditii de aprobare.

## Flux curent - QA minimal

```sh
npm test
```

Pentru modificari de motor sau schimbari care pot afecta regulile si salvarea, ruleaza verificarea statica esentiala si cele 86 de teste functionale Basic. Pentru schimbari strict vizuale, foloseste controlul static si smoke UI. Pentru modificari doar in documentatie, nu relua verificarile runtime. La candidatul final, ruleaza o singura data `npm test`. Nu necesita istoricul Git, instalarea pachetelor npm sau Chromium. Node 22.16.0 este mediul verificat la aceasta livrare, nu o cerinta de aprobare. `npm run test:basic`, `test:unit` si `test:engine` sunt aceeasi suita; nu le rula consecutiv.

| Comanda | Cand se foloseste |
|---|---|
| `npm run check:static` | Patru grupe: pornirea Basic si ordinea modulelor, resurse locale actuale, sintaxa JavaScript, inventarul cache curent. Fiecare fisier este citit o singura data; fara asertiuni duplicate sau verificari ale politicilor vechi. |
| `npm test` | Pentru modificari de motor sau de salvare si pentru candidatul final: control static + 86 teste functionale actuale. |
| `npm run test:season` | Cand se schimba motorul, calendarul sau economia: un singur sezon natural al noului Basic implicit (AND, seed 2026), inclusiv transferuri, cupe si rollover. Alege tara relevanta cu `npm run test:season -- ROU`; doua sau mai multe tari doar daca schimbarea o justifica, de exemplu `npm run test:season -- AND CAN`. |
| `npm run test:browser` | Smoke UI pentru schimbari vizuale. In R24.11: fondare, previzualizare, preferinte, teme, persistenta si restaurare separata. Probele anterioare raman disponibile manual pentru modificarile relevante ale sectiunilor lor. Necesita Python Playwright si Chromium; `MF_CHROMIUM` poate indica executabilul. Nu certifica PWA pe telefon real. |
| `npm run pwa:generate` | Numai cand se modifica resurse runtime; actualizeaza inventarul de cache al aplicatiei existente. |

Proba optionala R24.10.8 (`docs/r24108-release.md`) este focalizata pe corectiile si rezumatele din patch; nu se ruleaza automat. Benchmarkul optional R24.10.7 (`docs/r24107-release.md`) este destinat numai modificarilor de performanta relevante, nu fluxului de rutina.

Nu repeta verificari deja executate pe acelasi runtime, nu insuma artificial asertiuni si nu compara automat cu arhive anterioare. Controlul cache-ului ramane o verificare statica rapida, necesara pentru pornirea versiunii actuale; nu este test PWA real. Pentru echilibrare, foloseste scenariile suplimentare doar in functie de modificarea concreta. Scriptul curent `scripts/check-r2483-long.mjs` permite cariere sintetice pe mai multe sezoane: `MFW_UNIFIED=1 node scripts/check-r2483-long.mjs /tmp/and.json AND 2026 10 calibrated active terms`. Nu este necesar un nou audit multianual la fiecare corectie de UI sau cod minor.

Nu rula automat suitele Master, Classic, Challenge, vechile simulari economice, migrarile istorice, suitele de compatibilitate cu arhive anterioare, matricele exhaustive de browser/PWA, Drive sau testele specifice vechiului motor. Fisierele si rapoartele lor raman ca istoric tehnic, nu ca obligatii curente. Lista veche de comenzi se afla in `docs/qa-archive/package-scripts-r2483.json`.

## Reguli de lucru

Pastreaza o singura editie Basic pentru carierele noi, opt teme gratuite si selectorul lor in meniul principal. Nu schimba formatul, cheile, identitatile sau progresul carierelor existente fara o decizie explicita. Nu declara teste neexecutate ca trecute. Verificarile tehnice sunt proportionale cu schimbarea, nu checklisturi suplimentare de aprobare. Cele doua puncte stabilite de proprietar raman economia/contractele AI si politica sanctiunilor. Aprobarea si publicarea raman decizia explicita a proprietarului.

Pentru R24.11.3, proba browser tintita a finantelor este `python scripts/check-r24-11-3-finance-isolated.py . /tmp/mfw-finance/browser.json`. Ruleaza numai pentru schimbari relevante ale regulilor/avertizarilor financiare; pastreaza testele compacte anterioare pentru schimbari generale de layout.

## R24.12.1 — verificări focalizate de informație

`npm run test:ui-info` verifică proiecțiile Acasă/Finanțe și Lot/Piață folosind sursa curentă și date sintetice. Nu verifică DOM, layout sau focus. `npm run test:browser` indică proba focalizată R24.12.1; raportează BLOCKED dacă executabilul lipsește. Livrarea curentă are 86 teste funcționale trecute și browser BLOCKED. Rapoartele vechi rămân istorice.
