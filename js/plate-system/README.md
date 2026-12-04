# System wyglądu tablic

## Jeden wspólny panel kraju

Lewy niebieski panel jest renderowany wyłącznie przez `renderer.js`, według wspólnych wartości w `registry.js`. Każdy kraj korzysta z tej samej geometrii, szerokości, koloru, odstępu i typografii kodu.

- Kraje UE: wspólny symbol gwiazd UE.
- Kraje spoza UE: flaga narodowa.
- Kod kraju: zawsze pod symbolem, w tym samym miejscu, rozmiarze i wysokości.
- Panel zawsze znajduje się po lewej stronie.
- Na telefonach zmienia się wyłącznie wspólna szerokość panelu; nie ma wyjątków per kraj.

Pliki `countries/<kod>/plate.js` opisują wyłącznie wygląd numeru rejestracyjnego i ewentualny prawy panel właściwy dla danego wzoru. Nie mogą definiować lewego panelu, flagi, gwiazd ani kodu.

## Podział odpowiedzialności

- `registry.js` — centralne ustawienia panelu, stref i rejestr konfiguracji.
- `countries/<kod>/plate.js` — wyłącznie typografia i szczegóły numeru/prawych dodatków.
- `renderer.js` — wspólny DOM panelu, wybór gwiazd UE lub flagi i dopasowanie numeru.
- `../../css/plates/plate-system.css` — wspólny wygląd panelu i oznaczeń.

## Ramka i wymiary tablicy

Wszystkie tablice mają wspólny czarny obrys 2 px. Wysokość zwiększono do 38 px na większych ekranach i 33 px na telefonach, aby zachować czytelne pole numeru mimo grubszej ramki.

## Geometria tablicy

Każda tablica ma wspólny lewy panel, elastyczne białe pole numeru oraz opcjonalny prawy dodatek (np. departament lub prowincja). Dopasowanie numeru najpierw zmniejsza font do minimum z konfiguracji, a następnie proporcjonalnie zwęża zawartość. Dopasowanie ponawia się po zmianie szerokości tablicy i po załadowaniu fontów.

Nie dodawaj reguł `.plate-XX .plate-country` ani wyjątków panelu do starszych arkuszy CSS. Nie umieszczaj konfiguracji panelu w plikach krajowych.


## Zachowane wyjątki panelu
- Białoruś: flaga i kod BY na jasnym polu tablicy, bez niebieskiego panelu; kod jest czarny.
- Wielka Brytania i Turcja: w panelu używają oznaczenia gwiazd UE zamiast flagi narodowej.
- Uzbekistan: zachowany jasny panel po prawej stronie tablicy; kod UZ jest czarny.
- Szwajcaria: po lewej sama flaga narodowa na przezroczystym polu, bez kodu CH i bez niebieskiego tła.
