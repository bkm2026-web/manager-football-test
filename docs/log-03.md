# LOG-03 · Obiectivul sezonului și soldul clubului

[Deschide jocul pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-log03) · [Exemplu interactiv din S8](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#log-03)

## Clasament și Palmares

Pe Acasă, cardul Clasament arată poziția, punctele și obiectivul campionatului curent. Dacă obiectivul e „Top 2”, locurile 1 și 2 îl îndeplinesc. În prima divizie, un club care trebuie să câștige campionatul vede „Locul 1”. La încheierea sezonului apare rezultatul obiectivului.

În **Club → Palmares → Repere personale**, managerul poate consulta totalul, ultimul prag atins și următorul prag pentru victorii în campionat, investiții finalizate și juniori promovați. Reperele includ sezonul în curs și rămân valabile indiferent de filtrul de sezon din istoricul trofeelor.

În cariera verificată, clubul ocupă primul loc cu 57 de puncte în sezonul 8. Cele 16 victorii din acest campionat sunt deja incluse în cele 132 de victorii din carieră. Următorul reper personal este 200. Acesta nu influențează promovarea.

## Finanțe

**Finanțe → Sold** afișează suma curentă și următoarea scadență. Atunci când există risc de deficit, avertizarea rămâne vizibilă. Fiecare estimare pornește de la același sold.

| Ce verifici | Unde | Exemplu din S8, ziua 237 |
| --- | --- | ---: |
| Bani în cont | Antet, Acasă și Finanțe | 25.425 EUR |
| Estimarea pentru ziua 265 | Calcul la scadență | 25.425 + 1.904 − 2.308 = 25.021 EUR |
| Estimarea pentru finalul sezonului | Prognoză până la finalul sezonului | 25.425 + 12.920 − 9.232 = 29.113 EUR |

Prognoza include deja următoarea scadență. Pentru operațiunile înregistrate, folosește **Finanțe → Operațiuni**. Pentru costuri, rezerve și structura plăților, deschide **Finanțe → Detalii**.

O alertă financiară din Priorități deschide direct calculul la scadență. În proba separată cu sold zero, 1.450 EUR de încasat și 1.874 EUR de plată, jocul arată un deficit de 424 EUR și un sold estimat de zero.

## Verificări

Folosește exportul sintetic din [OPT-02](opt-02.md#reproducere). Scriptul LOG-03 generează suplimentar un club cu sold zero, îl pregătește cu regulile curente și îl încarcă într-un profil separat. Testele folosesc Chromium prin Playwright.

```sh
export CHROMIUM=/usr/bin/chromium
node scripts/log-03.cjs ../opt02-qa/8-cup-kickoff.gz
node scripts/audit-01.cjs ../opt02-qa/8-cup-kickoff.gz ../log03-audit
node --test --test-isolation=none tests/basic-current-{cpx-05,cpx-01,ucx-05,uds-03,fr01-actions}.test.mjs
npm test
```

- `npm test` a trecut cu 4/4 verificări statice, motor sincronizat, 177/177 Basic și 83/83 Free.
- În română am verificat 640 × 360, 844 × 390 și 1440 × 900. În engleză am verificat 844 × 390. Am urmărit soldul, calculul, prognoza, redeschiderea offline și cele trei repere personale. Navigarea a păstrat conținutul salvării din IndexedDB.
- Auditul celor 12 ecrane la fiecare dintre cele trei dimensiuni a păstrat rezultatele din LOG-02. Au trecut cele 33 de teste țintite. Verificarea pe dispozitive Android reale rămâne la UX-02.
- Schimbările sunt de prezentare. Algoritmii financiari, obiectivele, pragurile, rutele și formatul salvărilor rămân aceleași.

Urmează [UX-01](mfw-rpg-roadmap.md#stabilizare-înainte-de-dev-09) pentru acces direct din alerte și carduri, începând cu posturile vacante din Staff.
