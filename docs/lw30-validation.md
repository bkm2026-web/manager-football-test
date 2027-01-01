# MF-LW30 — Anduranta si eficienta staffului

## Metodologie

Combinatia M6B + E1 + E2 + LW27B + LW28 + LW29J, fara modificari ale motorului. SHA256 engine.js: `6fa313d25bc16263a833421be47aa42db7cbc50a969194b997e6dcf3591cbf94`.

Patru cariere naturale, FC Orizont, Liga IV Romania, proprietar business, delegare integral automata, buget initial 126.000 EUR, XI 40, academie 1, datorii 0. Doua seeduri (8917, 2917), fiecare pe Accesibil si Expert. Se reiau primele sase sezoane identice din LW29; se contabilizeaza o singura data. Limita: 100 sezoane consecutive sau demitere naturala. Nu se suprascriu rezultatele, promovarile, obiectivele ori demiterile.

Probe staff: 22.680 de situatii tactice (formatii si decizii ale antrenorului utilizatorului); 4.320 de probe sportive cu loturi standardizate (playHalf interval 1–90, nu ciclul integral live). Seeduri comune, nivelul decizional AI izolat de bonusurile de putere. Testele nu reproduc integral o cariera.

30 sezoane decizionale (10/nivel 1, 3, 5) din acelasi checkpoint S72: override staffFor241 in runner, verificat la fiecare sezon; contractele/salariile/efectele tehnice existente nu sunt fortate. Separat, 15 sezoane cu pachete reale (5/nivel): aceleasi 20 roluri, nivel initial uniform, varsta 45, experienta 15, contracte pana la S77, angajari suspendate, efecte si salarii normale, limite de divizie pastrate. Aceste pachete sunt stari experimentale, nu cariere naturale; ambele seturi folosesc o singura origine matura.

## Staff — probe

| Indicator | Nivel 1 | Nivel 3 | Nivel 5 |
|---|---:|---:|---:|
| Probe sportive | 1.440 | 1.440 | 1.440 |
| Puncte/meci | 1,451 | 1,464 | 1,464 |
| xG ofensiv/meci | 1,487 | 1,512 | 1,512 |
| Schimbari tactice/meci | 0,89 | 1,45 | 1,45 |
| Inlocuiri/meci | 2,55 | 2,73 | 2,73 |
| Putere ofensiva (stare S72) | 87,839 | 88,339 | 88,589 |
| Putere defensiva (stare S72) | 80,154 | 81,154 | 81,654 |
| Salarii anuale 20 roluri (EUR) | 721.500 | 2.715.700 | 5.011.500 |

Deciziile de alegere a tacticii si formatiei difera in 1.950/22.680 cazuri intre 1 si 3 (8,60%), in 0/22.680 cazuri intre 3 si 5. Nivelul 5 are praguri mai permisive la inlocuirea titularului, iar bonusul tehnic 3→5 este +0,25 ofensiv si +0,50 defensiv; costul anual al secundului si antrenorului de portari creste cu 244.400 EUR. Diferentele tactice 3→5 nu sunt demonstrate; probele sportive confirma egalitatea pe aceasta selectie de cazuri.

## Cariere naturale

| Ramura | Sezoane | Prima L3 | Prima L2 | Prima L1 | Titluri L1 | Pozitie finala | XI | Numerar EUR mil. | FFP final | Status |
|---|---:|---:|---:|---:|---:|---|---:|---:|---:|---|
| accesibil | 17 | 7 | 9 | - | 0 | L2/22 | 69,91 | 8,30 | 0 | STOPPED_DISMISSAL |
| expert | 100 | 7 | 11 | 52 | 7 | L1/4 | 84,91 | 103,49 | 0 | PASS_LIMIT |
| accesibil-2917 | 100 | 2 | 5 | 21 | 11 | L1/7 | 80,36 | 125,67 | 0 | PASS_LIMIT |
| expert-2917 | 70 | 2 | 4 | 43 | 0 | L1/7 | 83,36 | 85,50 | 0 | STOPPED_DISMISSAL |

| Ramura | Sezoane L1 | Promovari | Retrogradari | Titluri in sezoanele | Salarii/venituri | Investitii mil. EUR | Sezoane FFP>0 | FFP maxim | Prima angajare L5 | Staff L5 final |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| accesibil | 0 | 2 | 1 | - | 50,17% | 4,89 | 0 | 0 | - | 0 |
| expert | 44 | 15 | 12 | 69, 74, 76, 81, 84, 90, 96 | 59,21% | 133,24 | 4 | 2 | 57 | 13 |
| accesibil-2917 | 73 | 7 | 4 | 42, 67, 69, 72, 78, 79, 81, 82, 95, 96, 97 | 56,06% | 166,03 | 2 | 1 | 43 | 18 |
| expert-2917 | 21 | 14 | 11 | - | 51,06% | 81,78 | 6 | 3 | 61 | 19 |

Demitere Accesibil 8917: S17, L2 loc22, obiectiv top8, 3 esecuri semnificative, buget 8,30 mil. EUR. Demitere Expert 2917: S70, L1 loc7, obiectiv top3, 3 esecuri semnificative, buget 85,50 mil. EUR. Nu sunt erori structurale; relevanta pragurilor si a obiectivelor trebuie verificata separat. E2 LW26, acelasi seed 8917: Accesibil loc2 L2 S17, Expert prima Liga I S45, demitere S62. LW29J are alta traiectorie; diferentele de rezultate nu identifica singure cauza. Seed 2917 Accesibil atinge Liga I in S21 vs S43 Expert. Efectul dificultatii nu poate fi generalizat din doua perechi.

## Staff — nivel decizional fixat, 10 sezoane/nivel

| Nivel | Sezoane | Titluri | Retrogradari | Loc mediu L1 | Puncte/meci | Victorii | Salarii/venituri | Salarii staff mil. EUR | Numerar final mil. EUR | Investitii mil. EUR | XI final | FFP final |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 10 | 2 | 1 | 6,33 | 1,607 | 45,70% | 62,61% | 36,65 | 106,32 | 43,08 | 84,45 | 0 |
| 3 | 10 | 0 | 0 | 6,20 | 1,604 | 46,00% | 59,30% | 46,88 | 84,79 | 43,95 | 82,36 | 0 |
| 5 | 10 | 2 | 0 | 4,10 | 1,649 | 48,03% | 54,49% | 46,28 | 147,31 | 56,82 | 82,09 | 1 |

## Staff — pachete reale, 5 sezoane/nivel

| Nivel | Sezoane | Titluri | Retrogradari | Loc mediu L1 | Puncte/meci | Victorii | Salarii/venituri | Salarii staff mil. EUR | Numerar final mil. EUR | Investitii mil. EUR | XI final | FFP final |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 5 | 1 | 1 | 6,25 | 1,516 | 43,19% | 49,32% | 2,98 | 100,68 | 35,58 | 83,18 | 0 |
| 3 | 5 | 2 | 0 | 6,00 | 1,523 | 43,52% | 51,42% | 13,57 | 116,90 | 35,58 | 84,73 | 0 |
| 5 | 5 | 1 | 0 | 7,00 | 1,590 | 45,85% | 41,00% | 24,97 | 171,14 | 40,56 | 84,45 | 0 |

## Audit si limite

- 287 sezoane naturale (24 reutilizate de la LW29) + 45 sezoane controlate staff = 332 sezoane analizate, 308 nou simulate.
- 12.454.834 meciuri AI, 12.430 meciuri gestionate. 2 demiteri, 1993 avertismente inregistrate.
- Audit PASS pentru 10 ramuri, 2361 cluburi AI la fiecare checkpoint final, fara identitati duplicate, formatii invalide, incalcari de autoritate, erori raportate sau restante productive. Reconciliere salarii, transferuri, credite si minute.
- La S48 Expert 2917, plafonul de memorie al mediului a intrerupt scrierea checkpointului. Reluare din S47, reproducere exacta a statisticilor si audit trecut.
- Test headless, nu browser/PWA/telefon; persistenta reala in browser nu este validata. Probele nu acopera integral jocul live. Suitele istorice blocate anterior nu au fost rerulate.
- D: efecte tehnice si unele decizii diferentiate, dar 3→5 nu modifica alegerea tacticii/formatiei in probe. Rezultatele pe termen lung sunt mixte; o singura origine matura nu demonstreaza ierarhia universala si rentabilitatea.
- FFP: nivelul final zero nu exclude sanctiunile intermediare. Diferentierea dificultatilor, viteza ascensiunii, obiectivele conducerii si eficienta staffului raman aspecte de calibrat punctual.

## Decizie

Pastram E2 nemodificat si LW29J candidat. Anduranta confirmata in traseele complete; nu certifica singura produsul. D nu este complet validat, nu introducem bonus artificial sau garantii de victorii. Pentru urmatorul experiment D3: calitatea si momentul alegerii tacticii, adaptarea la adversar, cost/beneficiu per rol; probe pereche pe mai multe origini cu aceleasi loturi si seeduri, apoi cariere naturale. Fara publicare.

Vezi README.md pentru reproducere, results.csv pentru fiecare sezon, audit.json si fisierele direct.json/checkpoint pentru dovezi.
