# AUD-01 · Auditul carierei

[Raport interactiv](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html) · [Timpii tuturor probelor](aud-01-timpi.csv) · [Rezultate pe ecrane](aud-01-rute.csv) · [Roadmap](mfw-rpg-roadmap.md)

Am verificat versiunea de Test [BAL-17b](https://github.com/bkm2026-web/manager-football-test/commit/ed30c974f456ad8f711e0e46cada0360a796c152). AUD-01 documentează starea inițială. Codul jocului, regulile sportive, identificatorul versiunii și salvările rămân neschimbate.

## Concluzia pentru OPT-01

**Începem cu lista carierelor.** Pe profilul încetinit, reluarea aceleiași cariere S16 durează cu 5,50 s mai mult când și celelalte două sloturi sunt ocupate. În probele cu total median, 5,37 s din diferență apar înainte de selectarea carierei. După selectare, diferența a fost de 0,13 s. Un manager care joacă o singură carieră poate aștepta după istoricul celorlalte două.

### Ce am măsurat

Chromium 156.0.8078.79, profil mobil 844 × 390, aplicație servită local, cache PWA activ, IndexedDB. Trei reîncărcări pentru fiecare dintre cele opt combinații. Coloanele intermediare provin din proba cu **totalul median**. Meniul se măsoară de la reîncărcare până când stocarea este pregătită și selectorul apare. Al doilea interval începe la apăsare și se termină când apare navigarea către Club. Excludem pauza utilizatorului. Timpii sunt în milisecunde.

| Carieră deschisă | Sloturi ocupate | Total normal | Meniu, CPU încetinit 4× | Continuă, CPU încetinit 4× | Total încetinit |
| --- | ---: | ---: | ---: | ---: | ---: |
| S8 | 1 | 602 | 1.364 | 1.127 | 2.491 |
| S16 | 1 | 1.067 | 1.982 | 2.175 | 4.157 |
| S28 | 1 | 1.638 | 3.834 | 4.478 | 8.312 |
| S16, alături de S8 și S28 | 3 | 1.816 | 7.355 | 2.304 | 9.659 |

Cele trei cariere din România diferă ca istoric. S28 păstrează regulile din BAL-16. Comparația S16 cu unul și trei sloturi folosește exact același fișier la poziția 1. Nu extrapolăm rezultatele la toate telefoanele, la instalarea inițială sau la latența rețelei.

### Unde se consumă timpul

În [interfața managerului](../js/r23-manager-ui.js), `entryText` apelează `summaryList` pentru afișarea meniului. În [gestiunea sloturilor](../js/r23-slots.js) se decodează fiecare salvare ocupată la prima citire. Cache-ul de rezumate aparține adaptorului din pagina curentă. La deschidere, `load` cere din nou starea completă prin `inspect`.

Am izolat aceste apeluri în Chromium la viteză normală, după testul de reluare. În memorie am păstrat doar sezonul pentru fiecare rezumat și am folosit aceiași octeți ca în IndexedDB. Mediane din trei probe, în ms.

| Scenariu | Prima listă cu adaptor nou | Aceeași listă memorată | Citirea slotului ales |
| --- | ---: | ---: | ---: |
| S8 | 113,6 | < 0,1 | 120,6 |
| S16 | 243,1 | 0,1 | 225,6 |
| S28 | 505,6 | < 0,1 | 485,4 |
| S16, trei sloturi | 778,5 | < 0,1 | 240,6 |

Aceste măsurători izolează costul de citire după ce datele sunt disponibile. Nu se adună la timpii reali de mai sus. Separat, pagina declară 56 de scripturi și 22 de fișiere CSS însumând 5,53 MB înainte de compresie. Pentru prima instalare trebuie măsurate transferul și execuția pe dispozitiv.

**Criterii propuse pentru OPT-01.** Sub 2,5 s pentru S16 cu un singur slot pe profilul încetinit. Reducem și costul afișării sloturilor nealese. Măsurăm același scenariu înainte și după. Verificăm varianta cu rezumate la intrare și validarea completă a carierei la deschidere. Orice reutilizare trebuie să respecte schimbarea datelor, limbii, importul, restaurarea, scrierile din altă filă și sloturile deteriorate. Păstrăm verificările de integritate și verificăm memoria consumată.

## Motor și salvări

Test separat în Node.js 24.22.3, câte trei execuții din aceeași stare. Pachetul JSON și copia obținută prin compresie urmată de expandare au fost identice cu originalul pentru fiecare probă. Repetarea primei comenzi automate a produs același rezultat. Duratele sunt mediane în ms. Dimensiunile sunt în MB zecimali.

| Sezon | JSON | Format compact | Citire și validare | Serializare și validare | Compresie | Expandare | Comanda de joc |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| S8 | 4,64 | 1,13 | 150 | 126 | 114 | 31 | 222 |
| S16 | 8,27 | 2,18 | 209 | 264 | 190 | 54 | 407 |
| S28 | 13,37 | 3,66 | 490 | 486 | 305 | 86 | 1.069 |

S8 și S16 au simulat o partidă de cupă prin `cup-kickoff`, iar S28 o partidă de campionat prin `kickoff`. Comenzile exclud randarea, scrierea în IndexedDB și trecerea întregului sezon. Pentru OPT-02 măsurăm și schimbarea zilei și a sezonului. Pentru OPT-03 urmărim separat creșterea arhivelor, memoria maximă și integritatea datelor după recuperare.

## Inventarul problemelor

Reproducere comună pe salvarea S8, ziua 237, România D3. Importă copia QA și deschide Acasă. Au fost verificate 12 ecrane la 640 × 360, 844 × 390 și 1440 × 900. Fiecare dintre cele 11 destinații pornește după o redeschidere offline. S-a verificat titlul sau textul specific destinației și s-a comparat conținutul salvării confirmate înainte și după navigare. Toate cele 33 de trasee au păstrat salvarea și au ajuns la destinația așteptată.

| Prioritate | Unde se reproduce | Observație | Cum verificăm corecția |
| --- | --- | --- | --- |
| 1 · OPT-01 | Meniu cu S16, apoi S16 alături de S8 și S28 | Lista decodifică toate sloturile și cariera aleasă este recitită. | Repetăm cele 24 de probe și verificările de integritate. |
| 1 · LOG-01 | Acasă → Următorul meci | Semifinala Cupei apare simultan acasă și pe teren neutru. `meta` folosește ordinea gazdă/oaspete, iar `homeFixtureVenue` tratează cupa separat. | Un singur loc de disputare în rezumat, pregătire, calendar și raport, verificat și la meciuri de ligă. |
| 1 · LOG-02 | Priorități → Vezi înscrierea | Sunt doi neînscriși. Abia în listă apar restricția și cele 22/22 locuri ocupate în Cupă. | Managerul vede din alertă competiția, motivul blocării și când va putea acționa. Lista să deschidă jucătorii afectați. |
| 2 · LOG-03 | Acasă → Clasament | „V 132/200” de lângă locul 2 este progresul victoriilor din carieră. Echipa are 16 victorii în sezon. Explicația este în atributul title. | Obiectivul se referă la sezon. Reperul personal se poate consulta separat în Palmares, inclusiv pe ecran tactil. |
| 2 · UX-01 | Acasă → Staff | Acasă arată 0/3 posturi, dar ecranul deschis pune în față 4/7 responsabilități delegate. | Diferențiem angajările de delegări și oferim acces direct la posturile vacante. |
| 2 · UX-02 | Priorități → Contracte | Eticheta „Vezi contractele scadente” este tăiată la ambele lățimi mobile. Cele trei butoane din Priorități au 24 px înălțime. | Etichetă completă, zonă de apăsare de minimum 44 × 44 px și listă filtrată pentru cele 12 expirări. |
| 2 · UX-03 | Desktop → Mesaje, Transferuri, Staff | Mai multe rânduri interactive sunt sub 44 px într-o dimensiune. | Controlăm suprafața efectivă, navigarea cu tastatura și densitatea la 1440 × 900. |
| 2 · UX-04 | Mesaje și Acasă în română | Aceleași secțiuni folosesc „Inbox”, „Mesaje” și „Agenda managerului”. | Funcțiile echivalente au etichete consecvente, fără pierderea filtrelor. |
| 3 · LOG-03 | Acasă → Finanțe | Soldul se repetă. Valorile se reconciliază. | Păstrăm soldul curent ca reper, cu scadența și prognoza etichetate separat. |

**Ce funcționează deja.** Cele 12 contracte scadente sunt filtrate corect. Clasamentul confirmă locul 1 din 20 și 57 de puncte. Agenda și Mesajele arată 80 de necitite. Academia afișează 17/18 juniori și nivelul Medium. Soldul de 25.425 EUR coincide în antet, Acasă și Finanțe. După scadență rezultă 25.425 + 1.904 − 2.308 = 25.021 EUR. Pentru finalul sezonului rezultă 25.425 + 12.920 − 9.232 = 29.113 EUR.

**Acoperire vizuală.** În cele 36 de observații nu am detectat depășirea lățimii documentului. Butoane active cu o dimensiune sub 44 px apar pe 12/12 ecrane la fiecare lățime mobilă și 11/12 pe desktop. Antetul se repetă. Numărătoarea folosește dimensiunile elementelor vizibile, fără măsurarea zonelor extinse de atingere. Verificările de text trunchiat detectează doar elipsa CSS aplicată direct butonului. Am păstrat capturile și textele de diagnostic în afara Git.

## Reproducere

Rulează din rădăcina proiectului pe Linux cu Node.js, Python 3 și Playwright pentru Chromium. Folosește cariere QA. Fișierele de diagnostic locale pot include numele cluburilor și jucătorilor. Scripturile de browser pornesc un server temporar pe interfața locală și folosesc profiluri noi. Pentru Chromium instalat de Playwright se poate omite variabila CHROMIUM.

Fișierele provin din [BAL-17b](bal-17b.md) și [BAL-16](bal-16.md), seed 7. Refolosește exporturile existente când sunt disponibile. Pentru regenerarea copiei istorice S28 folosește regulile anterioare BAL-17b.

```sh
npm run bal:academies -- ../paired calibrated
npm run bal:academies -- ../extra long
BAL_17=1 npm run bal:cup-economy -- ../previous 7
export CHROMIUM=/usr/bin/chromium
s8=../paired/ROU-1.json.gz
s16=../extra/ROU-2.json.gz
s28=../previous/ROU-7-projects.json.gz
node scripts/audit-01.cjs "$s8" ../aud01-routes
node scripts/audit-01-load.cjs "$s8"
node scripts/audit-01-load.cjs "$s16"
node scripts/audit-01-load.cjs "$s28"
node scripts/audit-01-load.cjs "$s16" "$s8" "$s28"
node scripts/audit-01-engine.mjs "$s8" "$s16" "$s28"
npm test
```

La momentul auditului, `npm test` a trecut integral. Verificări statice 4/4, fișiere motor sincronizate, Basic 177/177, Free 80/80. Verificarea traseelor a fost repetată cu rezultate identice. Raportul permite schimbarea vitezei procesorului și a dimensiunii ecranului.

## Ce rămâne de verificat

Reperele tactice sunt cele din [BAL-17b](bal-17b.md), cu 2/5 ținte atinse. AUD-01 nu schimbă balansul și nu repetă simularea tactică. Rămân de acoperit instalarea pe rețea lentă, dispozitive Android reale, sincronizarea Drive între dispozitive, recuperarea după o scriere întreruptă, scenarii de 50–100 de sezoane și fluxurile secundare. Inventarul este limitat la traseele și salvările precizate.
