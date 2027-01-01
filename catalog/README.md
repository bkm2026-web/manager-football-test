# Catalog geografic v1

Fiecare dintre cele 2.362 de poziții din cele 79 de asociații are un nume fictiv de club format în jurul unei localități din GeoNames. Setul cuprinde 62 de cluburi românești în divizii de 16, 22, 12 și 12. Selecția românească acordă prioritate satelor precum Viscri, Ciocănești, Șirnea, Gărâna și Moieciu de Sus. Catalogul păstrează diacriticele GeoNames și normalizează formele românești cu virgulă dedesubt.

- [Registrul TSV](geonames-v1.tsv) asociază poziția, cheia internă existentă și numele afișat cu țara, localitatea, ID-ul și codul GeoNames, populația, coordonatele, fișierul-sursă și data consultării. Pagina unei localități se găsește la `https://www.geonames.org/<geonames_id>/`.
- **2.179** de poziții folosesc înregistrări `PPL` cu populație raportată între 1 și 5.000. Acesta este criteriul documentat pentru o localitate mică. Confirmarea clasificării administrative rurale, unde se cere, folosește registrele locale.
- **31** folosesc excepția pentru microstate din Gibraltar, Malta și San Marino. GeoNames documentează localitățile și cartierele atribuite.
- **152** au localitatea identificată și statutul rural rămas de confirmat în Algeria, Egipt, Fiji, Coreea de Sud, Arabia Saudită, Nigeria și Insulele Solomon. Rândurile respective au marcajul `rural_status_pending`.

Numele afișate folosesc forma **FC Localitate**. Generatorul încearcă **AFC** și apoi **SC** când eticheta ar coincide cu o altă etichetă sau cu o cheie internă. Compararea normalizează diacriticele, spațiile și punctuația. Verificarea de coincidențe cu registrele tuturor cluburilor reale rămâne deschisă.

Numele noi sunt afișate în selecția de club și în joc pentru carierele create cu versiunea acestui catalog. Motorul folosește aceleași chei, poziții și ID-uri. Salvările anterioare păstrează regulile de afișare în vigoare la crearea lor. Numele de club fondat și modificările din editor au prioritate.

Pentru a reface doar etichetele, cu aceleași localități și aceeași proveniență, rulează `python3 scripts/catalog-localities.py --relabel` și apoi `npm run pwa:generate`.

## Sursă și licență

Date de localitate © [GeoNames](https://www.geonames.org/), reutilizate sub [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Am selectat un subset de rânduri din extrasele din 3 decembrie 2026, am normalizat textul și am adăugat numele fictive ale cluburilor. [Descrierea câmpurilor și extrasele](https://download.geonames.org/export/dump/) · [Amprentele fișierelor GeoNames](geonames-v1-sources.json)

Regenerare cu extrasele ale căror amprente sunt în registrul surselor. GeoNames își actualizează arhivele publice, iar extrasele mai noi pot produce selecții diferite.

```sh
node scripts/check-engine.mjs --catalog-only --catalog-json /tmp/mf-inventory.json
python scripts/catalog-localities.py /cale/catre/extrase /tmp/mf-inventory.json --date 2026-12-03
node --test tests/catalog.test.mjs
npm run pwa:generate
```

## Beta 3: expansion identities

`expansion-identity.json` assigns 228 fictional display labels to the existing expansion keys. It reuses 224 previously attributed GeoNames localities from the v1 register (same country, PPL, population 1–5000); multiple independent fictional clubs may share a locality. No new locality records were downloaded or independently verified. These are shared-locality placeholders, not unique new villages; the 152 pending rural classifications in v1 remain open. Real-club name collisions have not been independently checked. Source attribution and licence above apply. Regenerate with `python3 scripts/expansion-identity.py` and `npm run pwa:generate`.
