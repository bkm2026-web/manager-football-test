# MON-04–07 · Complete Edition — candidat TEST

Build `2.9.5-mon07-complete-rc1`. Bază GitHub: PRIV-01, `64c34ce28e3ff36bbc592642daa5ade1cd58672d`. Include toate fișierele pachetului MON-04. Nu publicați direct pe main. Toate prețurile și activările sunt demonstrative; nu există checkout, facturare sau licențe comerciale active.

## Publicare web

Funcțiile MON-04–MON-07 au fost pregătite pentru buildul de producție `2.9.5-complete`, pe baza `58d3b25`. Politica revizuită din PRIV-01 rămâne în TEST. Rezultatele de mai jos descriu candidatul de test și integrarea sa. Pentru punctele deschise, vezi [roadmap](roadmap.md).

## MON-04 — catalog și provocări

Catalogul și cele 20 de provocări sunt descrise în `docs/mon04-full-control.md`. PRO și ULTIMATE nu includ editorul; Full Control este separat sau inclus în COMPLETE. Prețurile rămân cele aprobate. În acest build, beneficiul PRO de șase sloturi este extins la Drive.

## MON-05 — World Builder

În World Studio Full Control → World Builder, într-o carieră nouă înaintea primului meci și fără operațiuni restante:

- Adaugă efectiv două sau patru cluburi AI la liga regulată selectată, cu 22 de jucători noi per club, capital și rating inițial configurabil. Cluburile vechi și identificatorii lor rămân. Poți aplica mai multe extinderi succesive, cu prefixe distincte, în limitele validate.
- Format de două sau patru manșe; număr par între 8 și 32 de echipe, maximum 96 de etape și maximum 90 de cluburi în țara activă. Nu este implementată eliminarea cluburilor sau reducerea dimensiunii ligii.
- Fond de premiere 0–1 miliard EUR, repartizat integral conform distribuției de clasament. Calendarul, clasamentul, cupa și obiectivele sunt regenerate înainte de debut.
- Reguli competiții: cupă națională cu toate cluburile sau doar primele două ligi, premii 0–500% din valorile standard, 1–3 promovări/retrogradări directe în sistemele deschise eligibile cu două ligi. Nu se schimbă locurile continentale.
- Metadate validate `mfWorld05` în salvare. Modificările sunt Sandbox; certificarea provocărilor este invalidată. Previziualizare, confirmare și undo conform World Studio.
- Nu sunt disponibile încă ligi/țări complet noi, formate arbitrare, reducerea numărului de echipe, ligi speciale cu play-off, competiții continentale personalizate sau editarea structurii după debut. Regulile speciale existente rămân protejate. Formulele sportive și economice de bază nu au fost recalibrate; numărul de jocuri, formatul și premiile personalizate schimbă intenționat rezultatele economice. Impactul pe termen lung și schimbarea țării într-o carieră personalizată necesită QA suplimentar.

## MON-06 — profil global local

Acces din Club → Profil global, Joc → Profil global și ecranul inițial. Arhiva dispozitivului conține rezumate ale salvărilor confirmate, separate autentic/Sandbox: număr de cariere, sezoane, meciuri, victorii, promovări, trofee, record de numerar și serie de victorii, plus cele 20 de provocări. Dedupe după UUID de carieră, nu după slot; o copie cu progres mai vechi nu suprascrie recordul nou. Dacă o certificare a fost invalidată în arhivă, invalidarea rămâne pentru aceeași provocare. Nu este o certificare anti-cheat sau clasament online. Deschide și salvează carierele vechi o dată pentru atribuirea ID-ului; copiile vechi fără ID nu pot fi deduplicate sigur. Unele statistici istorice lipsesc din salvările vechi. Arhiva locală este limitată la 1000 de cariere; se poate exporta/importa în format JSON și șterge separat de salvări. Importul nu constituie certificare de server. Profilul nu se sincronizează automat între dispozitive; ID-ul și progresul carierei se păstrează în backup/Drive, iar profilul poate fi transferat manual. Politica de confidențialitate actualizată.

## MON-07 — Premium Cloud și pregătirea licențierii

- FREE: trei sloturi noi. PRO, ULTIMATE, COMPLETE: șase sloturi locale și șase sloturi Drive. Full Control separat nu acordă beneficiile PRO.
- Legăturile existente continuă să funcționeze după revenirea la FREE; o legătură nouă premium necesită activare demo. Restaurarea necesită un slot local liber eligibil. Marcajul vechi `mf2914-drive1` rămâne pentru 1–3, `mf2914-drive2` este folosit pentru 4–6. Interogarea cuprinde ambele marcaje. Se păstrează izolarea conturilor și conflictul între revizii fără suprascriere automată.
- Configurația OAuth, scopul Google Drive și autentificarea existentă nu au fost modificate. Nu se schimbă cheile salvărilor. Actualizați toate dispozitivele înainte de folosirea sloturilor 4–6 sau a universurilor custom.
- `MFStudio.entitlementSnapshot()` oferă drepturile demo centralizate, cu `paymentEnabled:false`. `scripts/license-contract.mjs` este doar un prototip de verificator Ed25519 pentru licențe semnate, cu audiență, cont, expirare și revocare furnizate de un backend de încredere. Nu este conectat la joc. Cheile din teste sunt efemere. Pentru producție sunt necesare autentificare server, registru drepturi, verificarea plăților și rambursărilor, stocare sigură și revocare, politici comerciale și validare legală. Nu există astfel de servicii live în pachet.

## Teste executate local

| Probă | Rezultat |
|---|---|
| `npm run check:static` | 186/186 |
| `tests/mon07-complete.test.mjs` | 6/6 |
| `tests/mon07-drive.test.mjs` | 1/1, serviciu Drive simulat |
| `tests/mon07-license.test.mjs` | 1/1, chei de test |
| Regresii Club HQ, Studio, MON-03, PRIV-01, MON-04 | 39/39 |
| Chromium inline, stocare simulată | World Builder confirmat, profil vizibil, 320/390/768/1536 px fără overflow, 0 erori JS |

Motor real: Canada 8→10 cluburi, 36 etape, fond 1.500.000 EUR repartizat integral, cupă la 200%, sezon terminat în 39 pași, 36 meciuri de campionat, sezon următor generat și validat. România: protecția ligilor cu split, extindere Liga 4, cupă top 2, un pas real. Anglia: schimb direct de trei echipe, număr conservat. Profile: deduplicare, ordine, separare, invalidare. Drive: 6 încărcări, sincronizare FREE, conflict păstrat, restaurare slot 5, izolare între conturi. MON-04: 20/20 activări și serializări, teste de regresie incluzând un sezon U23.

Nu s-a realizat autentificarea într-un cont Google real, testarea PWA end-to-end cu serverul public, validarea IndexedDB pe dispozitive fizice, rularea naturală a tuturor provocărilor lungi sau un stress-test de 100 sezoane al universului custom. Acestea rămân criterii de acceptare QA-FINAL, împreună cu compatibilitatea între țări și upgrade/rollback. Backup înainte de test; rollback la PRIV-01 doar cu copii pre-MON-07, nu cu universuri personalizate sau sloturi noi. Nu se declară lansare comercială.

## Verificări la instalarea în Cloud

- 186/186 verificări statice. Probele Drive și licențiere au folosit un serviciu simulat și chei de test.
- În Chromium, cariera sintetică din Canada a trecut de la 8 la 10 cluburi și la 36 de etape. Patru manșe și fondul de 1.500.000 € au rămas salvate după reîncărcarea offline în FREE. Exportul separat al profilului JSON a conținut o singură carieră Sandbox.
- Actualizarea PWA din PRIV-01 a păstrat cele trei sloturi de test existente. A trecut și proba de revenire offline la cache-ul anterior când lipsește o resursă din versiunea nouă.
