# MFW — Manager Football World | Patch cumulativ CX, PASS 1–4

**Patch de integrare în repository. Nu este repository complet sau SITE-TEST.zip. Advanced: OPEN | Release: HOLD.**

Un singur pachet reunește calibrarea globală, densitatea din Ligi, meniurile expandate, auditul CX pagină cu pagină, navigarea și brandul MFW. Referința tehnică documentată este R25.10.35; versiunea exactă de pe site-ul TEST trebuie verificată în repository înainte de a atribui numărul următor de release.

## Import în repository

1. Extrage ZIP-ul într-un director separat, în afara repo-ului. Pornește de la copia reală verificată, pe ramură izolată. Exportă cariera în JSON și verifică importul separat. Păstrează build-ul anterior și inventarul runtime.
2. Din directorul patch-ului rulează:

```sh
python scripts/mfw-cx-import.py --repo /cale/catre/repo
python scripts/mfw-cx-import.py --repo /cale/catre/repo --apply
```

Primul este dry-run. Scriptul verifică SHA-256 și refuză conflicte; nu suprascrie fișiere diferite, nu modifică HTML-ul, renderer-ele, salvările sau cache-ul. Alternativ, copiază fișierele aditive după verificarea manifestului. Nu extrage peste repo fără inspecție. Importul nu activează patch-ul.

3. Citește `docs/mfw-cx/INTEGRARE.md` și `docs/mfw-cx/CX-AUDIT.md`. Identifică rutele și renderer-ele reale; compară PASS 3 activ/dezactivat. Repară P0 (Club identity și Facilities/Projects/Staff) înainte de cosmetizare. Confirmă utilitatea și stările fiecărei pagini. Extinde `REGISTRU-CX.csv` cu toate rutele și stările reale, nu doar capturile.
4. Mapează explicit componentele existente, fără heuristici pe text, păstrând handler-ele. Încarcă **numai** `css/mfw-cx-cumulative.css` după CSS-ul real, mapează tokenurile celor opt teme, activează `data-mfw-cx="on"` în copia TEST. Elimină încărcările suprapuse ale PASS 2/3/4 după migrarea verificată. Nu încărca arhivele istorice, prototipuri sau inspectorul QA în runtime. Nu înlocui index.html sau start.html cu un demo.
5. Păstrează identitatea MFW / Manager Football World în shell, Match Centre și pagini standalone; păstrează stema clubului și informația utilă. Verifică Back vs expand/collapse, meniu, filtre, acțiuni, revenire, stări goală/loading/eroare, meci în progres. Nu comasa și nu elimina pagini până la dovadă și acordul proprietarului.
6. Rulează testele de componentă și toate testele din repository (vezi secțiunea QA). Completează registrul cu dovezi reale înainte/după și rezultat funcțional. Regenerează inventarul și Service Worker prin procedura repo-ului; numai runtime în staging. Nu schimba motorul .25, cariera sportivă .33, economia, competițiile, codec-ul, schema .34 sau protecțiile .35.
7. Generează REPO-COMPLET.zip, SITE-TEST.zip, RAPORT.md și HANDOVER.docx din repo-ul integrat. Testează site TEST aprobat pe telefon, inclusiv gate nativ IndexedDB/PWA și 12 probe fizice ale .35. Fără publicare sau merge pe producție; GO numai după acceptare și acord explicit.

## Conținut activ și istoric

- `css/mfw-cx-cumulative.css`: un singur stylesheet opt-in, cu roluri explicite pentru antet, taburi, butoane, meniuri expandate/restrânse, carduri, rânduri, tabele, filtre, calendar, detalii, dialoguri, match actions și brand. Nu se aplică fără mapare.
- `tests/mfw-cx/mfw-cx-audit.js`: inspector read-only, QA-only. Nu navighează automat și nu evaluează utilitatea.
- `tests/qa-mfw-cx-cumulative.py`: teste sintetice, nu teste ale jocului real.
- `scripts/mfw-cx-import.py`: import aditiv cu dry-run, SHA-256 și refuz de suprascriere.
- `docs/mfw-cx/`: registru, audit, integrare, QA, 14 capturi, raportul și handover-ul bazei .35, pachete istorice PASS 1–4 și patch-ul site din PASS 3. Istoricul este păstrat exact ca referință, nu se activează cumulativ.
- `docs/mfw-cx/HANDOVER-CUMULATIV.docx`: predare unificată.

## QA

```sh
node --check tests/mfw-cx/mfw-cx-audit.js
python -m pip install playwright
python -m playwright install chromium
CHROMIUM=/cale/catre/chromium python tests/qa-mfw-cx-cumulative.py
```

Testul încarcă DOM sintetic; rezultatul livrat: 24/24 configurații (4 layouturi, RO/EN, 3 viewport-uri, o paletă) + probă negativă de inspector. Rapoartele istorice se păstrează separat și nu se cumulează ca PASS de produs. În repo rulează `npm test`, `npm run test:storage-release-gate`, `npm run test:storage-release-browser`, `npm run test:storage-mature` și `npm run test:storage-native -- . ZIP33 ZIP34 REPORT`, conform scripturilor și gate-ului real. Exit 2 = BLOCKED, nu PASS. Nu ocoli restricțiile mediului.

## Rollback

În QA îndepărtează `data-mfw-cx="on"` pentru a dezactiva CSS-ul. Modificările de renderer/markup se revin prin versiunea testată a codului; restaurează build-ul și inventarul/cache-ul asociat, cu export portabil verificat. Nu șterge datele site-ului sau IndexedDB. Dacă .33 nu poate citi sloturi migrate, folosește importul portabil în profil/origin de test separat, conform handover .35.

**Blocaj real:** sursele jocului nu sunt în aceste materiale. Integrarea în renderer-ele reale, navigarea completă, validarea fizică Android/HTTPS și gate-ul nativ nu au fost executate. Cazurile din registru sunt NEEXECUTAT până la dovezi reale. Nu declara Advanced închis sau release GO.
