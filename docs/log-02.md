# LOG-02 · Ce pot rezolva acum?

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-log02) · [Exemple din joc](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#log-02)

## Acasă → Priorități

Când un jucător lipsește de pe lista competiției, alerta arată numărul de locuri ocupate și limita listei. Aceste valori sunt diferite de numărul de jucători disponibili din lot. De exemplu, la 18 jucători înscriși pe 24 de locuri, toți cei 18 jucători din lot pot fi disponibili.

| Situație | Ce vezi | Ce poți face |
| --- | --- | --- |
| Cupa Națională, S8, ziua 237 | 22/22, doi neînscriși, editare din S9 | „Lista” îi arată întâi pe Emil Pavel și Denis Badea. Fereastra e închisă. La începutul sezonului viitor, verifică lista refăcută de joc. |
| Campionat, S1, ziua 1 | 17/24, un neînscris, până la E6 | „Editează” deschide lista la Mihai Oprea. Bifează-l și confirmă. Lotul trece de la 17/18 la 18/18 disponibili. |
| Accidentare, S28, ziua 6 | Refacere în ziua 30 | „Fișă” deschide profilul lui Vlad Crăciun. Cele 24 de zile rămase coincid cu data din alertă. |
| Contracte, S28, după etapa 1 | 15 contracte la final de sezon, negocieri după raport | „Vezi” deschide contractele scadente. Încheie raportul pentru a continua. |

Listele se modifică între meciuri. „Perioade și reguli” arată ferestrele calculate din calendarul carierei. Când lista e plină, eliberează un loc pentru a înscrie alt jucător. Contorul se actualizează la fiecare bifă. Poți confirma numai între 13 jucători și limita competiției. Modificările se aplică la confirmare. Regulile de joc și formatul salvării rămân neschimbate.

Dacă există și alte indisponibilități, „Lot” deschide filtrul corespunzător. Analiza pe post rămâne pe cardul Lot și pregătire. Alertele financiare arată data scadenței, iar cele pentru pregătire indică următoarea sesiune. Rămân cel mult trei priorități pe ecran.

## Reproducere

Folosește exporturile sintetice din [OPT-02](opt-02.md#reproducere) și o instalare locală Playwright cu Chromium. Scriptul generează separat cariera S1. Fiecare probă are propriul profil de browser. După instalarea aplicației, probele rulează offline.

```sh
export CHROMIUM=/usr/bin/chromium
node scripts/log-02.cjs ../opt02-qa/8-cup-kickoff.gz ../opt02-qa/28-next.gz
node scripts/audit-01.cjs ../opt02-qa/8-cup-kickoff.gz ../log02-audit
node --test --test-isolation=none tests/basic-current-context.test.mjs tests/basic-current-ucx-05.test.mjs
npm test
```

- În Chromium, la 640 × 360 și 1440 × 900, lista blocată nu permite confirmarea. La întoarcere în Acasă, alerta rămâne vizibilă.
- La 844 × 390, confirmarea se dezactivează cu 12 jucători selectați. După înscrierea celui de-al 18-lea, alerta dispare și lotul rămâne complet la redeschiderea offline. Am verificat separat fișa accidentatului și termenul contractelor.
- Într-o probă separată la 640 × 360, în engleză, deschide lista internațională din S28 înaintea primei etape. La 21/20, confirmarea se dezactivează și apare „Deselect: 1”. La revenirea la 20/20, confirmarea redevine disponibilă.
- Cele 20 de teste țintite includ ferestrele vechi și actuale, calendarele scurte, pauza, raportul, cupele și schimbarea sezonului.
- Auditul repetă aceleași 12 ecrane la trei dimensiuni și compară salvarea după navigare. Față de [AUD-01](aud-01-rute.csv), pe Acasă sunt zero butoane cu text tăiat la 640 și 844 px, față de câte unul înainte. Rămân butoane sub 44 px. Verificarea pe dispozitive Android fizice aparține etapei UX-02.

Urmează [LOG-03](mfw-rpg-roadmap.md#stabilizare-înainte-de-dev-09) pentru obiectivul sezonului, reperele personale și soldul clubului.

Pe versiunea finală, `npm test` a trecut cu 4/4 verificări statice, motor sincronizat, 177/177 Basic și 83/83 Free.
