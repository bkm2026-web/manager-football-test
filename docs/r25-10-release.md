# R25.10 – Advanced Integration

**Candidat nepublicat.** Bază integrală: arhiva `MF-Football-World-R25.9-Repo-Complet.zip`, SHA-256 `a8650ccb99ef27af9bda203fcded821af26921aa679a6dba2d63158568f8fb94`. Ultimul dintre cele zece milestone-uri confirmate de proprietar. Același joc și aceeași carieră, fără selector de ediție, conversie automată, motor paralel, merge sau publicare.

## Integrare implementată

- În meniul de administrare a fiecărei cariere unificate, inventar cu nouă module Advanced, starea activă/disponibilă și o comandă explicită de activare a celor disponibile (`advanced-enable`). Inventarul este numai citire. Activarea atomică folosește regulile modulelor existente, o singură revizie și o singură scriere, fără debit sau schimbare RNG. Repetarea unei cereri prin protocolul local păstrează receipt-ul; revizia veche este refuzată. Nu se ating celelalte sloturi. Comenzile individuale rămân.
- Din carieră nouă, înainte de prima etapă, se pot activa simultan opt module. Dezvoltarea individuală R25.1 se activează prin specializarea aleasă efectiv pentru un jucător; nu se atribuie arbitrar. Activarea la comun se permite în faza ready de campionat, fără cupă curentă; lumea externă numai la începutul sezonului. Nu schimbă opțiunile Advanced deja active. Nu există un marker suplimentar `mf-r25.10`: formatul maxim rămâne `mf-r25.9`, respectiv formatul modulelor activate. Nicio migrare automată și nicio rescriere retroactivă a istoriei.
- În Finanțe > Scadență, costuri și rezervă, scenariu până la finalul sezonului pentru carierele cu cel puțin un modul Advanced activ. Folosește soldul actual, meciurile de acasă rămase în campionat, cererea și capacitatea stadionului la nivelul actual, tarif unificat 2 EUR, venituri periodice și sponsorul semnat, salarii și operațiuni la 30 de zile sportive, restanțe. Exclude cupele, premii, bonusuri și tranzacții viitoare. Presupune că parametrii curenți rămân constanți; la aceeași dată scadența este înaintea încasării de bilete. Restanțele sunt incluse o singură dată. Afișează venituri estimate, costuri, sold estimat la final și deficit maxim estimat pe calendar. Nu postează sume și nu garantează rezultate financiare.
- Confirmarea deja existentă pentru deciziile financiare afișează și avertismentul de deficit estimat când decizia agravează deficitul maxim. Nu introduce prag de aprobare obligatoriu, nu modifică formulele economice sau bugetul și nu blochează o decizie permisă anterior.
- Se păstrează cele opt teme, RO/EN, cele șase monede, trei sloturi, export/restore JSON și codec compact, offline, landscape, workspace desktop și Campus 3D Visual. Resursele cache PWA au fost regenerate.

## Verificări funcționale și compatibilitate

- `npm test`: 4/4 grupe statice (inclusiv 63 digest-uri de cache), 152/152 teste funcționale, zero eșecuri/skip. Șase teste noi de integrare, atomicitate, compatibilitate a stării și scenariu financiar. Verificarea statică nu este test de instalare PWA.
- `node scripts/check-r25-10-compatibility.mjs /cale/catre/arhive`: 27 stări produse de codul efectiv din cele nouă arhive istorice R25.1–R25.9 (carieră unificată, module cumulative, pauza meciului pentru fiecare). Restaurarea JSON și a codec-ului istoric în motorul actual, reîmpachetare identică byte cu byte; testul folosește stări sintetice, nu datele reale ale utilizatorilor. Arhivele istorice necesare sunt cele livrate separat.
- `npm run test:browser`: Chromium local, 424 măsurători geometrice, opt grupe de verificări, zero erori JS capturate; 732x292, 844x390, 1366x768, opt teme în RO/EN pentru panoul integrat; scenariul financiar la 732x292 și 1366x768 în ambele limbi. Comanda efectivă din UI, restaurare, inventar fără scrieri, slot independent; capturi și raport în `docs/r25-10-qa/browser/`. Resurse locale injectate, stocare sintetică, CSP eliminat pentru probă, rețea blocată, fără validare Drive, cloud, HTTP/PWA sau dispozitive fizice. Geometria nu certifică uzabilitatea sau accesibilitatea. Nu s-au repetat toate testele browser istorice; acestea sunt păstrate în arhivă.

## Probe cumulative de carieră

`node scripts/check-r25-10-integration-season.mjs <tara> <seed> <sezoane> <advanced|basic>`. Comenzi reale, fără injectare de buget sau sezoane artificiale. În Advanced: toate nouă module active prin decizii explicite, promovare junior, specializare, intensitate, plan tactic, motor avansat, cumpărare negociată, observare, investiții și finalizări, sponsor, prioritate staff, campionat și Cupa Națională. Restaurare compactă la pauză și la fiecare rollover; validare registru financiar, piramide și cluburi. Rulările de durată au fost efectuate înaintea adăugării proiecției financiare, care este numai citire; suita funcțională finală include această proiecție.

| Carieră | Sezoane | Meciuri campionat | Meciuri cupă | Sezoane-divizie externe | Promovări / retrogradări | Sold final EUR | Restanțe EUR |
|---|---:|---:|---:|---:|---:|---:|---:|
| AND 42 Advanced | 10 | 160 | 14 | 1720 | 1880 / 1880 | 0 | 8871 |
| ROU 73 Advanced | 3 | 72 | 3 | 510 | 552 / 552 | 0 | 655 |
| BRA 19 Advanced | 3 | 72 | 3 | 510 | 552 / 552 | 0 | 2701 |
| Total Advanced | 16 | 304 | 20 | 2740 | 2984 / 2984 | — | — |
| AND 42 Basic | 10 | 160 | 10 | — | — | 22862 | 0 |

În total Advanced: 324 meciuri ale managerului, 11.664 secvențe de atac, 1.482 comenzi; zero pierderi/duplicări de cluburi sau neconcordanțe constatate de validator. AND Advanced intră în sezonul 11 cu 567.259 bytes în codec compact (1.061.703 bytes JSON portabil); AND Basic 307.814 / 663.637 bytes. Rulările exacte și valorile pe sezon sunt în fișierele JSONL din `docs/r25-10-qa/`.

**Rezultat important al probei de stres:** toate cele trei cariere Advanced încheie scenariul cu restanțe (salarii/operațiuni); AND 7.209/1.662 EUR, ROU 505/150, BRA 2.101/600. Energia minimă observată în aceste scenarii ajunge la 17%. Basic AND este o referință, nu un experiment controlat: deciziile sportive și investițiile diferă, deci nu permite atribuirea diferenței exclusive motorului de meci sau unui modul. Eșantionul nu demonstrează echilibru economic, performanță la toate țările sau durabilitate nelimitată. Nu se maschează deficitul prin bani fictivi ori rescrierea economiei. Scenariul financiar nou este un instrument de informare, nu o corecție a echilibrului. Nu există o afirmație de calibrare completă sau un benchmark comparabil pe telefon.

## Decizii și limite rămase

Activarea la comun este opt-in; opțiunile implicite neutre pentru intensitate/tactică, proiecția financiară cu parametri constanți și ordinea conservatoare a scadențelor sunt decizii de implementare. Limitele individuale din R25.1–R25.9 rămân documentate: fără animație continuă 2D/3D, loturi externe proiectate, scouting internațional/juvenil și staff AI autonom neimplementate, negocieri și contracte simplificate. Probe de durată pe trei cariere Advanced și o referință Basic, nu calibrare statistică multianuală. Fără instalare PWA reală, Drive, dispozitive fizice, publicare, commit sau merge în GitHub. Exportă copia carierei înainte de activare; formatele Advanced nu sunt garantate a fi citite de motoare mai vechi decât modulele lor. Etapele originale sunt implementate în scopul documentat; aprobarea lansării rămâne a proprietarului.

## Roadmap original Advanced

| Versiune | Milestone | Stadiu |
|---|---|---|
| R25.1 | Player Development | Implementat |
| R25.2 | Advanced Academy | Implementat |
| R25.3 | Training & Dynamics | Implementat |
| R25.4 | Advanced Tactics | Implementat |
| R25.5 | Advanced Match Engine | Implementat |
| R25.6 | Transfer & Contract System | Implementat |
| R25.7 | Scouting Network | Implementat |
| R25.8 | Football World | Implementat |
| R25.9 | Club Development & Staff | Implementat |
| R25.10 | Advanced Integration | Implementat |

**10/10 milestone-uri (100% din numărul etapelor).** Candidat nepublicat, nu certificat de lansare sau de echilibru complet. Nu se adaugă un nou milestone fără o decizie a proprietarului.
