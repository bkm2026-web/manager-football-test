# Roadmap pentru Google Play

Opțiunea propusă este o **Trusted Web Activity (TWA)** generată cu Bubblewrap. Aplicația Android ar deschide Manager Fotbal de pe GitHub Pages. Jocul web își păstrează propriul ciclu de lansare, iar schimbările din pachetul Android se distribuie prin Play. [Ghidul Bubblewrap și TWA](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start)

Planul preia cele șase etape și cele 16 sarcini din arhiva furnizată. Punctul de plecare al proiectului este **2.9.3 beta**, commit `7abf643`. Măsurătorile din arhivă sunt pentru **2.9.2 beta**. Coloana MF păstrează referințele din roadmapul sursă, inclusiv numerele încă absente din [roadmapul repository-ului](roadmap.md). [Evaluarea 2.9.2 beta](evaluare-2.9.2-beta.md)

## Ordinea de lucru

| Etapă | Sarcini | Condiție de pornire |
| --- | --- | --- |
| 1. Pregătirea jocului | PLAY-01–PLAY-05 | Disponibilă acum. Încep cu inventarul de date și verificarea erorii `onPlay`. |
| 2. Cont și domeniu | PLAY-06–PLAY-07 | În paralel cu etapa 1. Alegerea originii depinde de accesul la domeniu și de impactul asupra OAuth și salvărilor. |
| 3. Pachet Android | PLAY-08–PLAY-10 | Prototipul poate porni după alegerea originii. Testul TWA din Play cere contul, pachetul semnat și Digital Asset Links. |
| 4. Pagina din magazin | PLAY-11–PLAY-12 | Materialele pot fi pregătite în paralel. Declarațiile finale depind de inventarul datelor și politica publică. |
| 5. Teste cu jucători | PLAY-13–PLAY-14 | Recrutarea poate începe oricând. Pista de test cere pachetul Android. |
| 6. Lansare | PLAY-15–PLAY-16 | Pachetul, declarațiile și verificările pe telefon sunt gata. Accesul la producție urmează cerințele contului. |

Deciziile de la care depind etapele Android sunt tipul și data contului Play Console, originea jocului, identificatorul pachetului și responsabilul pentru cheia de încărcare. Durata review-ului rămâne variabilă.

## 1. Pregătirea jocului

| ID | Prioritate | MF | Sarcină și dovada acceptării |
| --- | --- | --- | --- |
| PLAY-01 | P0 | MF-050 | Publică politica de confidențialitate în română. Include contactul, data, analiticele Cloudflare, salvările din Drive și stocarea locală, raportarea prin GitHub și mecanismele de ștergere. Verifică linkul din joc și din Play. |
| PLAY-02 | P0 | MF-051 | Inventarul fluxurilor web este documentat pe commit-ul verificat. Formularul Play se completează în PLAY-11. [Inventarul datelor](data-safety.md) |
| PLAY-03 | P0 | MF-050 | Verifică starea consimțământului OAuth și cerințele pentru public pe configurația reală. Confirmă că un cont care lipsește din lista de test se poate conecta, salva și restaura din Drive. |
| PLAY-04 | P1 | MF-011 | Corectat în 2.9.4 beta. Comanda de joc verifică dacă o carieră este deschisă înainte de a porni meciul. [Jurnalul de modificări](../CHANGELOG.md) |
| PLAY-05 | P1 | MF-013 | Documentează relația dintre versiunea afișată, build-ul PWA și versiunea motorului. Definește o schemă explicită de numerotare web și verifică regulile de actualizare. Crește `versionCode` la fiecare pachet Android încărcat. |

## 2. Cont și domeniu

| ID | Prioritate | MF | Sarcină și dovada acceptării |
| --- | --- | --- | --- |
| PLAY-06 | P0 | MF-060 | Confirmă contul de dezvoltator, tipul, data creării și starea verificării. Proprietarul păstrează dovezile contului în afara repository-ului. |
| PLAY-07 | P0 | MF-060 | Alege între păstrarea originii GitHub Pages și un domeniu propriu. Verifică răspunsul HTTPS de la `/.well-known/assetlinks.json` pe originea jocului. |

La originea actuală, adresa este `https://bkm2026-web.github.io/.well-known/assetlinks.json`. Poate fi servită din site-ul GitHub Pages de la rădăcina contului. Dacă se alege un domeniu nou, verifică împreună OAuth, manifestul, politica de confidențialitate și mutarea carierelor care rămân în stocarea vechii origini. [Digital Asset Links pentru TWA](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start)

## 3. Pachet Android

| ID | Prioritate | MF | Sarcină și dovada acceptării |
| --- | --- | --- | --- |
| PLAY-08 | P0 | MF-060 | Generează proiectul Bubblewrap din manifestul public. Confirmă identificatorul final al pachetului și `targetSdkVersion` înainte de upload. |
| PLAY-09 | P0 | MF-060 | Construiește și semnează fișierul AAB cu cheia de încărcare. Documentează suma de verificare și salvarea de rezervă a cheii. Păstrează cheia și parolele în afara Git. |
| PLAY-10 | P0 | MF-058 | Configurează Play App Signing și declară amprenta certificatului cu care Play semnează aplicația distribuită. Adaugă amprenta semnăturii locale dacă se validează și o instalare locală. Pe un telefon, testează deschiderea fără bara browserului, pornirea offline, Drive și păstrarea salvărilor la o actualizare web. |

La 4 decembrie 2026, Google cere API 36 sau mai nou pentru aplicațiile Android noi destinate telefoanelor. Verifică din nou pragul înainte de trimitere. [Cerințele oficiale pentru nivelul API](https://support.google.com/googleplay/android-developer/answer/11926878)

## 4. Pagina din magazin și declarațiile

| ID | Prioritate | MF | Sarcină și dovada acceptării |
| --- | --- | --- | --- |
| PLAY-11 | P0 | MF-050 | Completează App content din inventarul real. Include confidențialitatea, Data safety, clasificarea, publicul țintă, reclamele și accesul în aplicație. Confirmă că jocul de bază este accesibil fără conectare și descrie Drive ca opțional. |
| PLAY-12 | P1 | MF-056 | Pregătește descrierea în română, iconița, imaginea de prezentare și capturi de pe telefon. Menționează natura fictivă a cluburilor și competițiilor. Descrie funcțiile disponibile în pachetul care intră în review. |

## 5. Teste cu jucători

| ID | Prioritate | MF | Sarcină și dovada acceptării |
| --- | --- | --- | --- |
| PLAY-13 | P0 | MF-018 | Recrutează testeri reali și păstrează adresele în afara Git. Pachetul propune 18–20 de persoane ca rezervă pentru retrageri. |
| PLAY-14 | P0 | MF-021 | Rulează testele pe telefoane cu versiuni Android diferite. Notează perioada, dispozitivele, defectele și feedbackul de la primul meci. Dacă se aplică regula pentru conturile personale noi, urmărește înscrierea continuă a testerilor în pista închisă. |

Pentru conturile personale create după 13 noiembrie 2023, Google cere cel puțin 12 testeri înscriși continuu timp de cel puțin 14 zile în testul închis înainte de a cere acces la producție. [Cerințele oficiale pentru conturi personale](https://support.google.com/googleplay/android-developer/answer/14151465)

## 6. Lansare

| ID | Prioritate | MF | Sarcină și dovada acceptării |
| --- | --- | --- | --- |
| PLAY-15 | P0 | MF-060 | Cere acces la producție dacă Play Console îl solicită. Include rezultatele testelor și răspunsurile proprietarului. Așteaptă aprobarea înainte de a porni lansarea. |
| PLAY-16 | P0 | MF-059 | Publică după aprobarea proprietarului. Verifică instalarea din magazin, validarea TWA, Drive, pornirea offline și păstrarea sloturilor. Înregistrează data, build-ul, commit-ul și linkul și documentează revenirea pentru site și pachetul Android. |

Notează dovada fiecărui rezultat pe commit-ul și versiunea testată, cu **PASS**, **FAIL**, **BLOCKED** sau **NOT RUN**. Urmărirea în GitHub Issues poate folosi ID-urile PLAY pentru a evita dublarea sarcinilor.
