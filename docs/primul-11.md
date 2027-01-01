# Primul 11 · selecție manuală, posturi stabile, delegare

Build `2.9.3-beta`. Bază `c78d2a5` din `main`, build `2.9.2-beta`, 4 decembrie 2026.

## Problema

Jucătorii apăreau pe alt post sau erau înlocuiți, și în modul Automat, și în Manual. Cauzele, verificate în cod și în joc:

1. **Selecția manuală nu era o regulă.** `arrange22` completa fiecare poziție întâi din aceeași grupă (P, F, M, A); selecția din Lot primea doar un bonus de +100. Cu 5 fundași aleși în 4-4-2, un fundaș ales rămânea pe bancă, iar un mijlocaș neales intra pe MR.
2. **Posturile depindeau de ordinea completării.** Pozițiile se completau pe rând, cu cel mai bun jucător rămas; o schimbare de formă sau moral putea muta un titular.
3. **Delegarea „Primul 11” ștergea fixările.** Când stafful alegea titularii, codul ștergea toate pozițiile fixate în Tactică (`delete x.player`).

## Ce s-a schimbat

- **Cine joacă și unde joacă sunt decizii separate.** Întâi se stabilesc cei 11, apoi posturile.
- **Manual este regulă.** După aplicarea fixărilor din Tactică, jucătorii aleși și disponibili ocupă cu prioritate locurile rămase, inclusiv în afara postului. Locurile libere se completează automat.
- **Posturi stabile.** Un titular păstrează postul din primul 11 de dinaintea meciului, dacă postul este din grupa lui. Restul primesc cea mai bună potrivire rămasă (`place29`), determinist. Reorganizările din timpul meciului nu se păstrează la meciul următor.
- **Fixările din Tactică au prioritate** și nu mai sunt șterse de selecția delegată.
- **Lot → Lot principal** arată dacă Primul 11 este delegat staffului și lista jucătorilor în afara postului.

Memoria posturilor se salvează în `club.slotMem29`, pe formație. Salvările vechi, fără acest câmp, se încarcă normal; câmpul se creează când începe primul meci jucat pe această versiune.

## Verificări

Suita din repository include selecția manuală, completarea automată fără duplicate, stabilitatea posturilor pe zece meciuri, selecția delegată cu fixări, înregistrarea posturilor la primul fluier și compatibilitatea salvărilor vechi. Verificarea motorului folosește un sezon în România, Anglia și Canada cu seed 2917. [Verificările de lansare](https://github.com/bkm2026-web/manager-football/actions/workflows/mf-checks.yml)

## Limite rămase

- Fixările de post sunt păstrate pe formație; la schimbarea formației nu se mută pe același tip de post.
- Rotația automată din cauza oboselii nu își afișează motivul.
- Fără portar ales în modul Manual, un jucător de câmp este pus în poartă și marcat în afara postului.
