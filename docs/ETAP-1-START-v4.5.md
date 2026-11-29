# Etap 1 — poprawki startowe i wyniki audytu (v4.5)

## Zmiany wykonane na branchu `refactor-v4.5`

1. `guest.html` i `vip.html` uruchamiają teraz klienta Supabase oraz `auth.js` przed `script.js`.
   - Główny skrypt albumu od początku wymaga `window.albumAuth.requireSession()`.
   - Wcześniej te dwa widoki nie ładowały ani SDK Supabase, ani modułu Auth, więc trafiały w blokadę startową zamiast poprawnie pobrać prywatną kolekcję.
   - Ochrona sesji pozostaje taka sama jak w głównym albumie; niezalogowany użytkownik jest przekierowywany do strony logowania.

2. Wydzielono główny renderer kart do `album-cards.js`, razem z akcjami kart i przypisaniem kolorów rzadkości.
   - `script.js` nie deklaruje już `createStickerCard`, `createStickerActions` ani `getStickerColorClass`.
   - Główny album, GUEST i VIP ładują `album-cards.js` przed `script.js`.
   - Starsze strony krajów nadal korzystają z historycznego `cards.js`; dla stron DE i PL uzupełniono brakujące ładowanie tego pliku.
   - Dzięki temu oba renderery nie nadpisują się wzajemnie.

3. Wydzielono panel statystyk do `album-stats.js`.
   - Moduł jest ładowany w `album.html` przed `script.js`.
   - Widoki GUEST/VIP i stare strony krajów nie ładują go, ponieważ nie renderują strony statystyk głównego albumu.

4. Naprawiono osobne widoki GUEST/VIP.
   - Dodano brakujące ładowanie klienta Supabase i `auth.js`.
   - Nowy `album-special-views.js` renderuje odpowiednio karty gościnne albo VIP po pobraniu kolekcji z Supabase.
   - Przyciski edycji są ukryte w tych widokach, bo nie mają formularza edycji; usuwanie pozostaje dostępne.

5. Wydzielono nawigację albumu do `album-navigation.js`.
   - Przeniesiono obsługę kliknięć w spisie treści, nawigację pierwszej rozkładówki, powrót do spisu oraz aktualizację numerów stron.
   - Moduł jest ładowany wyłącznie w głównym `album.html`; wywołania w rdzeniu są zabezpieczone, aby stare widoki nie wymagały tego modułu.

6. Wydzielono obsługę francuskiego departamentu do `album-form.js`; moduł ładuje się tylko w głównym albumie, a wywołania w rdzeniu są zabezpieczone na stronach legacy.

7. Wydzielono główny renderer albumu do `album-renderer.js`.
   - Przeniesiono budowanie stron, kieszonek, metadanych i paginacji.
   - Rdzeń udostępnia teraz `refreshAlbumView()`, który kieruje odświeżanie do renderera głównego albumu albo do widoku GUEST/VIP.
   - `album-renderer.js` jest ładowany tylko w `album.html`.

8. Zaktualizowano Service Worker: dodano sześć nowych modułów do App Shell i zmieniono nazwę cache na `album-tablic-v4.5-refactor-1`, aby wymusić pobranie nowych plików.

## Ważne obserwacje do dalszej refaktoryzacji

- Główne strony korzystają z klasycznych skryptów i globalnych nazw. Nie można przenieść funkcji lub stałych do osobnych plików bez zachowania kolejności ładowania i kompatybilności starszych widoków.
- `script.js` nadal zawiera logikę startową, pobieranie i zapis danych, rozpoznawanie krajów, edycję, walidację oraz pozostałe funkcje rdzenia. Kolejne wydzielenia powinny iść etapami, a nie przez mechaniczne pocięcie pliku.
- `calculateStarsFromKilometers` nadal ma definicję w `script.js`, ale nie jest wywoływana w tym pliku. Przed usunięciem trzeba jeszcze sprawdzić odwołania w całym repo.
- W obecnej tabeli `FIXED_COUNTRY_STARS` nie ma wpisów `GR` ani `ME`, mimo że wcześniejsze ustalenia projektu przypisywały tym krajom 4 gwiazdki. Nie zmieniono tego automatycznie — wymaga potwierdzenia, czy obecny kod ma być poprawiony zgodnie z ustaleniami.
- Bazy krajów pozostają globalnymi plikami JS. Docelowy rejestr powinien zachować obecne nazwy i wynik rozpoznawania, zanim zaczniemy przenosić dane do folderów.

## Wynik statycznej kontroli

- `script.js`: 2 757 linii (przed wydzieleniem ok. 4 164; ubyło ok. 1 407 linii).
- `album-cards.js`: 320 linii — karty, akcje i kolory.
- `album-stats.js`: 82 linie.
- `album-navigation.js`: 246 linii.
- `album-special-views.js`: 57 linii — renderer stron GUEST/VIP.
- `album-form.js`: 225 linii — wybór departamentu francuskiego.
- `album-renderer.js`: 616 linii — renderowanie rozkładówki, kieszonek i stron krajów.
- Kontrolna kompilacja JS potwierdziła poprawną składnię wszystkich zmienionych plików JS, w tym legacy `cards.js` i `sw.js`. Nie zastępuje to testu w prawdziwej przeglądarce.

## Następny etap — jeszcze nie wdrożony

Po sprawdzeniu tej warstwy można bezpieczniej przejść do:
- wspólnego rejestru krajów i stopniowego przenoszenia baz do osobnych folderów;
- wyszukiwarki po numerze, mieście/pochodzeniu, regionie/departamencie oraz miejscu znalezienia;
- filtrów rzadkości 1–5 gwiazdek;
- usuwania potwierdzonych martwych plików dopiero po sprawdzeniu wszystkich odwołań.

Te funkcje nie zostały jeszcze dodane w tym PR, żeby nie mieszać dużej przebudowy architektury z nowymi zachowaniami aplikacji.

## Testy po stronie użytkownika

Po sprawdzeniu PR należy przetestować:
- wejście do albumu po zalogowaniu;
- otwarcie widoków GUEST i VIP z poziomu albumu;
- przekierowanie do logowania po wylogowaniu i próbie wejścia w GUEST/VIP;
- odświeżenie stron na telefonie i komputerze;
- czy karty, edycja i usuwanie nadal działają.

Nie wykonywano żadnych zmian w Supabase, danych kolekcji, politykach RLS ani CSS. Service Worker zmieniono wyłącznie w celu dodania nowych modułów do cache i wymuszenia odświeżenia zasobów.
