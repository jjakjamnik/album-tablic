# Generator tablic — podgląd techniczny

## Cel

Ten katalog zawiera samodzielny, eksperymentalny generator SVG używany wyłącznie przez stronę `plate-generator-preview.html`. Nie jest to renderer kart kolekcjonerskich używany w albumie ani w społeczności.

## Pliki

- `engine.js` — silnik SVG. Rejestruje szablony krajów i udostępnia globalny obiekt `window.PlateGenerator` z metodami `register()`, `render()`, `hasTemplate()` i `getTemplate()`.
- `glyphs-pl.js` — wektorowe ścieżki znaków używane przez szablon Polski; udostępnia `window.PlateGlyphs`.
- `countries/pl.js` — szablon tablicy PL; rejestruje go w silniku przez `PlateGenerator.register("PL", ...)`.

## Kolejność ładowania

Strona `plate-generator-preview.html` ładuje klasyczne skrypty w kolejności:

1. `engine.js`
2. `glyphs-pl.js`
3. `countries/pl.js`

Nie zmieniać tej kolejności bez dostosowania sposobu inicjalizacji. Silnik i konfiguracja komunikują się przez globalny zakres strony, a nie przez moduły ES.

## Zależności i granice

- Jedynym obecnym punktem wejścia jest `plate-generator-preview.html`.
- Osobny arkusz stylów strony to `css/plate-generator-preview.css`.
- Generator nie odczytuje ani nie zapisuje kolekcji, nie korzysta z Supabase i nie zmienia kart albumu.
- Właściwy renderer albumu znajduje się w `js/plate-system/` i musi pozostać odrębnym systemem.
- Obecnie zasoby generatora nie są wpisane do `APP_SHELL_FILES` w `sw.js`; podgląd nie jest więc deklarowany jako część podstawowego pakietu offline.

## Zasady dalszego rozwoju

- Nowe szablony krajów dodawać w `countries/<kod>/` lub zgodnie z przyjętym układem folderu krajowego, bez mieszania ich z konfiguracjami `js/plate-system/`.
- Każdy nowy skrypt dołączany do strony podglądu dodać w jawnej kolejności w `plate-generator-preview.html`.
- Nie przenosić plików bez aktualizacji ścieżek w HTML i sprawdzenia publikacji GitHub Pages.
- Nie dodawać generatora do cache PWA automatycznie — najpierw musi zapaść decyzja, czy strona podglądu ma działać offline.
- Opisy geometrii znaków i szablonów traktować jako dokumentację prototypu; generator jest narzędziem podglądowym, a nie certyfikowanym narzędziem do produkcji tablic.

## Status

Generator jest celowo odizolowany i już ma własny katalog. Na tym etapie nie wymaga przenoszenia plików ani zmian w kodzie wykonawczym. Ten README opisuje jego granice i zależności, żeby nie został przypadkowo połączony z rendererem albumu.
