# DEV-01 · MFW RPG Manager și MFW RPG Dynasty

[Încearcă demonstrația pe site-ul de test](https://bkm2026-web.github.io/manager-football-test/docs/drumul-din-d5.html)

**Specificație pentru Test și exemplu executabil.** [Roadmap](mfw-rpg-roadmap.md) · [Experimentul de promovare](bal-08.md). Succesiunea este disponibilă în joc de la [DEV-08](dev-08.md). Regulile prototipului de mai jos descriu propunerea inițială. Exemplul folosește date inventate și nu citește salvări.

## Un sezon în care ai terminat pe locul trei

Ai un buget de 19.000 €. Alegi terenul pentru juniori de 9.000 €. După plată, clubul are 10.000 € disponibili. Întreținerea de 1.800 € pe sezon va apărea în finanțele detaliate, la scadență. Promiți unui junior 900 de minute în campionat în sezonul următor. Directorul își asumă, în numele clubului, două debuturi în sezonul al treilea.

În sezonul doi termini la un punct de promovare. Juniorul a jucat 920 de minute. Bilanțul îți arată promisiunea respectată și progresul în formarea jucătorilor. Dacă pleci, căpitanul care preia echipa vede obligația privind cele două debuturi, termenul și cine a semnat-o. Poate decide singur cum o îndeplinește. O promovare nu înlocuiește promisiunea, iar respectarea ei nu adaugă puncte în clasament.

**În interfața propusă**, cardul prezintă următoarea decizie și o acțiune principală. Lângă ea, **?** deschide costul, riscul, termenul, ce se măsoară și linkul spre sursă. Refuzul, amânarea și delegarea rămân accesibile. Angajamentele personale cer accept explicit. Nicio promisiune nu se creează doar fiindcă ai deschis recomandarea.

## Ce urmărim pe parcursul unei cariere

| Moment de verificare | Decizie sau rezultat observabil | Dovadă păstrată |
| --- | --- | --- |
| Prima investiție | Construiești, delegi sau păstrezi banii | Oferta, decizia, responsabilul și soldul după plată |
| Sfârșitul fiecărui sezon | Ce ai construit, chiar dacă ai retrogradat? | Rezultate, juniori, obligații, proiecte recepționate și costuri reale |
| După 10 sezoane | Ce generație ai format și pe cine te poți baza? | Debuturi, minute, plecări, rivalități și evoluția publicului |
| După 25 de sezoane | Poți susține un parcurs extern și înlocui titularii? | Participări, rotație, salarii, venituri recurente și premii excepționale |
| După 50 de sezoane | Cum a trecut clubul prin schimbările de conducere? | Mandate, datorii, active, proiecte și obligații transferate |
| După 100 de sezoane | Cât a rezistat performanța după primul vârf? | Sezoane în elită, rezultate externe pe generații, perioade de recul și revenire |

Acestea sunt momente de evaluare. Nu impun pensionare, avansare sau un timp minim de joc. Măsurăm atât prima reușită, cât și repetarea ei cu altă generație. Validarea sportivă pe un secol aparține BAL-18.

## Ce învață managerul

Propunem maximum trei niveluri vizibile, **Basic**, **Medium** și **Advanced**. La Basic poți decide sau delega imediat. La Medium poți compara alternative și motivele staffului. La Advanced poți analiza istoricul și defini priorități de delegare. Toate acțiunile sportive de bază rămân disponibile. Pragurile se calibrează ulterior, după compararea managerilor care deleagă cu cei care intervin direct.

| Competență | Exemplu de dovadă | Ce verificăm |
| --- | --- | --- |
| Tactică | Plan ales înainte de meci, inclusiv planul delegat | Adversarul, lotul disponibil și efectul pe mai multe meciuri |
| Formare | Un junior a primit minutele convenite | Minute efective în competiția promisă, identitatea jucătorului |
| Finanțe | Proiect recepționat cu toate obligațiile plătite | Registrul, întreținerea și eventualele restanțe |
| Conducere | Responsabil desemnat și angajament onorat | Autorul, cine răspundea la scadență și rezultatul |

O competență poate primi cel mult o dovadă pe sezon și mandat în prototip. Păstrăm separat promisiunile individuale. Reîncărcarea, repetarea unei comenzi sau schimbarea managerului nu dublează meritul. Dovada ajută la explicarea experienței acumulate. Nu se transformă în goluri, bani sau avantaje cumpărate.

## Cum se încheie un mandat

1. **Înregistrare.** Un angajament are identificator unic, autor, titular (persoană sau club), subiect stabil, indicator, prag minim, sezon de creare și scadență. În exemplu măsurăm exclusiv sezonul scadent. Doi jucători cu același nume au identificatori diferiți.
2. **Bilanț.** Înainte de predare evaluăm angajamentele scadente. Rezultatul egal sau superior pragului înseamnă „respectată”. Un rezultat inferior înseamnă „ratată”. Zero este o valoare validă. Datele lipsă sau contradictorii opresc evaluarea în exemplu, cu starea inițială intactă. La integrare trebuie să putem continua jocul și reface verificarea fără sancțiune automată.
3. **Predare.** Promisiunile personale viitoare se închid drept „încheiate la plecare”, separat de reușite și eșecuri. Rămân vizibile în istoricul autorului. Cele ale clubului rămân active cu termenele inițiale. La scadență înregistrăm distinct autorul și managerul responsabil atunci.
4. **Mandat nou.** Succesorul primește un identificator distinct. Primul său sezon începe după ultimul sezon al predecesorului. O închidere repetată pentru același sezon este respinsă.

| Aparține clubului | Aparține fiecărui manager |
| --- | --- |
| Buget, credite, rate, salarii și contracte | Avere personală, venituri personale și mandat |
| Lot, staff, campus, lucrări, întreținere și suporteri | Competențe, reputație proprie, relații personale și oferte |
| Palmares, identitate, rivalități și participări externe | Rezultatele și promisiunile sale, inclusiv cele încheiate la plecare |

**Regulă financiară.** Bugetul rămâne cel calculat de motor. Schimbarea conducerii nu creează bani și nu șterge obligații. Nu există transfer automat între patrimoniul privat și club. Un eventual mecanism de finanțare ar necesita o regulă separată, trasabilă și testată pentru repetare la import.

## Verificare și pașii de integrare

```sh
npm run dev:succession
node --test tests/free-dev01.test.mjs
```

[Exemplul executabil](../scripts/dev-01-succession.mjs) pornește după investiție. Închide 100 de sezoane sintetice cu trei mandate, S1–2, S3–50 și S51–100. Fondatorul își respectă promisiunea în S2. Căpitanul răspunde în S3 pentru proiectul academiei. Directorul începe S51 fără competențele celorlalți. Soldul de 10.000 € și datoria de 1.200 € rămân fixe în acest test izolat. Nu rulează meciuri, facturi sau creșterea jucătorilor. [Testele](../tests/free-dev01.test.mjs) acoperă și ratarea cu o unitate, o plecare înainte de termen, identificatori duplicați și date lipsă.

- **DEV-02** preia prima recomandare a staffului. Trebuie să putem reproduce motivul, alternativele, decizia, autorul și rezultatul fără a condiționa promovarea de acceptare.
- **DEV-03–07** leagă proiectele de registrele existente. Fiecare efect economic se contabilizează o singură dată. Urmărim separat efectul încasărilor și cel al performanței sportive.
- **DEV-08** separă în [profilul existent](../js/r23-career.js) istoricul clubului, mandatele persoanei și schimbările de club ale aceleiași persoane. [Regulile din joc](dev-08.md) explică reputația succesorului, transferul, accidentarea și responsabilitatea în cazul unui mandat parțial.
- **Înainte de activare** verificăm salvarea, reluarea offline, exportul și importul, inclusiv o carieră veche. Fără marcaj nou, istoricul existent rămâne intact și nu inventăm promisiuni retroactive. Exemplul de aici nu stabilește formatul salvărilor.
