# Ustawienia konta

## Moduł

- `account-settings.js` — interfejs ustawień profilu, awatara, kraju domowego, preferencji i powiadomień.
- Arkusz stylów pozostaje w `../../css/account-settings.css`; nie jest częścią tego katalogu.

## Punkty wejścia i kolejność

Moduł jest ładowany przez `index.html` i `album.html`, po:
1. bibliotece Supabase JS z CDN;
2. `js/core/auth.js`;
3. `js/core/theme.js`;
4. globalnych danych krajów, jeżeli strona ich używa.

Moduł wymaga `window.albumAuth.client` oraz `window.applyAlbumTheme`. Nie zmieniać kolejności ładowania.

## Granice danych

Moduł działa na koncie aktualnie zalogowanego użytkownika i korzysta z istniejących tabel, Storage i ustawień Auth. Przeniesienie katalogu nie zmienia schematu Supabase, polityk RLS, bucketów, danych profilu ani subskrypcji powiadomień.

## Utrzymanie

Po zmianie ścieżki modułu aktualizować oba punkty wejścia, `sw.js` / `APP_SHELL_FILES`, `CACHE_NAME`, mapę i inwentaryzację. Test ręczny powinien obejmować otwieranie ustawień z okładki i albumu, zapis profilu, zmianę motywu oraz sekcję powiadomień.
