# R25.10.28 — Physical Device Acceptance (HOLD)

Motor unic R25.10.25; format `mf-r25.10.25`; UI compact .26 + .28. Acest checklist completează `docs/r25-10-27-staging-checklist.md`. Nu publica pe domeniul existent și nu face merge fără aprobare explicită. Nu folosi datele reale ale utilizatorilor în QA.

## Pregătire

- Exportă separat JSON din fiecare slot înaintea actualizării; păstrează arhiva canonică .27. Verifică restaurarea într-un slot liber de test. Nu folosi clear site data/uninstall pentru depanare inițială.
- Generează copia cu `node scripts/build-r25-10-27-staging.mjs . ../mfw-staging-25.10.28` sau folosește arhiva locală de staging .28. Alege cu proprietarul o origine HTTPS izolată, fără CNAME-ul canonic. Nu servi ZIP-ul de repository integral.
- Notează modelul telefonului, Android, versiunea Chrome, rezoluția CSS landscape, scalarea fontului, tema, limba, moneda, metoda de instalare, release-ul și durata probei. Folosește o carieră QA, nu modifica o carieră importantă.

| ID | Probă manuală | Acceptare | Stare |
|---|---|---|---|
| D1 | Chrome Android landscape, barele de sistem vizibile, navigare gesturi / butoane; font normal și mărit | Comenzile esențiale accesibile, text lizibil; nicio suprapunere/ieșire din viewport; scrol numai în zonele dedicate | NOT RUN |
| D2 | Înainte de meci: 2D, Simulare, Pregătire, Asistent, ajutor | Patru acțiuni și info; deschidere/închidere corectă; niciun meci pornit la simpla deschidere a meniului | NOT RUN |
| D3 | Lot: Filtre și ordine, filtre GK/DEF/MID/ATT, sortare, reset, profil și Echipă | Filtru activ vizibil; listă corectă; toate acțiunile originale accesibile, fără scrieri la navigare | NOT RUN |
| D4 | Piață: Secțiuni, toate cele 9 destinații, buget, analiză, negocieri, filtre; extinde/restrânge meniul | Selector accesibil inclusiv după scroll; comenzi și etichete accesibile; nu se face transfer la navigare | NOT RUN |
| D5 | Club: sponsor, academie, Campus; Finanțe: sold și operațiuni; Clasament: Calendar; Mesaje | Dialoguri și subsecțiuni accesibile; back / Escape (tastatură) / touch, fără blocaj | NOT RUN |
| D6 | Opt teme, RO/EN, șase monede; font sistem mărit; schimbare landscape/portrait/landscape | Preferințe păstrate, contrast și lizibilitate inspectate; pe desktop control direct | NOT RUN |
| D7 | Export/import trei sloturi, format compact/standard; fișier corupt, destinație ocupată, quota reală, taburi simultane | Fără pierdere de scrieri confirmate; conflict explicat; backup valid | NOT RUN |
| D8 | Instalare PWA .27 pe staging, actualizare la .28; offline, relansare, background/foreground | Cache coerent, progres identic; niciun amestec de release-uri | BLOCKED local / NOT RUN fizic |
| D9 | Meci live 2D, 10 partide automate, 3 moduri asistent, un meci în cupă; notează FPS, RAM, baterie, timp de răspuns | Aceleași reguli, fără freeze, pierderi de progres sau consum anormal; praguri de performanță convenite pe dispozitiv | NOT RUN |
| D10 | Revizuire rezultate și capturi, aprobarea proprietarului | GO explicit numai după gate-urile .27 și .28 aplicabile; altfel HOLD | PENDING |

## Dovezi necesare

Pentru fiecare probă: PASS / FAIL / BLOCKED / NOT RUN, model + versiuni, data, pașii, rezultat observat, captură fără date personale, impact, reproducibilitate. Pentru defecte de UI: rezoluție CSS, tema, limba, mărimea textului, starea meniului lateral și pagina. Pentru un defect de progres: backup QA înainte/după și log; nu șterge salvarea originală.

Rollback .27: același format de salvare, folosește resurse exacte din release, fără fișiere amestecate; nu reveni la .24 după adoptarea .25. Acceptarea fizică nu se poate substitui cu emularea Chromium sau CacheStorage VM.
