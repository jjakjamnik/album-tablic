# Moduły albumu

Ten katalog zawiera logikę głównego widoku kolekcji. Pliki są klasycznymi skryptami przeglądarkowymi, a nie modułami ES. Ich kolejność ładowania w `album.html` jest częścią kontraktu aplikacji.

## Zakres modułów

- `album-form.js`, `album-form-controller.js` — pola, zdarzenia, walidacja i zapis formularza.
- `album-private-photos.js` — prywatne zdjęcia przypisane do kart oraz odbiór fotografii przekazanej ze skanera.
- `album-country-lookup.js` — rozpoznawanie kraju i regionu.
- `album-storage.js` — odczyt/zapis kolekcji i obsługa migracji lokalnej; moduł szczególnie wrażliwy.
- `album-rarity.js` — reguły rzadkości i gwiazdek.
- `album-editing.js`, `album-collection.js` — edycja kart, operacje kolekcji i kontrola duplikatów.
- `album-search.js` — wyszukiwanie i filtrowanie kolekcji.
- `album-cards.js`, `album-stats.js`, `album-navigation.js`, `album-renderer.js` — budowanie kart, statystyki, spis treści, paginacja i render stron.
- `script.js` — główny koordynator widoku albumu i inicjalizacji.
- `paper.js` — efekty papieru i animacja przewracania stron.

## Zależności poza katalogiem

- Wspólny rdzeń: `../core/auth.js`, `../core/theme.js`.
- Dane krajów: `../country-data/`.
- System wyglądu tablic: `../plate-system/`.
- Odległość drogowa: `../services/distance.js`.
- Ustawienia konta: `../account/account-settings.js`.
- Dane globalne krajów: `../global-countries.js`.

## Kolejność ładowania

`album.html` pozostaje jedynym punktem wejścia do tych modułów. Przy przenosinach zachowano oryginalną kolejność znaczników skryptów, ponieważ pliki udostępniają funkcje i stan w globalnym zakresie `window`. Nie zmieniać kolejności przy porządkowaniu nazw ani dzieleniu plików.

## Granice bezpieczeństwa

- Nie zmieniać formatu rekordów, kluczy lokalnej migracji, zapytań Supabase, zasad duplikatów ani przypisania kart do użytkownika w ramach reorganizacji.
- `album-storage.js` i `album-private-photos.js` pozostają bez zmian logicznych.
- Nie przenosić tabel, migracji, polityk RLS ani konfiguracji Auth do tego katalogu.

## PWA i testy

Wszystkie aktywne moduły albumu są wymienione w `sw.js` / `APP_SHELL_FILES`. Każda zmiana ścieżki wymaga aktualizacji workera i `CACHE_NAME`. Po zmianach uruchamiać audyt statyczny oraz testy Node, a następnie ręcznie sprawdzić formularz, dodawanie/edycję/usuwanie kart, wyszukiwarkę, statystyki, spis treści, zdjęcia prywatne i przewracanie stron.
