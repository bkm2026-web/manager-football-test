# Integrare explicită, fără heuristici globale

CSS-ul este dezactivat implicit; activează numai în copia TEST după maparea renderer-elor și compararea cu PASS 3. Adaugă stylesheet după stilurile native, setează `data-mfw-cx="on"` pe elementul html. Nu încărca simultan stilurile PASS 2/3/4 și stylesheet-ul cumulativ. Dezactivează adapterul automat PASS 3 în copia QA pentru comparație; elimină încărcarea lui după maparea completă, nu prin suprapunere. Păstrează o bază anterioară pentru comparație; migrează fiecare componentă verificată și elimină overlay-ul vechi numai după acoperirea funcțională. Nu șterge salvări, nu înlocui HTML-ul original cu un demo.

```html
<link rel="stylesheet" href="./css/mfw-cx-cumulative.css">
```

Mapează explicit `--mfw-cx-outline`, `--mfw-cx-surface`, `--mfw-cx-text`, `--mfw-cx-active`, `--mfw-cx-active-text`, `--mfw-cx-accent`, `--mfw-cx-primary`, `--mfw-cx-primary-text` la tokenurile REALE ale celor opt teme. Verifică contrastul activ/inactiv, focus și disabled. Nu introduce paleta testului în produs. Fața opt-in se folosește numai după maparea temei.

## Marcaje

| Atribut | Aplicare |
|---|---|
| `data-mfw-cx-view="id-ruta-reala"` | Containerul paginii reale, nu ruta dedusă din text |
| `data-mfw-cx-title` | Titlu real, dacă nu este h1/h2 |
| `data-mfw-cx-id` | ID stabil de componentă pentru dovezi |
| `data-mfw-cx-role="toolbar"` | Grup Filters & sort, Analysis, Team, Full season etc. |
| `data-mfw-cx-role="action"` / `primary` / `icon` | Control existent. Păstrează handler, semantica, label, disabled, aria-expanded etc. |
| `data-mfw-cx-role="section-menu"` / `nav-item` | Grup vertical și fiecare control; nu aplica unui panel cu conținut arbitrar |
| `data-mfw-cx-role="info"` | Card informativ simplu |
| `data-mfw-cx-role="static-row"` | Rând pur informativ, fără interacțiune |
| `data-mfw-cx-role="action-row"` | Rând care deschide detalii, cel puțin 44 px |
| `data-mfw-cx-table="static"` | Tabel fără controale în celule; nu reduce target-urile interactive |
| `data-mfw-cx-layout="detail"` | Doar wrapper verificat cu înălțime disponibilă definită, două zone grid: header și body |
| `data-mfw-cx-role="detail-header"` / `scroll` | Antet și scroll în zona utilă, fără a bloca scrollul de pagină |
| `data-mfw-cx-role="empty-state"` | Stare reală de date lipsă/zero/eroare cu explicație și acțiune disponibilă |
| `data-mfw-cx-role="match-actions"` | Numai grupul de acțiuni de progres, nu întreaga pagină de meci |

### Exemplu de markup (nu handler nou)

```html
<!-- Păstrează butonul existent cu toate atributele și handler-ele. -->
<button type="button" data-mfw-cx-role="action" data-mfw-cx-face="on">
  <span data-mfw-cx-role="face">Filters &amp; sort</span>
</button>
```

Renderizează `face` în interiorul controlului existent; nu crea un al doilea buton. Verifică handler-ele care inspectează event.target sau querySelector înainte de a schimba structura. Dacă wrapper-ul schimbă comportamentul, nu îl folosi până la adaptarea handler-ului testată. Păstrează textul localizat. Pentru selecție, folosește aria-current/aria-selected existent sau `data-mfw-cx-selected="true"` sincronizat cu starea reală. Nu marca un buton dezactivat ca activ. Nu reduce fontul global, nu utiliza zoom/scale.

### Brand în antetul existent

```html
<span data-mfw-cx-brand>
  <strong data-mfw-cx-brand-mark>MFW</strong>
  <span data-mfw-cx-brand-name>Manager Football World</span>
</span>
```

Reutilizează wordmark-ul real dacă există. Înlocuiește doar identificatorul MFW redundant din antet, nu identitatea clubului. Folosește un singur slot vizibil per header; în Match Centre păstrează brandul pe rama/antetul existent. Nu insera automat pe fiecare pagină prin MutationObserver.

## Inspector real și registru

`tests/mfw-cx/mfw-cx-audit.js` este QA-only, nu îl include în runtime de producție. Încarcă în mediul de test după ce ai deschis ruta și starea reală. Exemplu în consola testului (ID-ul real îl stabilește renderer-ul):

```js
MFWCxAudit.capture({route:'id-ruta-reala',state:'expanded',language:'ro',theme:'tema-reala'})
```

Salvează rezultatul în dosarul QA al rutei. Inspectorul verifică geometria documentului, a componentelor marcate, dimensiunile controalelor, etichete, vizibilitatea titlului și brandului complet; semnalează nav duplicat posibil, nu decide dacă e redundant. Nu apasă butoane și nu trimite date. Inspectorul NU vede toate cazurile de overflow, overlap, canvas, meniuri custom sau stări ascunse. Testează manual și automat scroll până jos, toate acțiunile, focus, contrast, citirea informațiilor, timpul de încărcare, screenshot și utilitatea. Rezultatul inspectorului nu reprezintă verdict de accesibilitate sau PASS de produs. Registrul trebuie completat cu toate rutele și stările reale, nu doar cu cele propuse.

## Teste incluse

```sh
python -m pip install playwright
python -m playwright install chromium
CHROMIUM=/cale/catre/chromium python tests/qa-mfw-cx-cumulative.py
```

Testul folosește `page.set_content`, nu site-ul real. Rulează separat testele proiectului (`npm test`, `test:storage-release-browser`, `test:storage-mature`, testele gate și native conform scripturilor existente). Rebuild runtime și SW prin inventarul real; nu cache-ui documente QA și capturi. Nu publica pe producție.

## Rollback

Îndepărtează `data-mfw-cx="on"` pentru dezactivarea CSS în QA. Pentru rollback real, restaurează build-ul anterior și inventarul/cache-ul asociat prin procedura proiectului, cu export JSON verificat în prealabil. Nu șterge IndexedDB/site data. Revenirea la CSS nu anulează modificări de markup/renderer; acestea se revin prin versiunea testată a codului. Gate-ul nativ rămâne separat și HOLD.

## Marcaje cumulative suplimentare

| Marcaj | Utilizare verificată înainte de activare |
|---|---|
| `data-mfw-cx-role="tabs"` / `tab` | Grup orizontal și tab individual, lățime după etichetă; wrap unde este necesar |
| `data-mfw-cx-role="select"` | Selector nativ existent; păstrează label și valoarea |
| `data-mfw-cx-role="nav-panel"` + `data-mfw-cx-panel="compact"` / `collapsed` | Numai panou de navigare verificat și starea reală; verifică grid tracks, etichete și scroll. Nu forța collapsed. |
| `data-mfw-cx-role="shell-header"` | Antet cu slotul brandului și controalele existente; testează balance, club și CTA |
| `data-mfw-cx-role="calendar-cards"` | Grup de carduri informative, cu acțiuni în toolbar separat |
| `data-mfw-cx-table="interactive"` | Tabel cu controale; rândurile actionabile au minimum 44 CSS px și cresc pentru text multiline |
| `data-mfw-cx-role="dialog-body"` | Corp dialog verificat cu înălțime disponibilă definită, scroll accesibil |

Dimensiuni orientative: față vizuală de tab 24–26 px când textul încape, rând informativ 23–32 px, aria tactilă >=44×44 CSS px. Nu impune înălțimea vizuală unui control interactiv. Nu introduce setări persistente noi de densitate doar pentru a reproduce demo-ul; adaptarea se face în CSS și, dacă există deja, prin setările aprobate.

Inspectorul este livrat în `tests/mfw-cx/`, exclus din staging runtime. Pachetele din `istoric/` sunt dovezi și referințe, nu fișiere runtime. Un singur stylesheet activ: `css/mfw-cx-cumulative.css`.
