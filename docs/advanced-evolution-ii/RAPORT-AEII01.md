# AEII-01 — RAPORT checkpoint 1

Status: OPEN / QA pregătit; runtime neschimbat. Nu este release și nu se schimbă versiunea aplicației.

## Verificări realizate
- HEAD inițial al ramurii Advanced: 4c681b7e6a5e6253ff3cf81bd94b7c1d335a28cb. Test: 3786990485dad095a5a1e379dee6ce1657613abf.
- Inventar module și contracte: vezi ARCHITECTURE.md, bazat pe sursele din commit-ul inițial.
- Arborele Git al patch-ului de teste pregătit (39c614cdc73f650bef9f62787e62a08c7b524755) a fost comparat cu baza: numai package.json, scripts și tests diferă. Fișierele runtime și SW au aceleași blob-uri.
- Identificat commit-ul .35 autentic: f24f93ccbbdbcfde71e82afca5c65f0d9c70c778; verificat meta release. Fixture-uri S10/S25/S50 există în repo.
- Checkout local: BLOCKED, git ls-remote nu rezolvă github.com (DNS). Nu există rezultate noi de Node/Chromium local pentru HEAD.
- Adăugate patru teste cross-domain în suita actuală, test de identitate byte a baseline-ului, matrice de UI pentru landscape + blocare portrait și parametru explicit candidate-release pentru test nativ .35→HOTFIX6. Testele istorice rămân disponibile. Pragurile de densitate sunt specifice controalelor modificate; măsurătorile nu înlocuiesc acceptarea de accesibilitate fizică.

## Execuție CI
Workflow .github/workflows/aeii01-baseline.yml, numai ramura Advanced, permisiuni contents:read, fără deploy. Trei joburi: regresie/worker, UI real injectat cu storage sintetic, upgrade nativ .35→HF6 pe profil temporar și loopback. Matricea completă UI propune 2 limbi x 8 teme x 4 viewports x 8 rute = 512 măsurători + orientare. Nu presupune PASS înainte de rezultate. Rapoartele UI/nativ se atașează ca artefacte. Orice eșec trebuie investigat, nu ascuns.

## Gate-uri încă OPEN
Regresie candidat, matrice UI, audit subpagini, criterii tactile fizice, A01–A12 HTTPS Android, lanțul .33→.34→.35→HF6 (arhiva .34 nu a fost identificată în istoricul consultat), S50 pe telefon, rollback. Workflow-ul nu certifică aceste probe fizice. Nu trece la AEII-02 fără baseline acceptat. Producție HOLD.
