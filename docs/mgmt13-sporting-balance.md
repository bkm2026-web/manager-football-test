# MGMT-13 – Echilibrul lotului în modul Automat

## Decizia de transfer

Asistentul compară ultimul titular natural din fiecare compartiment cu jucătorul de pe același loc din loturile celorlalte cluburi din divizie. Folosește formația aleasă de manager. De exemplu, la 4-3-3 compară al treilea mijlocaș, iar la 4-5-1 pe al cincilea. Cluburile fără suficienți jucători pe postul analizat nu intră în mediana respectivă.

Dacă diferența depășește 10 OVR, fiecare punct recuperat până la acest prag adaugă 1,5 puncte la prioritatea ofertei. De exemplu, pentru un portar de 63 și o mediană de 82, un candidat de 70 recuperează 7 puncte, iar unul de 80 primește credit pentru cel mult 9. Aceste valori sunt parametri de proiectare. Ele nu modifică atributele jucătorilor.

Regula se aplică doar când managerul delegă inclusiv listarea rezervelor. Rămân valabile limita de o achiziție pe fereastră, rezerva de trei perioade de cheltuieli și protecția juniorilor. Comparația financiară cu un junior folosește valoarea ofertei înainte de ajustarea pentru deficit. Modurile Manual și Asistat își păstrează regulile.

## Comparația cu MGMT-12

Am simulat câte zece sezoane în România pentru fiecare dintre cele șase cariere, cu toate deciziile delegate. Pentru fiecare pereche am pornit cu același lot și același buget. La finalul fiecărui sezon am verificat salvarea prin compresie, restaurare și compararea datelor.

| Indicator | MGMT-12 | MGMT-13 |
|---|---:|---:|
| Sezoane în Liga 1 din 60 | 20 | 21 |
| Retrogradări din Liga 1 | 3 | 2 |
| Puncte pe meci în Liga 1 în cele 20 de sezoane comune | 1,64 | 1,74 |
| Puncte în cele 1.830 de meciuri din sezoanele în aceeași divizie | 3.218 | 3.289 |
| Media celui mai mare deficit pe post, în OVR | 8,81 | 7,91 |
| Juniori promovați | 24 | 23 |
| Minute de campionat în sezonul promovării | 32.270 | 31.540 |
| Juniori cu cel puțin 900 de minute | 18 | 18 |
| Restanțe maxime înregistrate | 0 | 0 |

Deficitul folosește lotul de la finalul sezonului și mediana adversarilor de la începutul aceluiași sezon. Măsurarea acoperă sezoanele 2–10, deoarece prima salvare completă se face la trecerea în sezonul 2. Pentru 59 dintre cele 60 de perechi de sezoane, echipa a jucat în aceeași divizie în ambele versiuni.

| Carieră | Loc în Liga 1 în sezonul 10 cu MGMT-12 | Loc cu MGMT-13 |
|---|---:|---:|
| 42 | 7 | 2 |
| 77 | 1 | 2 |
| 123 | 8 | 1 |
| 17 | 3 | 2 |
| 89 | 5 | 5 |
| 2026 | 1 | 4 |

Trei clasări s-au îmbunătățit, două au scăzut și una a rămas identică. Toate cele șase echipe au încheiat sezonul 10 în primele cinci locuri cu MGMT-13. Merită verificat pe un eșantion mai larg dacă progresul pe termen lung este prea rapid. Rezultatele din România nu stabilesc echilibrul celorlalte campionate.

## Reproducere

În copia MGMT-12 de la commitul d9c649d se rulează prima buclă. În copia MGMT-13 se rulează a doua buclă și comparația.

```sh
for seed in 42 77 123 17 89 2026
do
  node scripts/audit-mgmt09.mjs "/tmp/mgmt12-$seed" "$seed" listing
done

for seed in 42 77 123 17 89 2026
do
  node scripts/audit-mgmt09.mjs "/tmp/mgmt13-$seed" "$seed" listing
done

node scripts/audit-mgmt13.mjs /tmp/mgmt12- /tmp/mgmt13- 42 77 123 17 89 2026
```
