# LW33 — Club HQ, RC1

Versiune: `2.9.5-lw33-hq-rc1`.
Bază: [LW32 RC5, 09b9c25](https://github.com/bkm2026-web/manager-football/commit/09b9c25d699c020a3e46cd4cb4a0ccf29259919e).

## Design și funcționalități

- Identitate Club HQ (varianta A) pentru toate secțiunile, mod întunecat și luminos, cu o singură foaie de stil suplimentară.
- Centrul de comandă: meci, priorități reale, scurtături către buget și finanțele detaliate, clasament, mesaje, calendar de campionat, profil și știri din carieră. Sunt păstrate panourile și controalele preexistente.
- Navigare: 1–5 scurtături ordonabile, revenire la valorile standard, anulare, meniu complet; pe desktop rămân și secțiunile principale, pe telefon bara inferioară afișează favoritele. Preferința se salvează local, separat de carieră (`mf-hq-navigation-v1`).
- Butoanele de decizie și ajutorul contextual RC5 continuă să utilizeze rutele existente. Panourile noi nu execută achiziții, investiții sau schimbări tactice.
- Nu se modifică `js/engine.js`, `js/ui.js`, `css/game.css`, `js/world-editor.js`, setările Drive, schema salvărilor, licențele sau fonturile existente.

## Validare

- `npm run check:static` a trecut 137/137 verificări. Inventarul PWA include 21 de resurse cu hash SHA-256, printre care cele două fișiere Club HQ și cele cinci fonturi locale.
- Cele opt teste unitare Club HQ acoperă preferințele absente sau corupte, ordonarea, limita de cinci scurtături și calculul priorităților.
- Chromium a verificat centrul de comandă la 390 × 844 în mod întunecat și luminos și la 1440 × 900. Probele nu au detectat depășirea lățimii paginii sau erori JavaScript. Testul de navigare verifică meniul, ordonarea, persistența scurtăturilor după reîncărcare și rutele financiare.
- Simularea motorului cu seed `2917` a încheiat câte un sezon în România, Anglia și Canada. Verificările din browser au folosit cariere sintetice. Un telefon fizic și sincronizarea pe un cont Google Drive real rămân în afara acestor probe.
- Toate cele 20 de cazuri Chromium au trecut în rulările de regresie. Proba suplimentară de actualizare de la LW32 RC5 a păstrat trei sloturi și a verificat revenirea offline la copia anterioară când lipsește o resursă din cache.
