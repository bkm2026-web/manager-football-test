# R19.1 — Support and functional navigation hotfix

**Stadiu:** candidat local, 8 decembrie 2026. Baza: arhiva completă R19 candidat. Build `3.1-seven-worlds-rc8-master-integration-r11-3-r19-1`. Intervenție înainte de R20, la cererea proprietarului, după capturile Android din Ajutor și diagnostic. Nicio publicare, modificare remote sau trimitere de raport pe GitHub.

## Probleme confirmate și soluții

| Problemă | R19.1 |
| --- | --- |
| Toate acțiunile raportului cereau descriere; mesajul de validare putea rămâne în afara zonei vizibile după focus. | Descarcă, Copiază și Partajează funcționează și cu descriere goală. Pentru GitHub, cerința este explicită în etichetă și avertismentul este lângă câmp. |
| `window.open` urmat de mesaj care presupunea deschiderea GitHub, inclusiv în caz de blocare a ferestrei. | Link nativ către formular, target nou și alternativă în aceeași fereastră; control offline și URL prea lung. Nu afirmă că s-a deschis pagina sau s-a publicat raportul. |
| Partajarea fișierului depinde de API-ul browserului; copierea poate fi refuzată. | Partajare JSON ca fișier sau text, cu mesaje explicite în caz de refuz/anulare. Copiere manuală cu selecția completă a previzualizării. Dacă API-ul de share lipsește, acțiunea este ascunsă și alternativele sunt explicate. |
| Paginile juridice aveau revenire la `/`, ceea ce poate scoate utilizatorul din subdirectorul GitHub Pages. | Revenire la `./index.html`, intrare din EN direct în secțiunea `#en`; documentele juridice în sine nu sunt rescrise. |
| Texte dinamice rămase în RO la diagnostic. | Traduceri RO/EN pentru alegerea carierei, contoare, validări, confirmări, starea salvării, partajare, copiere, descărcare și ștergerea istoricului. |

În R19 butoanele aveau implementări, nu erau simple elemente decorative. Capturile nu confirmă cauza exactă pentru toate acțiunile pe Android. Repository-ul `bkm2026-web/manager-football` a fost verificat prin conectorul GitHub, există și este public, dar navigarea reală și formularul public în sesiunea Android nu au fost validate. Destinația publică este păstrată. Nicio dată de diagnostic nu este pusă în URL-ul GitHub: numai categoria, descrierea, așteptarea, versiunea și markerul tehnic minim al raportului. Utilizatorul trebuie să confirme publicarea pe GitHub. Exportul separat de carieră rămâne un flux privat distinct.

## Verificări

- 300/300 statice, inclusiv digest PWA, codec generat și fișiere protejate.
- 60/60 teste Node 22: suport nou, feedback, PWA simulat/offline, localizare, responsive, onboarding, launch și codec.
- 21/21 grupuri de probe prin clickuri efective în Chromium 144 izolat; 0 erori JavaScript. Opt combinații de layout RO/EN la 320, 390, 1024, 1440 px. Un download JSON nativ a fost recepționat în Chromium și conținutul verificat egal cu preview. Au fost probate și fallback-ul de copiere, share fișier/text, refuz și anulare, lipsă internet, descriere lipsă, URL prea lung, ștergere cu confirmare/anulare, revenire focus, meniu, export separat din slotul corect, documente juridice și destinațiile relative. Vezi `docs/r191-qa/browser.json` și logurile.
- SHA-256 motor neschimbat: `c0be1f84c751874f19dcdd89a151217712cf1511f0ae4e22de2e59fc846416d2`. Codec sursă, Drive/OAuth, stability și aliasuri istorice identice la nivel de fișier. Nu s-au schimbat formule, date de carieră sau chei de salvare.

## Reproducere

```sh
npm run check:static
npm run test:support
node --test tests/r191-support.test.mjs tests/feedback.test.cjs tests/global-offline.test.mjs tests/global-i18n.test.mjs tests/r162-localization.test.mjs tests/r163-localization.test.mjs tests/r164-responsive.test.mjs tests/r18-onboarding.test.mjs tests/mon03-launch.test.mjs tests/r19-codec.test.mjs
npm run test:support:browser
```

Harness-ul browser are rețeaua blocată și capturează navigarea externă; documentele juridice livrate sunt încărcate separat pentru verificarea conținutului. Clipboard și share folosesc dubluri API; download-ul nativ a trecut pe Chromium izolat, nu pe telefon. O încercare HTTP locală a fost blocată de politica browserului; o probă preliminară a harness-ului a generat o eroare la înlocuirea DOM-ului jocului cu documentul juridic, remediată prin pagină separată și verificare a erorilor după toate probele. Nu se declară `npm test` integral verde, testele istorice și Master integral nu au fost rerulate. PWA instalat, sistemul de fișiere Android, clipboard real, meniul Android Share, login GitHub și navigarea reală către documentele juridice după deploy rămân de confirmat.

## Acceptare pe Android / desktop

1. Actualizează la R19.1 fără să ștergi datele browserului; exportă întâi cariera importantă.
2. În Game → About the game, cu English selectat: deschide Privacy Policy și Terms of Service; verifică secțiunea English și revenirea la joc.
3. Raportează o problemă: fără descriere, descarcă JSON și verifică fișierul în Downloads; copiază și lipește într-un editor local; încearcă Share. Cu descriere sintetică, deschide formularul GitHub, verifică repo și câmpurile, **nu publica** dacă doar testezi.
4. Cu modul avion: GitHub explică necesitatea internetului; exportul JSON rămâne local. Confirmă că ștergerea istoricului nu schimbă progresul. În cazul unei cariere active, verifică exportul backup separat.

R20 rămâne următoarea direcție după simulările multianuale; nu modifica formulele înainte de probele de 10–25 sezoane.
