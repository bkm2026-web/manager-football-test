# R24.11.4 — Landscape Native Design

Candidat nepublicat, 10 decembrie 2026. Baza R24.11.3: SHA-256 `7bbc3887308b2b698b0e2ba92e3fd65152a0c761fff1d079bb64f091cf3f233c`.

## Modificari

- Lot si Piata: lista unica de randuri interactive, antet de tabel fix, coloane aliniate, fara carduri individuale sau buton Details redundant. Filtre si sortare compacte, scroll intern al listei. Profilurile folosesc intreaga suprafata, identitatea in stanga si taburile in dreapta; comenzile existente raman in context. Revenirea pastreaza pozitia listei.
- Meci: tabela si echipele in stanga, comenzile in dreapta; aceeasi separare pentru live, pauza si rezultat. Pregatirea, adversarul, tacticile si statisticile se acceseaza contextual. Nu se modifica simularea.
- Competitii: clasamentul primeste spatiul principal, calendarul si istoricul se deschid separat. Mesaje: lista cronologica interactiva. Dashboard si Club: redistribuirea spatiului. Navigarea foloseste denumiri scurte, fara ruperea cuvintelor, antetul pe o banda.
- La inaltime mica, selector compact pentru categoriile Pietei; pe desktop raman taburile. Meniul si fondarea sunt reorganizate pentru viewport scund, cu previzualizare si comanda de pornire. Se pastreaza identitatea, cele opt teme, preferintele si Portrait fallback.
- Se pastreaza Financial Freedom R24.11.3; textul de buget din Piata este aliniat cu regula existenta. Nu se schimba motorul, formatul salvarilor, economia, contractele sau catalogul. Schimbarea este in stratul de prezentare, nu o rescriere completa a CSS.

## Verificari efectuate

- Static: 4/4 grupe, 62 digesturi PWA; cache regenerat.
- Chromium izolat: 531 masuratori cariera fara depasiri/coliziuni detectate de probe si fara erori JS. Matricea principala acopera 8 teme, RO/EN, 4 dimensiuni si 8 sectiuni. Probe punctuale pentru pregatire/live/pauza/final, filtre, randuri Lot/Piata, profil, contract, oferta, mesaj, calendar si revenirea la pozitia listei.
- Meniu cu sloturi libere si fondare: 240 masuratori, 8 teme, 2 limbi, 3 dimensiuni (732x292, 740x360, 1366x768), meniu si 4 etape, zero depasiri detectate / erori JS.
- Regresie Financial Freedom: 32 combinatii de layout si 4 confirmari (RO investitie / EN transfer, anulare fara scriere, confirmare la sold zero).
- Dovezi complete: `docs/r24-11-4-qa/`. Teste browser curente: `npm run test:browser`. Teste financiare separate: `python3 scripts/check-r24-11-3-finance-isolated.py . /tmp/mfw-finance/browser.json`.

## Limite

Chromium izolat cu date sintetice, asset-uri injectate, retea blocata. 732x292 este o aproximare a spatiului util din captura Android, nu o masuratoare directa a dispozitivului. Nu s-au testat telefon fizic, instalare PWA, Drive, meniul cu toate sloturile ocupate sau toate starile unei cariere lungi. Listele si detaliile lungi folosesc scroll intern; pe ecranul foarte scund sunt vizibile doar cateva randuri simultan. Probele de geometrie nu inlocuiesc evaluarea vizuala pe telefon. Portrait este pastrat ca fallback, nu a fost reverificat exhaustiv. Nu se declara aprobarea vizuala a proprietarului. Nu s-a repetat simularea de sezon pentru schimbari strict de prezentare. Advanced ramane in asteptare.
