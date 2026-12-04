# Wspólny rdzeń aplikacji

## Moduły

- `auth.js` — inicjalizuje klienta Supabase, obsługuje sesję, logowanie i ochronę dostępu. Udostępnia globalny obiekt `window.albumAuth`.
- `theme.js` — rozwiązuje motyw aplikacji (jasny, ciemny, nocny, różowy i automatyczny), zapisuje wybór lokalnie i udostępnia `window.applyAlbumTheme`.

## Kolejność ładowania

Jeśli strona korzysta z obu modułów, najpierw musi załadować bibliotekę Supabase z CDN, następnie `auth.js`, a dopiero potem `theme.js`.

Silnik motywów może odczytać motyw zapisany w metadanych zalogowanego użytkownika przez `window.albumAuth.client`. Nie zmieniać kolejności skryptów.

Strony, które nie potrzebują uwierzytelnienia, mogą ładować wyłącznie `theme.js`.

## Zależności i granice

- Oba pliki są klasycznymi skryptami przeglądarkowymi i komunikują się przez globalny zakres `window`.
- Klucz publiczny Supabase znajdujący się w kodzie klienta jest kluczem przeznaczonym do użycia w przeglądarce; bezpieczeństwo danych zapewniają istniejące polityki RLS. Nie umieszczać tu sekretów serwerowych.
- Nie zmieniać konfiguracji Auth, schematu tabel, polityk RLS, migracji ani przypisywania danych użytkowników w ramach reorganizacji katalogów.
- Ścieżki modułów są używane przez wiele stron oraz Service Workera. Każda zmiana lokalizacji wymaga aktualizacji wszystkich znaczników skryptów, wpisów app shell i mapy projektu.

## Utrzymanie

Zachować kolejność ładowania na stronach: okładka, album, społeczność, wiadomości i skaner. Po zmianie sprawdzić audyt statyczny oraz logowanie i wybór motywu na stronach, które korzystają z tych modułów.
