# DEV-05 · MFW RPG Comunitate

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-dev05) · [Roadmap MFW RPG](mfw-rpg-roadmap.md)

În cariera clubului fondat cu economie globală și proiecte active, deschide **Acasă → Campus și stadion → Comunitate**. Butonul se află lângă **Impact în lot** pe hartă, în clădiri și în lista proiectelor. Pe telefon ține ecranul orizontal.

## Ce poți alege

Înainte să confirmi, vezi ocuparea estimată la un meci obișnuit de ligă acasă, încasările din bilete și servicii, diferența față de programul actual și punctele de fidelitate. **Cum funcționează?** deschide explicațiile și rezultatul ultimului meci acasă jucat cu programul activ.

| Alegere | Acces la stadion | Fidelitate pe meci acasă |
| --- | --- | --- |
| Abonamente flexibile | 0%, 10% sau 20% dintre spectatorii obișnuiți plătesc la intrare cu o reducere de 20%. | 0, +1 sau +2 |
| Transport | Localitățile vecine asigură autocarul. Vin până la 10% în plus, maximum 50 de persoane, la jumătate de tarif. | +1 dacă intră grupul |
| Școli | Un elev la 12 spectatori obișnuiți, maximum 30 de elevi, intră gratuit. | +3 dacă intră grupul |

Poți combina abonamentele cu unul dintre cele două parteneriate. Selectează **0%** și **Fără** pentru a opri ambele programe. Opțiunile confirmate se păstrează între sezoane și se aplică inclusiv în cupe. Punctele se acordă după meci. Fără puncte câștigate, fidelitatea scade cu două, până la zero. La 100 de puncte, cererea crește cu până la 5%. Valorile sunt propuneri de calibrare pentru Test.

## De unde vin cifrele

- Graficul distribuie baza de suporteri existentă. Ponderea națională crește cu cinci puncte procentuale pentru fiecare treaptă peste D5, plus un sfert din reputație, până la 45%. Ponderea internațională este numărul de meciuri internaționale plus o zecime din reputație, până la 25%. Fracțiile se rotunjesc în jos, iar restul suporterilor sunt locali. Aceste grupuri sunt estimări ale jocului.
- Locurile rezervate [partenerilor stadionului](dev-04.md) se alocă primele. Urmează publicul obișnuit, inclusiv abonații, apoi spectatorii reveniți datorită fidelității și în final grupul din programul local. Când stadionul este plin, grupul nu poate intra.
- Reducerile se aplică la prețul mediu al locurilor plătite. Elevii intră în asistență, servicii și bonusul sponsorului pe asistență, fără să intre în calculul biletelor. Prognoza folosește cererea și fidelitatea curente. Cupele, derby-urile și rezultatele sportive pot schimba asistența reală.
- [Motorul clubului](../js/r24-club.js) folosește același calcul pentru [ecran](../js/mfw-community.js), stadion, meci și [prognoză](../js/r24-finance.js). Biletele se înregistrează o singură dată. Parteneriatul cu școlile oferă acces la meciuri. Selecția de juniori rămâne în academie.

## Salvări

Exportă o copie JSON înainte de prima activare. Vizualizarea și anularea păstrează salvarea inițială. Confirmarea adaugă evenimentul `community` v1 în jurnalul clubului. Versiunile anterioare nu îl pot citi nici după oprirea programului. Motorul recalculează fidelitatea din jurnal, fără să accepte sume sau puncte trimise de interfață.

## Verificări

`node --test --test-isolation=none tests/free-dev05.test.mjs` a trecut [cele patru scenarii](../tests/free-dev05.test.mjs). Am verificat în Chromium pe 640 × 360, 844 × 390 și 1440 × 900 deschiderea din campus, anularea, aplicarea, revenirea prin hartă și stadion, reîncărcarea din IndexedDB și oprirea programului.

Într-o simulare din România cu aceeași carieră inițială (seed 7), 5% locuri pentru parteneri și serviciile comandate la început, fiecare variantă a jucat acasă 19 meciuri de ligă și două de cupă. Sumele sunt în moneda de bază a jocului. E un singur sezon de verificare.

| Program | Bilete | Servicii | Fidelitate la final |
| --- | ---: | ---: | ---: |
| Fără program | 12.217 | 1.438 | 0 |
| Abonamente 10% și transport | 12.665 | 1.592 | 42 |
| Abonamente 10% și școli | 12.223 | 1.584 | 84 |

Am verificat și actualizarea DEV-04 → DEV-05 în Chromium la 732 × 292, în engleză. După activarea noii versiuni, aplicația a pornit offline, iar salvarea din IndexedDB a rămas identică la actualizare și la previzualizare. Am confirmat programul offline, am redeschis cariera și am oprit programul.

`npm test` a trecut verificările statice 4/4, concordanța componentelor motorului, 177 de teste Basic și 64 de teste Free. Verificarea interfeței cu `scripts/check-mfw-cx-final.py` a atins ținta de vizibilitate în 24 din 24 de măsurători. Raportul de balans BAL-02 se rulează separat de aceste verificări.
