# RPG-01 · Progresia vizibilă

Versiune `r25.10.36-rpg01` · branch `Test`.

## Ce vede jucătorul

În **Acasă → Priorități** apare banda **Progres** cu nivelul clubului, misiunile îndeplinite și cel mai bun jucător. Apasă pe ea ca să deschizi fereastra cu detaliile:

| Element | Cum crește | Ce arată |
| --- | --- | --- |
| **Nivel jucător** (1–30) | 1 XP la 10 minute jucate, 5 XP pe meci, 15 XP pe gol | Nivel, bară spre nivelul următor, „▲ +N sezonul acesta” |
| **Trăsături** | Se deblochează la nivelurile 3, 6, 10 și 15 | Prima urmează atributul dominant, a doua și a treia depind de jucător, a patra este „Legenda clubului” |
| **Nivel club** | 10 XP pe punct în campionat, +500 la promovare, +300 la titlu, plus XP din misiuni | Nivel și XP-ul sezonului curent |
| **Nivel manager** și **rang** | 30 XP pe victorie, 10 pe egal, 40 pe victorie în cupă, 400 pe trofeu, 150 pe misiune | Antrenor de sat → local → regional → național → continental → Legendă a fotbalului |
| **Misiunile sezonului** (exact 3, regula de 3) | Se verifică la schimbarea sezonului | 1 · locul în clasament (cu două locuri mai sus decât sezonul trecut, sau jumătatea de sus în primul sezon); 2 · 900 de minute pentru jucătorii de cel mult 21 de ani; 3 · goluri (în sezoanele impare) sau fără restanțe salariale (în sezoanele pare) |

Curba: XP cumulat pentru nivelul L = k·L·(L−1). Pentru jucători k = 25, pentru club și manager k = 60. La început progresul vine des. Spre nivelurile mari vine rar, dar se simte.

## Ce NU face RPG-01

- Nu schimbă meciurile, antrenamentul, finanțele sau transferurile. Testul `tests/basic-current-rpg01.test.mjs` compară un sezon complet cu și fără stratul RPG: salvările, fără câmpurile `rpg`/`rpgVersion`, sunt identice.
- Trăsăturile descriu jucătorul. Efectele lor în meci vin în RPG-02, după măsurătorile `bal:depth` de dinainte și de după (AGENTS §9).
- Nu folosește energie, timere sau plăți (AGENTS §8.3).

## Salvări (AGENTS §3)

- Se activează numai pentru carierele **noi** create din interfață (`createCurrent({rpgVersion:1})`). Carierele existente rămân exact cum sunt: fără registru și fără bandă.
- Registrul `s.rpg` (~1–2 KB după câteva sezoane) păstrează doar ce nu se poate recalcula: XP-ul sezoanelor încheiate per jucător, XP-ul clubului, misiunile sezonului și ultimele 30 de bilanțuri. Nivelurile și trăsăturile se calculează la afișare.
- Actualizarea are loc într-un singur punct din `js/r23-career.js`: `commandCurrent` și `openSimulation().run` trec rezultatul prin `rpgObserve`. Funcțiile folosite ca ancore de scripturile de audit nu s-au schimbat.

## Fișiere

- `js/mfw-rpg.js` — reguli pure (curbe, trăsături, misiuni, registru), fără DOM și fără RNG.
- `js/mfw-rpg-ui.js` — banda din Acasă și fereastra de detalii (doar afișare).
- `css/mfw-rpg.css` — stiluri pe variabilele temei (UDS).
- `tests/basic-current-rpg01.test.mjs` — curbe, marcaj, un sezon complet, reîncărcare, simulare neschimbată.

## Următorii pași propuși

1. **RPG-02 · Efecte mici și măsurate.** Fiecare trăsătură primește un singur efect contextual (de exemplu „Finalizator”: +x la conversia ocaziilor din careu). Se activează printr-un marcaj nou de versiune, după `bal:depth:quick` înainte și după.
2. **RPG-03 · Arborele managerului.** Un punct la fiecare nivel de manager. Trei ramuri (Tactician, Negociator, Mentor), câte trei trepte. Comanda nouă `rpg-skill` trece prin `assertCurrentAction` și prin domeniile din `r24-core.js`.
3. **RPG-04 · Povești.** Evenimentele Dynasty și promisiunile devin carduri cu 2–3 alegeri și efectul afișat înainte de confirmare.
4. **Tehnic · încărcare.** Interfața încarcă 60 de scripturi clasice (~5–6 MB necomprimat). Pasul următor: bundler (esbuild) în CI și încărcare la cerere pentru `world-editor.js`, `r24-market.js` și dicționarul de limbă neselectat. În sesiunea RPG-01 nu a fost posibil, pentru că instalarea de pachete npm era blocată.
5. **Tehnic · nume.** Redenumirea funcțiilor cu sufixe de release (`debtRate178` etc.) se face pe domenii, câte unul, cu `npm test` verde după fiecare. Nu se ating ancorele folosite de `scripts/organization-*.cjs` și `progression-*.cjs`.
