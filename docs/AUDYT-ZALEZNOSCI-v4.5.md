# Audyt zależności — album v4.5

Audyt wykonany na stanie `main` z dnia 2026-11-30. Dokument jest opisem stanu wyjściowego; nie zmienia działania aplikacji.

## 1. Główna strona i kolejność skryptów

`album.html` ładuje Supabase SDK, `auth.js`, następnie 19 plików baz krajów, `distance.js`, `cards.js`, `script.js` i `paper.js`. Na końcu ma również skrypt inline. Kolejność jest istotna, bo pliki korzystają z globalnych identyfikatorów.

Widoki dodatkowe:
- `guest.html`: ładuje tylko `polska.js`, `niemcy.js`, `distance.js`, `cards.js`, `script.js`.
- `vip.html`: analogiczny zestaw skryptów.
- `countries/*.html`: stare osobne strony krajowe; część ładuje tylko polską i niemiecką bazę oraz `script.js`, część ładuje również dystans i renderer kart.
- `index.html`: ładuje Supabase SDK i `auth.js`.
- `home.html` i `mobile/index.html` są osobnymi dokumentami i wymagają osobnego sprawdzenia, zanim uznamy je za nieużywane.

## 2. Konflikt rendererów kart

Zarówno `cards.js`, jak i `script.js` deklarują globalną funkcję o nazwie `createStickerCard`. W `album.html` `cards.js` jest ładowany przed `script.js`. W klasycznych skryptach późniejsza deklaracja na poziomie globalnym może zastąpić wcześniejszą. W samym `script.js` renderer ma dodatkowy argument `cardNumber` i jest używany przy budowie kieszonek.

To jest kandydat do uporządkowania, ale przed usunięciem lub zmianą `cards.js` trzeba sprawdzić, czy `guest.html`, `vip.html` i stare strony korzystają z innej wersji renderera oraz jakie selektory CSS obsługują każdą wersję.

## 3. Bazy krajów i rejestr

Współczesne bazy są w większości osobnymi plikami JS w katalogu głównym. Deklarują globalne stałe, np. `POLSKA_KODY`, `NIEMCY_KODY`, `FRANCJA_KODY`. Funkcja `findCity()` w `script.js` buduje własny obiekt `databases`, który odwołuje się do tych nazw.

Ważna obserwacja: rejestr w `findCity()` wymienia również identyfikatory baz, dla których nie znaleziono odpowiadających plików w obecnym katalogu głównym (np. Dania, Szwecja, Holandia, Portugalia, Włochy, Hiszpania, Norwegia, Finlandia, Belgia, Węgry, Estonia, Łotwa, Litwa, Islandia, Albania i Kosowo). Część tych odwołań jest zabezpieczona przez `typeof`, więc brak bazy nie wywraca całej funkcji, ale oznacza, że dla tych krajów automatyczne rozpoznawanie może nie działać. Nie należy „naprawiać” tego przez zgadywanie danych.

Pliki krajowe mają różne rozmiary i zakresy: od krótkich słowników po rozbudowane bazy (np. Niemcy, Polska, Rumunia, Wielka Brytania, Słowacja). Nie wszystkie kraje potrzebują tych samych pól. Docelowy rejestr powinien obsługiwać opcjonalne moduły: parser tablicy, regiony, departamenty, wyjątki i reguły rzadkości.

## 4. Stare strony krajów

Katalog `countries/` zawiera strony HTML, które wyglądają na starszy model albumu krajowego. Przykładowa `countries/pl.html` ma komentarz o Local Storage, podczas gdy aktualny główny album korzysta z Supabase. Nie można zakładać, że te strony są nadal częścią aktualnej nawigacji, ale nie wolno ich usuwać bez sprawdzenia wszystkich linków i użycia.

Najpierw należy wyszukać odwołania do `countries/*.html` w całym repo i potwierdzić, czy użytkownik nadal chce zachować osobne strony krajowe.

## 5. Pliki-kopie i warianty

- `script.txt` ma 3 967 linii i początek zbliżony do `script.js`, ale nie jest identyczną kopią (różna liczba linii i dalsza zawartość). Może być archiwum/wersją roboczą. Nie usuwać automatycznie.
- `style2.css` i `stickers2.css` są starszymi wariantami CSS. Ich użycie trzeba sprawdzić przez wyszukanie wszystkich odwołań w HTML, JS i manifestach.
- W repo są też stare strony `home.html`, `guest.html`, `vip.html` i `mobile/index.html`; każda wymaga sprawdzenia linków i faktycznego zastosowania.

## 6. Wnioski i bezpieczna kolejność refaktoru

1. Dokończyć wyszukiwanie odwołań do starych HTML/CSS/JS oraz sprawdzić service worker i PWA.
2. Ustalić, czy strony `countries/*.html` są nadal potrzebne; jeśli nie, oznaczyć je jako archiwalne, a dopiero później usuwać.
3. Rozwiązać konflikt dwóch globalnych rendererów kart i wydzielić jeden jawny moduł renderowania.
4. Wydzielić rejestr krajów, ale początkowo zachować kompatybilne nazwy danych i wynik `findCity()`.
5. Przenosić bazy krajowe do folderów etapami, bez zmiany ich zawartości merytorycznej.
6. Dopiero po migracji i testach usunąć potwierdzone kopie oraz nieużywane zasoby.

## 7. Ograniczenia tego audytu

To statyczny przegląd plików i kolejności ładowania. Nie jest jeszcze pełnym testem w przeglądarce ani dowodem, że każdy stary adres URL jest nieużywany. Nie wprowadzono zmian w logice aplikacji, danych Supabase, CSS ani Service Workerze.
