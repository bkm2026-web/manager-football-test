# TEST — Hotfix dialoguri compacte, etapa Advanced 1

Data: 12.12.2026. Baza Test 85625b7152d1398c1218a03047a90f2f81644cf0, release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2-aeii1. Dezvoltare direct în Test, fără ramuri noi. Production HOLD.

## Bug raportat de proprietar
Două capturi Android: Match Centre înainte de meci, Tactical assistant și Simulation deschid un dialog cu antet și corp aproape invizibil. Cauză reprodusă: regula globală CX de conținut dialog `flex: 1 1 0 !important` se aplică și ferestrelor cu `height:max-content`. Baza zero reduce înălțimea utilă la padding. Aceeași cauză confirmată în Match help și Choose competition.

## Remediere minimă
În css/mfw-cx-live.css se adaugă o excepție exclusiv pentru `.mfw126-quick-dialog,.mfw129-dialog` deschise: `flex:0 1 auto !important; min-block-size:0`. Corpul își păstrează înălțimea naturală și se micșorează/derulează dacă ecranul este prea scund. Nu se modifică celelalte dialoguri, motorul, comenzile, salvările sau economia.

## Dovezi
Reproducere locală Chromium pe staging FA1 (aceleași reguli structurale, css/r23-manager.css blob aff7ca2a8c9233ce78929730865d3047a8f8b894 identic cu Test); real UI injectată, carieră sintetică, EN compact 732x292. Corp înainte/după: assistant 4/179.3 px; simulate 4/150 px; help 4/61.1 px; competition 8/169.5 px. Toate opțiunile măsurate vizibile după patch. Apăsări reale: manual/semi/auto, help/back, U20/apply, simulare completă la report, alte sloturi identice. Acesta nu este verdict pe Android fizic sau pe checkout-ul complet nou.
Proba punctuală nouă `scripts/check-mfw-short-dialogs.py` reproduce acțiunile în EN compact 732x292 și RO classic 800x360, verifică dimensiunea corpului și integritatea sloturilor.
Etapa 1: CI 49022283794 core/static/PWA PASS; UI a confirmat cariera nouă și contractul real; ultima recomandare a fost aplicată, însă testul a încercat navigare în spatele briefing-ului modal. Testul revine prin butonul Back real, fără force click sau mascarea erorilor. Nu s-a schimbat comportamentul produsului pentru această situație.

## Release și status
Release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2-aeii1-dialogfix1
Signature 30ade39813b11f3f24ec4cfc1a8dfb3a500d9200211949434cc14994457a7f5b
78 asset-uri, 4 hash-uri schimbate (CSS + index/start/manifest), sw.js bloc generat. CI static și generator oficial/diff obligatorii, plus probele scurte. Rezultatele pe exact commit și deploy Test rămân de confirmat; nu se declară etapa închisă până atunci.
NEXT: citește rezultatele, actualizează HANDOVER-P1 cu rezultatul real, verifică manual pe Android capturile raportate fără ștergere de date; continuă Staff/Campus/Stadion direct în Test. Nu extinde matricele QA pentru această corecție. 

## Verdict confirmat
CI 49023160730 SUCCESS ambele joburi: static/Node 9/9/generator/staging PASS; 12/12 dialog actions, 6/6 growth UI. Pages 49023159592 SUCCESS. Exact SHA c32b1fd3276a2fdb5edbad196de6d25c32693789. Physical Android remains open. Next [scouting fix](HANDOVER-P1-SCOUTFIX1.md).
