# Prywatne wiadomości

## Elementy strony

- `index.html` — punkt wejścia strony wiadomości. Zachowuje publiczny adres `/messages/`.
- `messages.js` — obsługa listy znajomych, czatu, skrzynki odbiorczej, liczników nieprzeczytanych wiadomości i aktualizacji w czasie rzeczywistym.
- Style znajdują się w `../css/messages.css`; wspólna paleta i motywy w `../css/theme-global.css`.

## Kolejność zależności

Strona ładuje klasyczne skrypty w następującej kolejności:

1. Supabase JS z CDN.
2. `../js/core/auth.js` — inicjalizacja klienta i kontrola sesji.
3. `../js/core/theme.js` — wspólny silnik motywów.
4. `../js/community/community-data.js` — współdzielone zapytania zaakceptowanych relacji i profili.
5. `messages.js` — logika prywatnych wiadomości.

Nie zmieniać kolejności bez aktualizacji zależności. Skrypty używają globalnych obiektów `window.albumAuth` i `window.AlbumCommunityData`, a nie importów ES.

## Dane i bezpieczeństwo

- Widok wymaga zalogowanej sesji przez `albumAuth.requireSession()`.
- Lista kontaktów pochodzi z zaakceptowanych relacji; rozmowy korzystają z tabeli `friend_messages`.
- Odczyt i zapis są wykonywane przez klienta Supabase zalogowanego użytkownika i podlegają istniejącym politykom RLS.
- Ten katalog nie definiuje schematu bazy ani polityk dostępu. Zmiany schematu i RLS należą do osobnego, jawnie zatwierdzonego zakresu.
- Parametr `?friend=<id>` pozwala otworzyć rozmowę z wybranym znajomym, jeżeli znajduje się on na liście zaakceptowanych relacji.

## PWA i utrzymanie

Plik `messages/messages.js` oraz `messages/index.html` są wpisane do app shell w `../sw.js`. Po zmianie ścieżek aktualizować Service Workera, zwiększać `CACHE_NAME` i sprawdzać działanie strony po odświeżeniu cache.

Testy wspólnego helpera społeczności znajdują się w `../scripts/community-data.test.js`. Testy nie zastępują ręcznego sprawdzenia wysyłania, odbioru i odczytu wiadomości na dwóch kontach.
