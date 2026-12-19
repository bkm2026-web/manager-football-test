# MGMT-20 – Predare · 19 decembrie 2026

[Regulă, rezultate și reproducere](mgmt20-development.md) · [Rezultate pe sezoane](mgmt20-results.json)

- În liga activă, cel mult un punct din progresul anual al unui senior AI este disponibil după ultima fereastră de transfer, în funcție de minute, vârstă și potențial. Registrul opțional `squad.aiGrowth` păstrează atributul inițial până la trecerea între sezoane. Nu elimina registrul dintr-o salvare și nu continua o salvare nouă într-o versiune veche care nu știe să scadă avansul.
- Cele 60 de sezoane noi au aceeași bază de pornire ca MGMT-19, cu toate deciziile disponibile delegate. Toate cele 12 verificări ale trecerii S11–S12 au produs aceeași salvare când creșterea anuală a fost aplicată integral la sfârșit. Testul controlat de meci păstrează formula de start și folosește 16 valori inițiale aleatorii pentru fiecare dintre 105 meciuri.
- În testul MGMT-10, o semnare în S3 aduce acum lotul la 24. Scenariul separat cu 23 de jucători suspendă recrutarea în timpul sezonului și o reactivează la închidere. În testul WLIVE-12B.4C, echipa canadiană se califică suplimentar în S3. Fiecare meci gestionat este verificat față de runda arhivată. Aceste scenarii de regresie sunt distincte de cele 12 cariere din audit.
- Pentru următoarea etapă, verifică mai întâi promovările în eșaloanele inferioare, în special în Anglia și Brazilia. Compară și încărcarea AI cu cea a managerului înainte de a introduce efecte suplimentare de staff. PWA instalată și Android fizic rămân neverificate. Producția rămâne în așteptare.
