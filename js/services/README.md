# Usługi aplikacji

## Odległość drogowa — `distance.js`

Moduł udostępnia funkcje obliczania odległości drogowej używane podczas pracy z kartami albumu. Korzysta z geokodowania Nominatim i tras OSRM.

- Punkt wejścia: `album.html`, po załadowaniu skryptów danych krajowych i przed logiką formularza.
- Konsumenci: kontroler formularza albumu i koordynator widoku albumu.
- Moduł jest klasycznym skryptem przeglądarkowym; funkcje są dostępne w globalnym zakresie strony.

## Zależności i utrzymanie

Moduł wykonuje zapytania sieciowe do usług OpenStreetMap Nominatim i OSRM, a także utrzymuje lokalny cache wyników geokodowania i ograniczenie częstotliwości zapytań. Nie jest częścią Supabase i nie zapisuje samodzielnie kolekcji.

Zachować kolejność ładowania w `album.html`. Przy zmianie ścieżki aktualizować znacznik skryptu, `sw.js` / `APP_SHELL_FILES`, `CACHE_NAME`, mapę i inwentaryzację.

Po zmianach funkcjonalnych sprawdzać zarówno przypadek nowej lokalizacji, jak i edycję karty z już zapisanymi kilometrami. Błąd usług geokodowania/tras nie powinien powodować przypadkowego kasowania wcześniej zapisanej odległości.
