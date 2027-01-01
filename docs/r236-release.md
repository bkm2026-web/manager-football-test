# R23.6 — Integrare 1.0 Beta (candidat de staging)

9 decembrie 2026 · build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.6` · **nepublicat**. Baza este arhiva completă R23.5.1 (SHA-256 `405136a7db862e45c9d0bcf31f7bd20c92427103aa66c94c369acb3bb83dac9a`), nu un checkout Git verificat. Start small. Dream big. Conquer the football world.

## Livrat

- Pagina principală prezintă mai întâi cele trei cariere locale R23. Cardurile ocupate sunt primele și afișează numele clubului, managerul, asociația, divizia, sezonul și următoarea provocare reală, inclusiv minutul meciului domestic în curs. Titlul și scurtătura pentru carierele clasice R22 le fac ușor de găsit. Lista și acțiunile clasice rămân cele existente; carierele noi nu sunt condiționate de abonament.
- Slotul 1 păstrează exact cheia `mf.r23.1.preview.career`; sloturile 2 și 3 folosesc sufixele `.2` și `.3`. Formatul R23.5.1 și formatele R23 mai vechi acceptate de el nu se schimbă. Nicio migrare, conversie, ștergere sau rescriere automată la citire. Modul clasic folosește spațiul său de salvare existent, nu aceste chei.
- `js/r23-slots.js` izolează accesul pe slot și verifică prin recitire scrierile. UI refuză suprascrierea la fondare/import, notifică starea coruptă sau indisponibilă, oferă exportul originalului brut și permite ștergerea individuală numai după confirmare. Conflictele și schimbările din altă filă blochează scrierea până la redeschidere; acțiunile respectă blocarea writer/update existentă. Importul asincron nu se aplică unei alte sesiuni de carieră. O eroare de recitire este raportată ca scriere neconfirmată, nu ca succes garantat.
- Export JSON individual; restaurare numai într-un slot R23 liber, fără import automat R22. Erorile de cotă sunt vizibile. Moneda de prezentare RO/EN folosește conversia aproximativă deja existentă în joc; valorile economice rămân EUR. Nu sunt introduse funcții economice sau sportive noi.
- `index.html` și `start.html`, versiunile resurselor, manifestul și inventarul worker-ului sunt sincronizate. Motorul R22 (`53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`), motoarele R23 de meci și carieră, catalogul, codec-ul, `index1.0.html`, Drive/OAuth și analytics sunt identice cu baza. UI clasic: numai etichetă/desemnarea carierelor și traducerea aferentă. Noul motor rămâne local, fără Google Drive. Nu sunt modificate reguli de licențiere, acces sau repo live.

## Dovezi din R23.6 (nu cumula repetările)

Node 22.16.0, arhivă locală. Rulate pe candidatul final:

| Verificare | Rezultat | Dovezi |
|---|---:|---|
| `npm run check:static` | 347/347 | `r236-qa/static.log` |
| `npm run test:r236` | 82/82 (72 existente + 10 noi) | `r236-qa/r23-tests.log` |
| Node, cloud resilience, onboarding, codec, R22 localizare, launch și currency | 25/25 | `r236-qa/r22-targeted.log` |
| `npm run test:offline` (VM) | 8/8 | `r236-qa/offline-vm.log` |
| Actualizare VM R23.5.1 → R23.6, resurse reale și CacheStorage/fetch simulate | 8/8 | `r236-qa/upgrade-vm.json` |
| Chromium izolat sloturi/landing | 16/16 | `r236-qa/browser-slots.json` |
| Chromium izolat touchline/piață/internațional | 11 + 12 + 14 = 37/37 | rapoartele `browser-*-regression.json` |
| HTTP real local | BLOCAT, 0 probe | `r236-qa/http-smoke.json` |

Chromium: 53/53 grupuri în total, clickuri reale, 320/390/768/1440 px, date sintetice și stocare simulată; zero erori de pagină. Fixture-urile cupelor sunt aceleași ca R23.5.1 (CAN titlu natural S5, GIB Elite controlat seed 2). Testul sloturilor creează două cariere AND, păstrează snapshot-ul unui slot R22 sintetic, copiază la minutul 15, avansează copia independent, verifică ștergerea și refuzul importului invalid. Smoke HTTP a fost încercat și oprit de `net::ERR_BLOCKED_BY_ADMINISTRATOR`. Testele izolate nu încarcă CSP/stability/Drive; blocarea writer este simulată, nu măsurată între file reale. Nicio verificare pe telefon fizic sau retenție reală.

Actualizarea VM folosește exact worker-ul și bytes-urile din arhive: inventar de 49 resurse anterior și 50 nou; respinge resursă coruptă, păstrează cache-ul anterior integral, servește offline resursele exacte în ambele versiuni, respinge versiuni necunoscute, revine la vechea pagină dacă lipsește un asset nou și repară la reconectare. Nu dovedește înregistrarea reală a unui service worker, permisiunile sau migrarea/rollback-ul unui PWA instalat.

Reproducere, din rădăcina arhivei: `npm run test:r236`; `npm run test:r236:browser:isolated` (Python Playwright + Chromium); `node scripts/check-r236-upgrade.mjs /cale/catre/R23.5.1-dezarhivat /tmp/mf-r236-upgrade.json`. Pentru regresiile cupelor: `node scripts/check-r2351-journey.mjs /tmp/mf-r2351-journeys.json /tmp/mf-r2351-natural-title.json` și `node scripts/check-r2351-browser-fixture.mjs /tmp/mf-r2351-elite-winner.json`, apoi `npm run test:r2351:browser:isolated`. Selectorii browser istorici aleg explicit slotul 1; nu se modifică regulile/fixture-urile sportive ale versiunilor istorice.

## Poarta de lansare — încă deschisă

**Candidat de staging, nu aprobare de producție.** Nu s-a rulat `npm test` integral: checkout Git, Node 24, migrările istorice și dependențele/HTTP browser real rămân de validat. Nu există testare Drive cu cont real; integrarea Drive R23 nu este implementată. Nu au fost rulate din nou toate sezoanele lungi din R23.5.1, deoarece nucleul este byte-identic. Nicio afirmație că jocul este gata de publicare fără riscuri.

1. Proprietarul confirmă baza reală `main` și creează staging separat (origine diferită de cea live, fără configurarea OAuth/producției). Păstrează un snapshot al release-ului live, build, commit, asset-uri și posibilitatea de revenire. Nu încărca salvări reale în repo, fixture-uri sau servicii terțe.
2. În checkout Git complet, Node 24 + dependențele documentate: rulează `npm test`, `npm run test:r236`, probele Chromium R23 și verificările PWA reale; consemnează exact rezultatele și build-ul. Orice eroare critică de date/sport/actualizare blochează lansarea.
3. Pe telefon(e) și desktop real(e), într-un profil de test, creează carieră clasică sintetică și carieră R23.5.1, apoi actualizează staging la R23.6. Verifică numele/lotul/istoricul, bugetul, minutul meciului și salvările după refresh, închidere și offline. Testează cele trei sloturi, export/import, file concurente, actualizare cu joc deschis, instalarea și revenirea offline; verifică RO/EN și layout-ul fără a șterge datele site-ului.
4. Cu cont de test autorizat, verifică Drive clasic, restaurarea divergentă, OAuth și offline. Pentru R23, exportul manual rămâne backup-ul oferit; lipsa sincronizării trebuie comunicată și acceptată explicit înainte de lansare sau implementată separat, fără atingerea conturilor/carierei clasice.
5. Invită voluntar jucători la staging cu cariere noi/test sau copii furnizate cu acord. Fără reset, migrare forțată sau promisiuni de protecție nevalidate. Obține feedback despre primul meci, revenire, controlul managerului și problemele întâlnite. Nu confunda probele automatizate cu retenția umană.
6. Publicare numai după confirmarea proprietarului și trecerea porții. Reamintește exportul individual înainte de actualizare. Dacă apar probleme, oprește extinderea/publicarea; revino controlat la build-ul anterior confirmat, păstrând datele. R23.5.1 vede doar cheia slotului 1; sloturile 2–3 rămân pe origine, dar sunt inaccesibile în UI-ul anterior până la revenirea R23.6. Exportă toate cele trei înainte de downgrade și nu rescrie slotul 1 cu progresul altuia. Nu șterge cache/stocare sau salvări ale jucătorilor ca soluție de remediere. Un rollback de server nu este același lucru cu testul VM de fallback al cache-ului.

Următorul pas: R23.6.1 — acceptanță reală, remedierea exclusiv a problemelor constatate și decizia de lansare. Îngheț funcțional până atunci.
