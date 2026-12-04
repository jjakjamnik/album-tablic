# Zasoby systemu tablic

## Pliki źródłowe

- `tablice_europejskie_szczegoly (1).txt` — opisowa, czytelna dla człowieka specyfikacja państw i cech tablic.
- `tablice_europejskie_szczegoly_v2.json` — uporządkowana wersja danych w formacie JSON (52 kody), z metadanymi wersji 2.0. To osobny format strukturalny, a nie zbędna kopia tekstu.

Przy aktualizacji danych należy zachować oba pliki i sprawdzić, czy opis oraz struktura JSON nadal są zgodne.

## Zasoby używane przez aplikację

- `eu-stars.svg` — symbol gwiazd UE wykorzystywany przez style tablic.
- `pl-mark.svg` — oznaczenie Polski.
- Fonty renderera znajdują się w `assets/fonts/`.

## Materiały przygotowane na przyszłość

- `backgrounds/` — miejsce na odpowiednio licencjonowane tła.
- `fonts/` — miejsce na fonty przyszłego generatora; sprawdzaj licencję przed dodaniem.
- `templates/` — dokumentacja szablonów i generatora.

Generator prototypowy znajduje się w `js/plate-generator/` i ma osobną stronę `plate-generator-preview.html`. Nie jest tym samym co renderer kart `js/plate-system/renderer.js`.
