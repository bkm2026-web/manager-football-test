# LOG-01 · Locul meciului și informațiile din carieră

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-log01) · [Compară momentele din carieră](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#log-01)

## Ce vede managerul

În semifinala reprodusă în [AUD-01](aud-01.md), echipa managerului apărea prima pe tabelă. Rezumatul spunea „Acasă”, iar sub el apărea „Teren neutru”. Acum cardul din Acasă indică o singură dată terenul neutru. Cupele folosesc această regulă inclusiv în calendar, în fișa clubului, în istoricul continental și în meciurile directe. În campionat se păstrează „Acasă” sau „Deplasare” și arena gazdei.

În meci, statisticile urmăresc ordinea echipelor de pe tabelă. În calendarul propriu, scorul și loviturile de departajare rămân din perspectiva clubului tău. La recrutare, suma pentru transferuri are eticheta „Buget transferuri”. Antetul și Finanțele arată soldul clubului. Regulile de joc, avantajul terenului, calculele, salvările și rutele au rămas neschimbate.

## Verificări la aceeași revizie

Am folosit două cariere QA. Fiecare rând reprezintă un moment separat. În fiecare moment am verificat soldul în antet, Acasă și Finanțe, locul și punctele în clasament, terenul în Acasă, Meci și Calendar, precum și eligibilitatea fiecărui jucător în Lot. Am comparat și conținutul salvării din IndexedDB cu originalul după navigare. Testele folosesc Chromium în modul offline după instalarea aplicației.

| Carieră și moment | Teren | Loc și puncte | Disponibili | Sold |
| --- | --- | --- | --- | ---: |
| S8 · ziua 237 · semifinală | Neutru | 1/20 · 57 | 22/24 | 25.425 EUR |
| S8 · ziua 237 · final 4–1 | Neutru | 1/20 · 57 | 22/24 | 26.751 EUR |
| S28 · ziua 6 · etapa 1 | Acasă | —/20 · 0 | 22/22 | 29.258 EUR |
| S28 · ziua 6 · final 4–2 | Acasă | 2/20 · 3 | 21/22 | 30.982 EUR |
| S28 · ziua 13 · etapa 2 | Deplasare | 2/20 · 3 | 22/23 | 9.232 EUR |

În S8, victoria din Cupă lasă punctajul de campionat la 57. În S28, înaintea primului meci de ligă, poziția este încă nedeterminată. Când cardul Lot recomandă un post, deschide lista filtrată. De exemplu, în prima etapă din S28 se văd inițial cei 9 fundași. Alege **Filtru → Toți jucătorii** pentru întregul lot.

Au trecut cele 24 de teste țintite pentru calendar, teren, istoric și pregătirea meciului. `npm test` a trecut cu verificările statice 4/4, fișierele motorului sincronizate, Basic 177/177 și Free 83/83.

## Reproducere

Folosește stările QA generate de [OPT-02](opt-02.md#reproducere), în directorul `../opt02-qa`. Pregătește a doua etapă prin acțiunea normală de avans din raport. Operația de mai jos scrie un fișier nou în directorul de probe și refuză suprascrierea.

```sh
node - <<'JS'
const C=require('./js/r23-career.js'),fs=require('node:fs'),z=require('node:zlib');
const s=C.unpack(z.gunzipSync(fs.readFileSync('../opt02-qa/28-next.gz')).toString());
const next=C.commandCurrent(s,{type:'next'});
fs.writeFileSync('../opt02-qa/away.gz',z.gzipSync(C.pack(next)),{flag:'wx'});
JS
export CHROMIUM=/usr/bin/chromium
node scripts/log-01.cjs ../opt02-qa/8-cup-kickoff.gz ../opt02-qa/8-cup-next.gz ../opt02-qa/28-kickoff.gz ../opt02-qa/28-next.gz ../opt02-qa/away.gz
node scripts/audit-01.cjs ../paired/ROU-1.json.gz ../log01-audit
node --test --test-isolation=none tests/free-04-21.cjs tests/basic-current-context.test.mjs tests/basic-current-matchart-02.test.mjs tests/free-bal02.cjs
npm test
```

Scriptul pentru LOG-01 alternează 844 × 390, 1440 × 900 și 640 × 360. Folosește exporturi de test pentru zile cu meci confirmat sau raport final. Auditul separat acoperă 12 ecrane la fiecare dintre aceste trei dimensiuni. Cele 36 de observații de interfață corespund fișierului [AUD-01](aud-01-rute.csv). Problemele de dimensiune ale butoanelor și textul scurtat din Priorități rămân în etapele UX. Urmează [LOG-02](mfw-rpg-roadmap.md#stabilizare-înainte-de-dev-09) pentru acțiuni, blocaje și termene.
