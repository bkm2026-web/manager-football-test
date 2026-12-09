# R24.10.8.1 - Main menu preferences hotfix

Candidat nepublicat, baza exacta R24.10.8, SHA-256 `f6531846a3e50f647b8bbae8ccb29487f7f6bc7316c20735332a0467a0705dd9`.

## Problema si corectia

Proprietarul semnaleaza disparitia selectoarelor de limba, moneda si tema. In arhiva de baza am reprodus o cauza concreta: cand atributul `hidden` al antetului vechi `#top` este fals, regula CSS istorica ascunde `.mf-language-bar`, chiar daca antetul vechi este ascuns efectiv prin CSS in modul manager. Proba reproduce aceasta stare controlata, nu diagnosticheaza direct dispozitivul proprietarului.

- `css/mf-interface.css`: regula istorica se aplica exclusiv interfetei vechi, nu modului manager.
- `css/r23-manager.css`: vizibilitatea explicita a barei in meniul principal, flex pe desktop si grid pe mobil. Sub 351px, limba si moneda ocupa primul rand, iar tema al doilea. In cariera, inclusiv formularul de fondare si administrare, bara ramane ascunsa conform deciziei anterioare; revine in meniul principal.
- Limba RO/EN, cele sase monede EUR/GBP/USD/BRL/JPY/RON si cele opt teme originale sunt pastrate. Niciun JS runtime nu este modificat. Preferintele locale, cheile, motorul, economia, salvari, identitatea vizuala si sloturile sunt pastrate.
- Identificatorul de release devine `3.1-seven-worlds-rc8-master-integration-r11-3-r24.10.8.1`; URL-urile resurselor si inventarul de cache sunt regenerate. Nu sterge datele site-ului.

## Verificari proportionale

- Reproducere pe arhiva de baza: 1/1; bara si antetul vechi ambele au `display:none` in starea problematica.
- Static 4/4 (60 digesturi in inventarul actual).
- Chromium izolat: 3/3 grupuri, 48 combinatii (8 teme x RO/EN x 320/390/1440 px); selectoarele sunt vizibile, utilizabile si in latimea ecranului. Schimbarea preferintelor este persistata in stocarea sintetica. Fondarea, reluarea si administrarea carierei ascund bara, iar revenirea in meniu o restabileste, inclusiv cu antetul vechi in starea problematica. Bytes salvare neschimbati la navigare si schimbarea preferintelor. Zero erori de pagina.
- Probe cu DOM Chromium si resurse injectate, stocare simulata; nu dispozitiv fizic, HTTP/PWA real sau actualizarea unui cache de productie. Nu se ruleaza simulari sportive sau verificari istorice pentru acest patch CSS.

Dovezi: `docs/r241081-qa/before.json`, `browser.json`, `menu-mobile.png`, `menu-desktop.png`. Reproducere: `python scripts/check-r241081-preferences-isolated.py . docs/r241081-qa/browser.json`. Urmatoarele modificari ale meniului trebuie sa verifice vizibilitatea efectiva a celor trei selectoare, inclusiv starea antetului vechi, nu doar existenta lor in DOM. QA minimal, fara gate nou si fara publicare.
