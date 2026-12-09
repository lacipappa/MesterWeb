MesterWeb – Online Árajánlatkészítő (minta)
===========================================

Mappa javasolt helye a MesterWeb GitHub repóban:
  online-arajanlatkeszito/

Tesztelési cím (a feltöltés után, ha a GitHub Pages gyökere lnkr.es):
  https://lnkr.es/online-arajanlatkeszito/

Fájlok:
  index.html
  style.css
  app.js
  assets/mesterweb-logo.webp

Funkciók:
- Spanyol / angol / magyar felület (spanyol az alapértelmezett).
- Vállalkozói adatok és ügyféladatok.
- Ajánlatszám, dátum, érvényességi idő, pénznem.
- Szabadon hozzáadható és törölhető szolgáltatás-/terméksorok.
- Mennyiség, egység, egységár, soronkénti adókulcs.
- Kedvezmény százalékban, automatikus részösszeg, adó és végösszeg.
- Élő előnézet és nyomtatási nézet.
- PDF mentése a böngésző nyomtatási ablakán keresztül: „Mentés PDF-ként”.
- Kicsi MesterWeb logó és lnkr.es webcím a dokumentum alján.

ADATVÉDELEM – FONTOS
--------------------
Ez a minta nem használ adatbázist, szerveroldali API-t, sütit, localStorage-t,
sessionStorage-t vagy IndexedDB-t. Nem tölt be külső JavaScript- vagy PDF-könyvtárat.
A kitöltött adatok az aktuális lap memóriájában, a böngészőben maradnak; az oldal
nem küldi el őket MesterWebnek. Az oldal újratöltése vagy bezárása törli az űrlap
aktuális tartalmát. A PDF-et a böngésző saját nyomtatási párbeszédablaka állítja elő.

A webtárhely szolgáltatója a weboldal megnyitásáról technikai hozzáférési naplókat
vezethet (például kérés, időpont, IP-cím). Az űrlapmezők tartalma nem része a
webkérésnek, mert a program nem küldi fel azokat. A teljes adatvédelmi tájékoztatót
és a tárhely naplózási beállításait az élesítés előtt ellenőrizni kell.

HASZNÁLATI MEGJEGYZÉSEK
----------------------
- A példában szereplő vállalkozás, ügyfél, telefonszám és e-mail cím fiktív.
- Az adókulcsokat és adózási szabályokat a felhasználó állítja be. A minta nem
  adózási vagy könyvelési tanácsadó, és nem ellenőrzi a vállalkozás jogállását.
- Ez árajánlatkészítő, nem számlázóprogram. A dokumentum elküldése előtt minden
  adatot, adókulcsot, kedvezményt és feltételt ellenőrizni kell.
- A PDF alján a MesterWeb logó és lnkr.es márkajelzés látható; az ingyenes minta
  használatának része a márkajelzés megőrzése.

Nincs szükség build-folyamatra vagy telepítésre. A mappa statikus weboldalként
feltölthető a GitHub Pages tárhelyre.
