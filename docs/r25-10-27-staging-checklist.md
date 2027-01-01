# R25.10.27 — Gate-uri pentru staging și publicare

Candidatul .27 are motorul unic .25, UI .26 și formatul `mf-r25.10.25`. Nu publica repository-ul complet. Generează copia locală cu `node scripts/build-r25-10-27-staging.mjs . ../mfw-staging-25.10.27`, verifică `node scripts/check-basic-project.mjs ../mfw-staging-25.10.27`. Origine HTTPS separată de producție, fără CNAME-ul canonic. Folosește exclusiv cluburi și salvări QA, un profil browser de test și un cont autorizat separat pentru Drive, dacă se include în acceptare.

| Gate | Proba și criteriul | Stare |
|---|---|---|
| L1 | Regresie 263/263, static 4/4, format unic, istoric exact. | PASS local |
| L2 | 7 sezoane noi, 104 restaurări istorice, comenzi, 3 sloturi și erori simulate, export/import UI. | PASS local |
| L3 | 76 resurse de staging, SHA-256, static, VM .26→.27. | PASS local |
| S1 | Proprietarul aprobă origine/branch de staging; verifică domeniul, scope și inventarul; CI pe checkout real. | PENDING |
| S2 | Android fizic și desktop: RO/EN, 8 teme, 6 monede, 3 sloturi; fondare, lot, piață, finanțe, mesaje, meci 2D; 4 comenzi pre-match fără derulare în landscape normal; test și la font mare. | NOT RUN fizic |
| S3 | Export separat înaintea update; sloturi standard și compact, import valid/corupt, slot ocupat, quota reală, restart/delete anulat și confirmat numai pe QA. Nicio pierdere neconfirmată. | NOT RUN pe origine |
| S4 | Două taburi reale, sesiune secundară read-only sau conflict explicit; nicio scriere pierdută, reluare după închiderea primului tab. | NOT RUN pe origine |
| S5 | Instalează .26 pe staging; deschide un meci live; update .27 cu backup, confirmă activarea o singură dată; refresh, offline, rețea întreruptă, reluare și rezultate identice. | BLOCKED local HTTP; NOT RUN HTTPS |
| S6 | Corupe/trunchiază o copie de staging izolată (nu producția), confirmă refuzul release-ului mixt, revenire la ultimul cache verificat, reparare online. | PASS VM; NOT RUN real |
| S7 | Măsoară timpi, RAM, FPS, baterie și quota pe telefoane reale; testează background/foreground și reconectare; documentează praguri de acceptare. | NOT RUN fizic |
| S8 | Drive doar cu aprobare explicită și cont de test; verifică export, restore și conflicte între dispozitive; niciun acces la date personale. | NOT RUN |
| S9 | Proprietarul verifică limitările sportive și UX, aprobă explicit GO/NO-GO. | PENDING |

**Rollback:** exportă JSON pentru fiecare slot și păstrează arhiva canonică .26; pe staging testează revenirea cu fișierele exacte și cache coerent, nu combina resurse din versiuni diferite. .26 și .27 împart formatul `mf-r25.10.25`; .24 nu poate deschide salvările deja adoptate. Nu folosi clear site data/uninstall ca prim pas; poate elimina progresul local. Dacă este necesară restaurarea, importă copia într-un slot liber, verifică istoricul înainte de orice ștergere. Nu publica pe domeniul existent și nu face merge fără aprobarea proprietarului. Publicarea rămâne HOLD cât timp gate-urile necesare sunt deschise; dacă Drive este exclus din scopul de lansare, consemnează decizia explicită.
