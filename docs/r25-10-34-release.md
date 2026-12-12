# R25.10.34 — Storage Resilience & Device Acceptance

**Candidat cumulativ pentru acceptare; nepublicat.** Bază: arhiva exactă R25.10.33, 4.518 fișiere, SHA-256 `e9884415877c20c7d83d2136a68ffeb98da72f2887c680222d7fd53489f7b062`, CRC integral PASS. Motor unic .25, carieră sportivă .33, codec și API de sesiune neschimbate octet cu octet. Nu introduce un format sportiv nou, nu rescrie istoricul și nu adaugă un al patrulea slot. RO/EN. Cele 8 teme rămân disponibile; noul flux UI a fost retestat în tema compactă.

## 1. Arhitectura stocării

`js/r25-career-storage.js` implementează baza IndexedDB `mfw-current-careers`, versiunea 1, object store `confirmed`. Înregistrări: marker schema=1 și exact cele trei chei canonice de carieră. Fiecare înregistrare conține `{raw, previous}`. `raw` este textul existent standard sau compact (LZ1/DEFLATE), iar `previous` este copia imediat anterioară, nu o arhivă nelimitată. Cele trei sloturi rămân independente; ștergerea unui slot elimină ambele copii ale acestuia. Exportul de siguranță este JSON portabil, fără conversie a progresului.

Adapterul sincron existent `MFR23Slots` și sesiunea `MFWLocalSession` rămân sursa comenzilor și validărilor. Se lucrează într-un map temporar; scrierea în IndexedDB compară valoarea confirmată a slotului în aceeași tranzacție readwrite, scrie noua valoare și verifică readback. Interfața primește rezultatul doar la `transaction.oncomplete`. La abort sau conflict nu este publicat noul progres; cache-ul păstrează valoarea confirmată. Se solicită `durability: strict`, cu compatibilitate pentru implementări care resping opțiunea prin TypeError. Acest lucru nu reprezintă o garanție împotriva ștergerii datelor de către browser sau sistem.

### Migrare în două faze

1. Sub mecanismul de scriitor unic existent, se citesc cele trei valori vechi. Se deschide DB și se scrie markerul `mf.r25.10.34.storage=migrating-v1` înainte de prima tranzacție.
2. Într-o singură tranzacție se importă exact valorile vechi și schema. Datele deteriorate nu sunt aruncate: sunt păstrate brut și validatorul existent le semnalizează drept deteriorate. Nu se inventează date.
3. După confirmare și verificare a valorilor sursă, markerul devine `indexeddb-v1`. Cheile locale vechi sunt înlocuite cu indicatorul `{"format":"mfw-indexeddb-pointer-v1"}` (inclusiv sloturile libere). Scrierea indicatorilor se poate relua după o întrerupere. Nu se schimbă o valoare veche neașteptată.
4. La pornirile următoare, baza confirmată este autoritară. Dacă markerul există dar baza este indisponibilă, incompletă ori lipsește, pornirea este blocată; nu se adoptă automat o copie veche și nu se recreează progresul. La eșecul migrării, copiile brute vechi încă existente pot fi exportate explicit, marcate ca posibil neactuale.

Browser fără API IndexedDB și fără niciun marker/indicator anterior: ruta localStorage existentă rămâne disponibilă. Browser cu API prezent, dar cu deschidere eșuată: fail closed, nu fallback silențios. Dacă localStorage nu are loc nici pentru marker, migrarea se oprește fără ștergerea datelor. Tranzacția DB este atomică; protocolul marker + indicatori este reluabil, nu o tranzacție atomică inter-storage. Dacă utilizatorul șterge integral datele site-ului, copiile locale nu pot fi recuperate fără export extern.

### Interfață și revenire

`r23-manager-ui.js`: toate mutațiile de slot trec prin confirmarea durabilă, inclusiv creare, import, conversie, comandă de carieră, migrare Advanced, restart și ștergere. Panoul este inert și `aria-busy` în timpul tranzacției; actualizarea PWA așteaptă scrierile confirmate și nu pornește cât timp aplicația lucrează. La revenirea în filă, se compară copia confirmată. Lock-ul existent este păstrat; CAS-ul DB este o protecție suplimentară. La conflict se cere redeschiderea/reîncărcarea, nu suprascrierea.

Administrare → Restaurare: două acțiuni prioritare, **Exportă copia anterioară** și **Restaurează copia anterioară**. Restaurarea necesită confirmare și validarea copiei; dacă actuala este validă, devine noua copie anterioară. Dacă este coruptă, copia bună este păstrată. Nicio revenire automată la o revizie mai veche. Administrare → Stocare indică backend-ul și dimensiunea copiilor active; nu confundă această sumă cu cota browserului și nu include copiile anterioare. Exportul anterior este opțional, iar ștergerea elimină ambele revizii. Copia anterioară nu înlocuiește backup-ul extern: este pe același origin.

**Rollback:** exportă fiecare slot în JSON portabil înainte de upgrade, apoi repetă exportul după migrare. .33 nu citește indicatorii IndexedDB, chiar dacă exporturile sportive sunt compatibile. Dacă Service Worker revine la UI .33, nu șterge sloturile afișate drept deteriorate: revino la .34 sau importă exporturile pe un profil/origin de test separat. Nu folosi rollback pe același origin fără plan de restaurare și backup; nu șterge datele site-ului. Datele din DB și datele vechi care diferă determină blocare explicită, nu alegere automată a unei ramuri.

## 2. Validare realizată

| Control | Rezultat | Mediu |
|---|---:|---|
| Regresie funcțională | 294/294 | Node |
| Verificări statice | 4/4 | inventar, sintaxă, cache |
| Teste dedicate .34 (incluse în regresie) | 8/8 | model asincron IDB cu abort și CAS |
| Migrări mature S10/S25/S50 | 3/3 | salvări reale .33, model IDB |
| Chromium DOM | 18/18 | RO 732×292 tactil, EN 1366×768; tema compactă; stocare simulată |
| Service Worker | 11/11 | CacheStorage și fetch în VM |
| Fișiere core verificate identic SHA-256 | 13/13 | baza exactă .33 |
| Origin HTTP real / IDB nativ / PWA reală | BLOCAT | `ERR_BLOCKED_BY_ADMINISTRATOR` la navigare, 0 probe native finalizate |

Cele opt teste noi acoperă: migrare mixtă standard/compact a carierelor 10/25/50, reload, indicatori vechi; abort migrare și reluare curățare; comanda reală bye, eșec de cotă/readback, retry; două sesiuni cu CAS; recuperare copie validă după deteriorarea curentei, delete și import; DB absentă sau inaccesibilă, browser fără IDB; sursă locală modificată și pierderea writer; creare, restart, meci live–final, refuz al copiei anterioare corupte. Modelul de test simulează ordinea cererilor și atomicitatea, nu este IndexedDB nativ. Browserul a executat codul real UI + driver cu modelul API; exporturile descărcate și fișierele importate au fost verificate exact. Nu reprezintă dovada persistenței după întreruperea alimentării telefonului.

Primul test dedicat a folosit `kickoff` la o etapă de repaus din fixture S10 și a primit refuz corect `command`; scenariul a fost corectat la `bye`, iar un test distinct verifică kickoff live și final. Prima regresie (înainte de adăugarea testelor noi) 286/286. Prima verificare Chromium 18/18, apoi acțiunile de recuperare au fost mutate deasupra ghidului pentru vizibilitate pe mobil. Retestare finală 18/18, regresie 294/294. Logurile inițiale sunt păstrate. Worker 11/11, 74 resurse verificate (5.100.081 bytes), actualizarea reutilizează numai resursele reverificate; VM nu reprezintă instalare fizică.

### Dimensiuni și limitări

Cele trei fixture-uri AND S10/S25/S50 sunt cele obținute prin cariera naturală din .33. Dimensiuni DEFLATE 534.132 / 1.266.856 / 2.480.980 bytes, total 4.281.968 bytes (date de referință .33). Testele .34 le migrează inclusiv în combinație standard/compact, verifică exporturile portabile și reîncărcarea exactă. În DB, copia anterioară ocupă spațiu suplimentar, potențial apropiat de dimensiunea copiei active. Nu se garantează o cotă sau trei cariere de 50 de sezoane pe orice telefon. Limita portabilă a codec-ului rămâne 16 MiB. Nu s-au rulat noi sezoane complete. Validarea istorică optimizată din .33 și cache-ul de sumar existent rămân intacte; prima deschidere poate valida toate cele trei salvări și nu există încă încărcare leneșă a arhivei. Nu s-au măsurat RAM/FPS/baterie sau viteza pe Android. Nu există sincronizare cloud nouă.

## 3. Reproducere și porți de acceptare

```sh
npm test
npm run test:career-storage
npm run test:career-storage-browser
node scripts/check-r25-10-6-worker.mjs /path/to/exact-33 .
python3 scripts/check-r25-10-34-native.py . /tmp/mfw134-native.json
```

Dovezi: `docs/r25-10-34-qa/`, scripturi și fixture-urile `.33`. `docs/r25-10-34-device-checklist.md`: testare pe HTTPS de staging aprobat, Android fizic și backup extern, migrare, reload, concurență, offline, update, reîncărcare istoric și cotă. **GO/NO-GO: HOLD** până la trecerea porților native și aprobarea proprietarului. Candidatul .34 include migrarea automată sub writer lock; nu îl publica pe originul utilizatorilor înainte de verificarea nativă, deoarece .33 nu mai poate citi direct sloturile migrate. Codex: repository complet, raport MD și HANDOVER.docx. Staging rămâne intern. Fără publicare sau merge.

**NEXT .35 — Native Storage Acceptance & Release Gate:** acceptare IndexedDB/PWA reală pe origin HTTPS aprobat și telefon, plus măsurători la cariere mature; doar remedieri bazate pe probe. Intercalarea internațională etapă cu etapă și recuperarea sportivă zilnică rămân etape separate.
