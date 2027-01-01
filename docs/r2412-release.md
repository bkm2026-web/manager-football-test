# Manager Football World — R24.1.2

**Start small. Dream big.** Preferintele de afisare apartin meniului principal, nu ecranelor carierei.

## Modificari

- Bara cu Language / Currency / Interface theme este ascunsa in toate cele cinci sectiuni ale carierei, in timpul meciului si la crearea unui club. Controalele raman aceleasi in meniul principal; nu se duplica setarile.
- Butonul persistent de iesire din cariera este denumit Main menu / Meniu principal. Revenirea afiseaza inceputul paginii, cu setarile disponibile. Utilizatorul poate modifica preferintele si continua cariera din acelasi slot.
- Preferintele globale sunt independente de salvarea carierei. Cursurile de afisare ale monedelor sunt cele fixe, orientative, deja existente. Deciziile de meci aplicate sunt salvate ca anterior; editarile neconfirmate in timpul meciului nu sunt salvate automat la iesire.
- Nu se schimba motorul sportiv, bugetele, cheile/formatul salvarilor, restartul, stergerea ori ruta tehnica de recuperare. Interfata standard continua sa nu expuna carierele arhivate.
- Build: `3.1-seven-worlds-rc8-master-integration-r11-3-r24.1.2`. Inventarul PWA regenerat.

## Baza si verificari

Baza: `MF-Football-World-R24.1.1-Candidat.zip`, SHA-256 `d0cb455f6f470526fc8ac31b4f65885008911b120486033363e82bd4c1b189a8`. Toate cele 856 de fisiere ale bazei au fost comparate cu exemplarul folosit pentru verificarea actualizarii, fara diferente.

- Static: 347/347.
- R23/R24 (`npm run test:r2411`): 105/105.
- Offline/localizare/codec (`node --test tests/global-offline.test.mjs tests/r22-localization.test.mjs tests/r19-codec.test.mjs`): 16/16.
- Chromium izolat: 17/17 probe. Toate sectiunile la 320/390/768/1440 px, schimbare RO/RON/Mobile First din meniu, revenire la minutul 15, egalitate exacta a salvarilor si reinitializarea preferintelor. Au fost refacute probele de restart/delete si izolare a sloturilor. Prima executie a scriptului a esuat din cauza unui locator de test ramas pe pagina inchisa; locatorul a fost reconstruit, iar rerularea completa a trecut. Nu a fost o eroare a jocului.
- Actualizare simulata R24.1.1 -> R24.1.2: 8/8, inclusiv fallback si verificarea octetilor resurselor.
- Testul PWA cu stocare reala din `tests/pwa.test.mjs` a fost extins cu revenirea din meci in meniu si schimbarea preferintelor; nu a fost executat in mediul actual.

Dovezi: `docs/r2412-qa/`. Chromium a utilizat resurse injectate, stocare simulata, CSP eliminat pentru fixture, fara module reale Drive. Nu constituie validare HTTP, PWA sau telefon fizic. CI, migrarile istorice, Node 24 si acceptanta reala raman restante. Nu s-a rulat `npm test` integral. Nu s-a modificat repository-ul live.

## Continuare

Urmatoarea etapa sportiva ramane R24.2: roluri individuale si opozitie tactica. Pastreaza setarile globale numai in meniul principal, precum si cele cinci sectiuni, protectia salvarilor si administrarea carierei. Exporta carierele inaintea actualizarilor; patch-ul nu necesita migrare a datelor.
