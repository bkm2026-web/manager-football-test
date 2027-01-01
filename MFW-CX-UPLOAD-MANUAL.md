# MFW — Manager Football World | Încărcare manuală în repo

Pachet cumulativ CX PASS 1–4. Advanced: OPEN | Release: HOLD.

## Încărcare

1. Descarcă și extrage arhiva local, într-un director separat. Păstrează o copie a repo-ului și exportul JSON verificat al carierei. Lucrează pe o ramură TEST izolată.
2. Verifică dacă există deja fișiere cu aceleași căi. Fișiere identice pot fi păstrate; orice diferență se analizează înainte de copiere. Nu suprascrie orbește și nu șterge date.
3. Încarcă **conținutul** arhivei la rădăcina repository-ului (nu un director exterior suplimentar). Păstrează căile `css/`, `docs/`, `scripts/`, `tests/`. Fișierele din `docs/mfw-cx/istoric/` sunt referințe, nu patch-uri de activat. HANDOVER-ul cumulativ este inclus în `docs/mfw-cx/HANDOVER-CUMULATIV.docx`.
4. Commit pe ramura TEST; nu publica pe originul utilizatorilor. Încărcarea manuală în repo adaugă fișierele, dar NU activează CSS-ul în joc.

## Activare și acceptare

Urmează `README-MFW-CX.md` și `docs/mfw-cx/INTEGRARE.md` pentru maparea renderer-elor, tokenurilor de temă, activarea explicită a stylesheet-ului cumulativ și eliminarea suprapunerilor cu pass-urile vechi. Verifică mai întâi paginile Club identity și Facilities, apoi toate rutele și stările reale, conform registrului CX. Nu modifica motorul, salvările sau schema de stocare. Regenerează inventarul și Service Worker prin procedura repo-ului; rulează regresia și acceptarea nativă, apoi generează SITE-TEST.zip. Fără publicare sau merge pe producție înainte de acordul proprietarului.

Acesta este pachetul complet al patch-ului disponibil, nu copia integrală a jocului: sursele originale și fișierele runtime ale site-ului nu au fost furnizate. Nu poate înlocui repository-ul sau site-ul existent și nu este un build funcțional autonom. Testele incluse sunt sintetice; integrarea în joc și testarea fizică rămân neexecutate.
