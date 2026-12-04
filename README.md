# Album Tablic — Europejska kolekcja

Prywatny album kolekcjonerski tablic rejestracyjnych. Aplikacja działa jako strona internetowa i PWA; kolekcje są oddzielone dla poszczególnych kont.

## Historia wersji

### ver. 3.0
- Nowy design kart kolekcjonerskich.
- Rozbudowa listy państw, m.in. Chiny.
- Nowy układ albumu i kieszonek.

### ver. 4.0
- Animacja przewracania papierowych stron.
- Spis treści i nawigacja po krajach.
- Logowanie i prywatne kolekcje użytkowników.

### ver. 4.5
- Pierwsza wyszukiwarka kolekcji — wyszukiwanie tablic i danych zapisanych na kartach.

### ver. 5.0
- Restrukturyzacja projektu: moduły JavaScript, arkusze CSS i dane państw rozdzielone do folderów.
- Usunięcie starych, nieużywanych stron i pozostałości poprzednich wersji.
- Dodanie `map.txt` opisującego strukturę projektu.
- Globalna lista państw świata w formularzach, niezależna od europejskiego spisu treści.
- Wyszukiwane pola wyboru kraju pochodzenia i kraju znalezienia.
- Rozbudowa wyszukiwarki z wersji 4.5: numer tablicy, pochodzenie, osobne miasto znalezienia, kraj znalezienia i filtr 1–5 gwiazdek.
- Dodatkowe filtry kolekcji specjalnych: VIP i GUEST, niezależne od zwykłej liczby gwiazdek.
- Wyszukiwanie tekstowe od minimum dwóch znaków.
- Stronicowanie wyników: 30 kart na stronę na komputerze i 20 na telefonie.
- Usprawniona obsługa pola miasta znalezienia na urządzeniach mobilnych.
- Automatyczne podpowiedzi państw podczas wpisywania w formularzu.
- Efekt wysuwania karty z kieszonki po najechaniu.
- Aktualizacja oznaczeń wersji na okładce i w albumie.
- Poprawione wyśrodkowanie tekstu w stopkach.
- Odświeżony cache aplikacji PWA.

## Struktura projektu
- `album.html` — formularz, spis treści i widok kolekcji.
- `index.html` — okładka i logowanie.
- `js/country-data/` — dane rozpoznawania tablic poszczególnych państw.
- `css/` — arkusze stylów.
- `js/` — logika aplikacji podzielona na moduły.
- `assets/fonts/` — fonty tablicowe i pomocnicze.
- `icons/` — ikony PWA.
- `manifest.json`, `sw.js` — instalacja PWA i cache offline.
- `map.txt` — szczegółowa mapa plików i przepływu aplikacji.

## Dane i prywatność
- Uwierzytelnianie zapewnia Supabase Auth.
- Kolekcje są pobierane i zapisywane dla aktualnie zalogowanego użytkownika.
- Wyszukiwarka działa wyłącznie na danych prywatnej kolekcji aktualnie zalogowanego użytkownika.
- Zmiany wersji 5.0 nie wymagają migracji ani modyfikacji tabel, polityk RLS lub rekordów w Supabase.

## Publikacja
https://jjakjamnik.github.io/album-tablic/


## Beta 1.0 — porządkowanie architektury

Prace porządkowe są prowadzone etapami na osobnych gałęziach i scalane do `main`
po kontroli zmian. Każdy etap ma ograniczony zakres, aby można było prześledzić
jego wpływ i wycofać go bez naruszania danych kolekcjonerów.

### Motywy aplikacji
- Jasny, ciemny, nocny i automatyczny pozostają dostępne.
- Dodano opcjonalny motyw **Różowy — cukierkowy**.
- Motyw jest wybierany w Ustawieniach konta i zapamiętywany na koncie tak jak pozostałe.
- Kolory samych tablic rejestracyjnych nie są zmieniane przez motywy.

### Zakres bezpieczeństwa refaktoryzacji
- Nie zmieniamy rekordów, tabel, polityk RLS ani konfiguracji uwierzytelniania Supabase.
- Przenoszenie plików wymaga równoczesnej aktualizacji odwołań HTML, CSS, JS i Service Workera.
- Pliki uznane za nieużywane muszą być sprawdzone pod kątem odwołań dynamicznych, PWA i widoków społeczności.
- Każdy etap powinien przejść kontrolę składni, odwołań do zasobów i testy funkcjonalne przed scaleniem.


### Porządkowanie widoków — etap audytu
- Style społeczności, wiadomości i skanera zostały wydzielone z HTML do osobnych arkuszy CSS.
- Style podglądu generatora również mają osobny arkusz.
- Paleta społeczności i wiadomości korzysta z 52 wspólnych tokenów w `theme-global.css`; arkusze `friends.css` i `messages.css` nie zawierają już bezpośrednich literałów kolorów.
- Nowe arkusze aktywnych widoków zostały dodane do cache PWA.
- Mapa projektu została odświeżona, aby odzwierciedlała aktywne moduły społeczności i generatora.
- Podłączono `js/community-data.js` jako wspólną warstwę zapytań i mapowania znajomych w społeczności oraz wiadomościach; testy helperów uruchamia GitHub Actions.
- Dodano bezpłatny audyt statyczny GitHub Actions: kontroluje lokalne odwołania HTML/CSS, składnię plików JavaScript i skryptów inline w HTML, wykrywa style osadzone w HTML, kontroluje zasoby PWA oraz tokeny palety społeczności.
- Usunięto potwierdzone powtórzenia reguł motywów i przestarzałe mobilne nadpisania CSS.
- Typografia Wielkiej Brytanii, Szwajcarii i Turcji została przeniesiona do konfiguracji krajów; stare selektory numerów usunięto z CSS.
- W stopce albumu znajduje się klikalna etykieta `BETA 1.0` z datą wydania.
- Wspólny resolver motywów odtwarza teraz również zapisany motyw różowy z metadanych konta.


## Dokumentacja techniczna
- [Audyt architektury Beta 1.0](docs/BETA-1.0-AUDYT.md)
- [Inwentaryzacja struktury i plan reorganizacji Beta 1.1](docs/BETA-1.1-INWENTARYZACJA.md)
