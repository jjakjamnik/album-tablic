# Wspólne dane i funkcje

## Globalna lista państw

- `global-countries.js` — lista kodów państw świata, nazwy wyświetlane po polsku, flagi i etykiety używane w formularzach.
- Moduł jest ładowany przez `index.html` i `album.html`.
- Dane są niezależne od europejskiego spisu treści albumu i od skryptów rozpoznawania numerów w `../country-data/`.

## Kolejność i zakres

Skrypt udostępnia stałe i funkcje w globalnym zakresie klasycznych skryptów. Strony ładują go przed modułem ustawień konta i przed logiką albumu, która korzysta z listy państw. Zachować tę kolejność.

Moduł nie wykonuje zapytań do Supabase i nie zapisuje danych użytkowników. Zmiany listy kodów lub nazw powinny być traktowane jako zmiana danych formularzy, a nie zmiana schematu kolekcji.

Po zmianie ścieżki aktualizować oba HTML, `sw.js`, `CACHE_NAME`, mapę i inwentaryzację.
