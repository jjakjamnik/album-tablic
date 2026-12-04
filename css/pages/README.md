# Style stron

Ten katalog zawiera arkusze przypisane do konkretnych widoków aplikacji. Każdy arkusz pozostaje oddzielny, aby zachować lokalną odpowiedzialność i nie mieszać kaskady między stronami.

## Arkusze

- `index.css` — okładka i logowanie.
- `album.css` — układ głównego albumu.
- `help.css` — instrukcja i pomoc.
- `friends.css` — widok społeczności.
- `messages.css` — prywatne wiadomości.
- `scan.css` — skaner tablic.
- `plate-generator-preview.css` — samodzielny podgląd generatora.

## Zasady kaskady

- Kolejność linków CSS w HTML jest częścią wyglądu aplikacji; przy przenosinach zachowano oryginalną kolejność.
- Arkusze bazowe `css/style.css`, `css/theme-global.css`, `css/stickers.css`, `css/paper.css` i warstwy tablic pozostają poza tym katalogiem.
- Pliki w tym katalogu nie zawierają względnych odwołań `url()` do zasobów, więc przeniesienie nie wymaga zmiany ścieżek fontów ani obrazów.
- Nie scalać arkuszy tylko dlatego, że są krótkie lub używają podobnych selektorów.

## PWA

Sześć arkuszy aktywnych widoków jest wpisanych do `sw.js` / `APP_SHELL_FILES`. Arkusz generatora pozostaje poza app shell, tak jak jego samodzielna strona podglądu. Przy zmianie ścieżek aktualizować Service Workera i `CACHE_NAME`.
