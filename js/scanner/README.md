# Skaner tablic

## Pliki i punkt wejścia

- `../scan.html` — strona skanera; zachowuje dotychczasowy publiczny adres.
- `plate-scanner.js` — obsługa aparatu, wyboru zdjęcia, zaznaczania obszaru tablicy, OCR przez Tesseract.js oraz przekazania wyniku do formularza albumu.
- Style strony pozostają w `../../css/scan.css`.

## Zależności i kolejność

Strona `scan.html` ładuje kolejno:
1. bibliotekę Supabase JS z CDN;
2. `../core/auth.js`;
3. `../core/theme.js`;
4. Tesseract.js z CDN;
5. `plate-scanner.js`.

Skaner korzysta z DOM strony i API przeglądarki (kamera, pliki, canvas, IndexedDB). Nie jest modułem ES i nie wymaga importowania z innych plików.

## Przekazanie zdjęcia do albumu

Skaner zapisuje przechwycone zdjęcie w IndexedDB pod bazą `album-tablic-scanner` i przekazuje identyfikator oraz odczytane pola do `album.html` przez parametry adresu. Odbiór zdjęcia pozostaje po stronie `js/album-private-photos.js`. Nazwa bazy i format przekazania są wspólnym kontraktem — nie zmieniać ich przy samym przenoszeniu pliku.

## PWA i utrzymanie

Skrypt jest wpisany do `sw.js` / `APP_SHELL_FILES`. Po zmianie ścieżki należy zaktualizować worker i `CACHE_NAME`. Tesseract.js jest ładowany z CDN, a nie przechowywany w tym katalogu.

Zmiany w OCR lub przepływie zdjęć wymagają sprawdzenia aparatu, wyboru zdjęcia z galerii, zaznaczania tablicy oraz powrotu do formularza albumu. Audyt statyczny nie testuje tych interakcji.
