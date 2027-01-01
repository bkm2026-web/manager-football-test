# DEV-07 · MFW RPG Finanțarea proiectelor

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-dev07) · [Proiecte](dev-06.md) · [Roadmap MFW RPG](mfw-rpg-roadmap.md)

În cariera clubului fondat cu economie globală și proiecte active, deschide **Acasă → Campus și stadion → Proiecte → Plan și bilanț → Planificare**. Dintr-o clădire poți intra direct în **Proiecte**. Alege lucrarea sau postul pe care îl dezvolți, apoi compară cele trei opțiuni. Poți renunța înainte de confirmare.

| Sursă | Ce plătești acum | Ce se întâmplă ulterior |
| --- | --- | --- |
| Buget | Tot prețul. Aceasta este alegerea inițială. | Întreținerea suplimentară începe după recepție. |
| Sponsor | Diferența după un avans de cel mult o treime din preț și cel mult jumătate din plățile fixe rămase în sezon. | Încasezi mai puțin la fiecare scadență din contract până la recuperarea avansului. Bonusurile rămân întregi. |
| Credit | Diferența după împrumutul de 50% din preț. | Rambursezi principalul și dobânda totală de 8% în 12 rate la intervale de 30 de zile sportive. Obligația continuă și în sezonul următor. |

Avansul cere un contract semnat cu scadențe viitoare și se acordă o dată pe sezon. Pentru credit trebuie să fi trecut ultima scadență a creditului anterior și să nu ai restanțe operaționale sau salariale. Contribuția proprie trebuie să fie acoperită la comandă. Regulile numerice sunt propuneri de calibrare pe Test.

## Ce verifici înainte să comanzi

- **Sold după comandă** arată banii rămași imediat. **Rămân la scadență** sau **Deficit** include încasările periodice certe, operațiunile, salariile curente, restanțele și eventualele rate sau rețineri. Estimarea presupune recepția la termen și exclude încasările viitoare din meciuri. O recepție în ziua scadenței afectează următoarea perioadă.
- **?** arată condițiile și riscurile. Prima plată are loc la prima scadență de 30 de zile strict ulterioară comenzii. Finanțarea se rotunjește în jos la euro, dobânda în sus. Ratele sau reținerile pot varia cu un euro pentru a acoperi exact totalul.
- **Finanțe → Sold → Costuri și venituri recurente** arată rata inclusă în operațiuni sau suma deja scăzută din sponsorizare. Operațiunile se achită înaintea salariilor. Sumele neachitate rămân în restanțe. Soldul ratelor viitoare exclude sumele deja scadente.
- **Bilanț** însumează investiția, întreținerea datorată și dobânda angajată. Principalul este deja inclus în prețul investiției. Un avans schimbă calendarul încasărilor și păstrează suma totală din contract.

Într-o simulare din România, la un sold de 19.000 € și un stadion de 11.989 €, creditul a acoperit 5.994 €. Clubul a plătit 5.995 € și a rămas cu 13.005 €. Cele 12 rate însumează 6.474 €, inclusiv 480 € dobândă.

## Compatibilitate și verificare

Exportă o copie JSON înainte de prima finanțare. Consultarea și plata integrală păstrează formatul anterior. Numai confirmarea unui avans sau credit înscrie evenimentul opțional `funding` versiunea 1 imediat înainte de `project`. Versiunile anterioare nu pot deschide o salvare cu acest eveniment. Jocul reconstruiește scadențele din evenimente și verifică suma, data, proiectul, contractul și înregistrările contabile la încărcare.

Rulează `node --test --test-isolation=none tests/free-dev07.test.mjs` pentru ofertele inițiale, validarea comenzilor, registrul, reîncărcarea, rotunjirea, decontarea și prognoza între sezoane. Într-o simulare până în ziua 612, avansul și plățile sponsorului au însumat 3.324 €. Pentru un împrumut de 999 € luat în ziua 164, 450 € s-au reportat în sezonul următor. Totalul achitat a fost 1.079 €.
