# R24.8.3 — QA Minimal (static și verificări proporționale)

Revizie exclusiv de QA și documentație, nepublicată. Baza: `MF-Football-World-R24.8.3-QA-Essential.zip`, SHA-256 `c7d6c383d5b26e71f588cc39b9001d7d68e07eb140dd64f0edbd011a328a9c98`. Nu este o nouă versiune a motorului.

## Decizie

La cererea proprietarului, simplificarea QA se aplică și verificărilor statice și celorlalte controale. Nu există un obiectiv numeric de reducere a testelor; se păstrează ce poate detecta efectiv o problemă a jocului actual. Verificarea statică anterioară raporta 413 aserțiuni individuale și scana atât index.html, cât și aliasul identic start.html; verifica repetat fișierele, URL-urile și inventarul. Noul script citește resursele unice o singură dată, nu repetă scanarea aliasului, compilează scripturile active fără execuție și compară inventarul cache o singură dată. A eliminat aserțiunile fixe de politică a manifestului și căutarea unei expresii hardcodate din stability.js. În schimb, păstrează ordinea modulelor Basic și verifică referințele efective, inclusiv fonturile și iconurile. Modulele comune/vechi încă încărcate de pagina actuală sunt controlate sintactic, nu testate ca motoare separate.

| Control | Ce rămâne |
|---|---|
| Pornire | Index actual, alias identic, versiune validă și module obligatorii Basic în ordine |
| Resurse | Fișiere locale referite, CSS/fonturi, manifest și versiuni URL relevante |
| Sintaxă | 34 scripturi încărcate, service worker și un script inline clasic, fără execuție |
| Cache | O singură comparație a inventarului generat (59 resurse) și a hash-urilor; nu teste PWA live |

Cele patru grupe nu sunt echivalente numeric cu cele 413 aserțiuni anterioare. Numărul de grupuri nu măsoară acoperirea testelor. Scriptul este destinat structurii HTML/JavaScript clasice din jocul actual; la o schimbare de arhitectură trebuie adaptat dacă este necesar.

## Flux minim actual

- `npm test`: static + 55 teste Basic actuale, pentru modificări de motor/salvări și candidatul final; nu rula aliasurile separat.
- `npm run check:static` și `npm run test:browser`: pentru modificări strict vizuale. Smoke UI pe telefon și desktop, RO/EN, fără matrici exhaustive. Documentația singură nu justifică teste runtime.
- `npm run test:season`: un sezon natural implicit, în Andorra; alegerea altor țări se face explicit, doar dacă modificarea o justifică. Simulări multianuale numai la calibrare sau schimbări care necesită acest orizont.
- `npm run pwa:generate`: actualizează inventarul numai când se schimbă resursele runtime. Nu este necesar pentru această revizie QA.

Nu reintroducem verificări ale motoarelor abandonate, migrări istorice, paritate obligatorie cu arhive, audituri exhaustive PWA/Drive, teste de dispozitive sau verificări repetitive. Nu schimbăm workflow-ul de PR existent; acesta continuă să execute doar `npm test`. Nu am rulat CI extern. Rapoartele anterioare rămân istorice, nu condiții de aprobare.

## Verificări executate pentru această revizie

- `npm test`: patru grupe statice trecute, 60 fișiere unice citite; 55/55 teste funcționale, zero eșecuri sau teste sărite.
- Patru probe negative țintite ale verificatorului: modul Basic lipsă, CSS lipsă, sintaxă JS invalidă și inventar cache neactualizat. Toate sunt respinse; fișierele de test au fost restaurate și verificarea pozitivă a trecut din nou.
- `npm run test:season`: noul implicit execută un singur sezon AND, 101 comenzi, 16 restaurări la minutul 15; PASS. Proba verifică și modificarea comenzii QA; nu este o nouă calibrare.
- Nu am repetat Chromium, simulări multianuale, teste istorice sau teste PWA reale, deoarece runtime-ul nu s-a modificat.

Rapoarte: `docs/r2483-qa-minimal/`. Motorul, interfața, cele opt teme, salvările, catalogul și identificatorul de build sunt neschimbate. Rămân numai cele două puncte de aprobare deja stabilite (economia/contractele AI și sancțiunile), fără condiții tehnice suplimentare. Nu s-a publicat jocul.
