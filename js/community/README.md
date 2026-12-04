# Moduły społeczności

Ten katalog zawiera logikę widoku społeczności oraz współdzielone operacje odczytu relacji i profili.

## Pliki

- `community-data.js` — wspólna warstwa odczytu zaakceptowanych relacji i profili kolekcjonerów. Udostępnia globalny obiekt `window.AlbumCommunityData`, z którego korzystają zarówno widok znajomych, jak i wiadomości.
- `friends.js` — logika strony społeczności: zaproszenia, lista znajomych, obecność online i podgląd kolekcji znajomego.

## Punkty wejścia i kolejność ładowania

- `friends/index.html` ładuje najpierw `js/community/community-data.js`, a następnie `js/community/friends.js`.
- `messages/index.html` ładuje `js/community/community-data.js` przed `messages/messages.js`.

Są to klasyczne skrypty przeglądarkowe, nie moduły ES. Kolejność jest istotna, ponieważ oba widoki korzystają z globalnego `window.AlbumCommunityData`.

## Granice odpowiedzialności

- Moduły korzystają z klienta Supabase udostępnionego przez `js/core/auth.js`.
- Nie przechowują własnych danych kolekcji poza bieżącym stanem widoku.
- Nie zmieniają schematu bazy, polityk RLS, migracji ani sposobu przypisywania rekordów do kont.
- Logika prywatnych wiadomości pozostaje w `messages/messages.js`, ponieważ jest bezpośrednio związana ze stroną wiadomości.
- Arkusze wyglądu pozostają w `css/friends.css` i `css/messages.css`; katalogi stron `friends/` i `messages/` zachowują swoje obecne adresy URL.

## Utrzymanie

Każdą zmianę ścieżki skryptów aktualizować równocześnie w odpowiednim HTML, `sw.js`, testach i dokumentacji. Wpisy Service Workera muszą odpowiadać rzeczywistym ścieżkom. Test helperów uruchamia `node --test scripts/community-data.test.js`.
