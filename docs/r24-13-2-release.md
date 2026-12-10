# R24.13.2 - Campus 3D Visual

Candidat nepublicat, baza integrala R24.13.1 SHA-256 `7da897ed652f8f48831da340c1c696280419a4c458a19424c4c92e536754fb97`.

Interventie grafica punctuala inainte de R25 Advanced: inlocuit desenul SVG schematic din Campus MFW cu o ilustratie originala generata, stil 3D izometric, salvata local in `assets/mfw-campus-3d.webp` (1672x941, 637022 bytes). Aceeasi resursa este folosita pentru preview-ul desktop din Club (decupat ca banner) si pentru vederea completa din Campus. Imaginea completa este afisata proportional, fara decupare, iar cele patru butoane de facilitati sunt alaturate in zona de informatii si comenzi cu scroll intern. Etichetele, nivelurile, capacitatea, preturile si investitiile reale raman furnizate de motor. Imaginea este ilustrativa, nu se schimba cu nivelul facilitatilor si nu reprezinta capacitatea exacta. Nu este un motor 3D, nu se adauga mecanici sau servicii externe. Toate temele, RO/EN, landscape obligatoriu, motor, economie si salvare sunt pastrate.

## Verificari efectuate
- Static: 4/4 grupe trecute; 63 resurse cu digesturi PWA (inclusiv noua imagine).
- Chromium 144 local izolat, Compact Manager / RO, 732x292, 844x390, 1366x768: decodare imagine WebP, incadrare, patru carduri de facilitati deschise/inchise la fiecare dimensiune (12 probe), salvare identica in toate cazurile, zero erori JS. Preview desktop verificat. Capturi inspectate. Dovezi in `docs/r24-13-2-qa/`.
- `python3 scripts/check-r24-13-2-campus-browser.py . /tmp/mfw-campus/report.json`
- Niciun fisier al motorului, economiei, stocarii sau orientarilor nu este schimbat. Nu se repeta suitele istorice sau simularile sportive pentru un patch vizual.

Limite: probe sintetice, asset-uri locale injectate si retea blocata; fara proba pe telefon fizic sau instalare PWA. Nu s-au reverificat toate temele pentru aceasta schimbare. Nu s-a executat o investitie noua, fiind neschimbata mecanica. Pachet integral cu documentatia istorica. R25 este aprobat ca directie, dar implementarea Advanced nu face parte din acest patch. Nu se publica fara acord explicit.
