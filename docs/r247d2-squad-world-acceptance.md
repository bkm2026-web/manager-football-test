# R24.7D.2 — Addendum acceptanță Squad & World Completion

Completează, nu înlocuiește matricea `r247-acceptance.md` și addendumurile R24.7B/C/D. Criteriile Basic 1.2 rămân neschimbate: D = demonstrat strict în scope, P = parțial, N = nevalidat. Candidatul nu constituie acceptanță de produs.

| Criteriu | Stare reținută | Dovezi noi și limite |
|---|---|---|
| B02/B03 | D | Determinism și paritate rapid/segmentat cu lot extins; AI autonom în comanda de etapă, fără RNG suplimentar pentru transfer. 1.450 comenzi vechi identice în 18 trasee. |
| B05 | P | Lot de 18–24 cu minim 2 GK/6 DEF/6 MID/4 FWD; toate cele 5 formații selectabile; respingere vânzare suspendat și sub minim, reluare minut 15. Limită un incident activ/post și reset eligibilitate la rollover păstrate; fără acumulare galbene sau lot sub 18. |
| B06/B07 | P/D reținut | Profiluri, contracte și salarii pentru fiecare jucător adăugat; rollover la 24 și 21, pensionare/expirare cu înlocuire existentă. Antrenament atribute în cupe și gestionare liberă a expirărilor rămân parțiale. |
| B08/B24/B31 | P/D/D reținut | 9 cumpărări și 21 semnări fără plecare, 30 vânzări fără înlocuitor, 15 împrumuturi reciproce, plus 30 schimburi AI-AI. ID-uri unice, fonduri reconciliate, retry și respingeri. Nu împrumut unilateral, negociere, reziliere individuală sau contract AI complet. |
| B11/B12/B32/B33 | P | Schimburi AI-AI domestice în divizia activă, cel mult un schimb/fereastră, transfer cu diferență de preț, statistici sezoniere păstrate, registru persistent și ownership la cupe. Nu simulare de piață în diviziile inactive ori străinătate, conturi operaționale AI, contracte AI persistente sau ecosistem complet. |
| B13 | D reținut | Sold unic, salarii și taxă de transfer; debit/credit AI reconciliate, 30 schimburi interne fără efect pe soldul managerului. |
| B14/B16/B27/B40 | P | 15 sezoane naturale noi cu lot variabil și tranzacții; solduri S5 de 145.666–154.971 EUR în strategia testată. Vânzarea repetată a surplusului și semnările gratuite pot produce excedent; audit A/B și test de exploatări necesare. Nu s-au modificat tarifele R24.7C sau kernel-ul. |
| B17/B18/B21/B38/B46 | P | Opt-in `mf-r24.7d2`, activare după sezon vechi, compacte 18–24, readback/retry/restart, 260 restaurări la minut 15, 30 checkpoint-uri anuale; 8 upgrade VM. Nu quota reală, serializare inter-tab, CI/migrări istorice sau PWA reală. |
| B19/B39 | P | Butoane separate de adăugare/vânzare fără înlocuitor, istoric AI, RO/EN, Chromium izolat la 390 px, zero overflow verificat. Nu telefon fizic sau buget măsurat pe dispozitiv. |
| B20/B22 | N | CI Node24, HTTPS/PWA, telefon și Drive, feedback real al jucătorilor nevalidate. |
| B23/B25/B26/B30/B35 | P | Profiluri și ID-uri păstrate, contracte pentru lot extins; fără termene independente ale ofertelor, înscriere separată de lot, contracte AI sau reguli generice configurabile integral. |
| B28/B34/B41/B43 | D reținut | Căpitan plecat eliberat, delegarea și preluarea manuală rămân, comenzi Core și read models; paritate browser pentru tranzacții, retry fără duplicare. |

**Total: 17 D / 27 P / 2 N (46)**. Nicio promovare nouă: lacunele structurale s-au redus, dar condițiile complete B05, B08 și B32 nu sunt demonstrate. O01–O12 rămân nevalidate. Propun R24.7D.3 pentru termene de ofertă/contract, eligibilitate la rollover, reguli de înscriere/competiție, împrumuturi și echilibrarea pieței; apoi R24.8 numai când lacunele și gate-urile reale sunt închise. Nu Advanced/online și nu publicare automată.
