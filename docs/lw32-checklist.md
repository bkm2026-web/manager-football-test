# Checklist de lansare — Manager Fotbal LW32 RC2

Versiune candidat `2.9.5-lw32-rc2`. Nu șterge datele aplicației și nu restaura automat o salvare peste alt slot.

## Înainte de merge (toate obligatorii)

- [ ] HEAD de bază GitHub verificat; importatorul a terminat cu succes; `git diff --check` și `git status` revizuite. Nicio modificare la OAuth, analytics, căi permanente, fonturi, aliasuri și `index1.0.html`.
- [ ] `npm ci`; `npm run check:static`; `npm run test:unit`; `npm run test:engine`; `npm run test:browser` (CI existent, istoric complet, Chromium disponibil). Nu marca testele neexecutate ca trecute.
- [ ] PWA: actualizare din `2.9.5-des08-beta`, cache nou și inventar complet, încărcare offline după instalare, revenire online, fără ștergere de salvări. Verifică pe desktop și telefon real.
- [ ] Într-un profil/slot de test: export .json.gz înainte de update; import o copie într-un slot liber; verifică buget, jucători, reputație, încredere, calendar și istoric; continuă un meci, salvează și reîncarcă. Fără suprascrierea originalului. Testează și o salvare fondator demis, dacă ai una de test.
- [ ] În scenariul De la zero (Liga IV România), wizardul afișează reputație 0, încredere 60/50/40 după dificultate. Alte scenarii: reputație <=30; fără resetare la migrare. Clubul fondat rămâne accesibil la încredere 0; un club preluat nu beneficiază de protecție.
- [ ] Panourile LW32 se văd și se citesc pe mobil și desktop; linkurile conduc la secțiunile corecte. Verifică manual/acceptare/automat, staff 3 vs 5, costul unei oferte neconfirmate, un raport FFP, priorități lot și academie. Afișarea recomandărilor nu execută acțiuni.
- [ ] Verifică un transfer real eligibil, o ofertă respinsă financiar, o renegociere și un talent rar, fără duplicare de jucători; verifică salvarea după acțiune.
- [ ] Conectare Google / Drive cu cont de test: export, upload, download, restore slot liber, conflict/divergență, utilizare offline; fără date reale și fără schimbare de OAuth.
- [ ] Dacă obiectivul de certificare cere test consecutiv 100 sezoane specific RC2, rulează înainte de GO. Testul LW30 nu acoperă D3.
- [ ] PR către `main`, checks verzi, revizie owner și aprobare explicită de merge. Fără bypass checks, force push sau publicare automată din importator.

## După merge

- [ ] Verifică GitHub Pages și URL-ul existent `https://bkm2026-web.github.io/manager-football/` (dacă Pages folosește ruta standard), release în HTML, actualizare SW, consola browser, start carieră test, încărcare salvare copiată și meniu offline. Confirmă că versiunea servită este RC2 și că nu coexistă active incompatibile.
- [ ] Înregistrează SHA publicat, data, URL-ul deploymentului și rezultatele în changelog. Tag numai după aprobarea proprietarului.

## Rollback

Dacă apare eroare critică, oprește lansarea; păstrează exporturile înainte și după update. Folosește un PR de revert al commitului/merge-ului de release (nu reset/force-push), verifică PWA și CI. Nu șterge IndexedDB/localStorage. Dacă o salvare nouă nu se deschide pe versiunea veche, păstrează exportul nou și importă backup-ul anterior doar în slot liber. Evită reintroducerea unui cache mai vechi fără verificarea activelor. Owner aprobă revenirea.
