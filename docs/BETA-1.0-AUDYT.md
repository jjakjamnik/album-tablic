# Audyt architektury — Beta 1.0

Data przeglądu: 04.12.2026
Zakres: repozytorium GitHub Pages, statyczne zależności HTML/CSS/JS/PWA oraz dokumentacja.
Ograniczenie: bez zmian w rekordach, schemacie, politykach RLS ani konfiguracji Supabase.

## 1. Wynik w skrócie

Projekt ma już wyraźnie wydzielone obszary funkcjonalne, ale pozostały w nim ślady kolejnych generacji kodu i kilka historycznie nieaktualnych opisów. Największe ryzyko nie wynikało z martwego kodu, lecz z niejednoznacznych granic między warstwami CSS tablic oraz z dokumentacji nieodzwierciedlającej aktywnych funkcji.

Wykonane bezpieczne porządki:
- naprawiono odtwarzanie motywu `pink` zapisanego w metadanych konta;
- wydzielono bloki CSS ze stron społeczności, wiadomości, skanera i podglądu generatora do osobnych arkuszy;
- dodano arkusze aktywnych widoków do cache PWA i podniesiono wersję cache;
- przeniesiono wspólny renderer do `js/plate-system/renderer.js`, obok rejestru i konfiguracji krajów;
- ujednolicono warstwy CSS tablic w albumie i widoku kolekcji znajomego;
- przeniesiono ostatnie dwa atrybuty stylów nawigacji skanera z `scan.html` do `css/scan.css`;
- rozszerzono automatyczny audyt o składnię skryptów inline i wykrywanie stylów osadzonych w HTML;
- podłączono wcześniej nieużywany `js/community-data.js` do widoku społeczności i wiadomości, eliminując lokalne powtórzenia zapytań zaakceptowanych relacji, mapowania identyfikatorów i pobierania profili;
- dodano testy Node.js dla wspólnych helperów społeczności i uruchamianie ich w GitHub Actions (w tym osobny test domyślnego zapytania używanego przez wiadomości);
- wprowadzono 52 wspólne tokeny palety dla społeczności i prywatnych wiadomości; wszystkie 52 są używane, nie ma brakujących ani osieroconych tokenów, a `friends.css` i `messages.css` nie zawierają już bezpośrednich literałów kolorów (hex, RGB ani nazwanych);
- podniesiono cache PWA do `album-tablic-v16.14-beta-footer-badge` po centralizacji kolorów;
- usunięto z ekranu logowania niepotrzebne arkusze kart i tablic;
- usunięto potwierdzone powtórzenia reguł przycisków motywów, nadpisane mobilne reguły typografii tablic i przestarzały układ mobilnego nagłówka;
- dodano klikalną etykietę `BETA 1.0` w stopce albumu, z datą wydania 04.12.2026;
- aktualna wersja cache PWA to `album-tablic-v16.14-beta-footer-badge`;
- odświeżono mapę projektu oraz dokumentację społeczności, generatora i zasobów referencyjnych.

## 2. Inwentaryzacja głównych obszarów

### Widoki
- `index.html` — okładka, logowanie, rejestracja i odzyskiwanie dostępu.
- `album.html` — prywatny album, formularz, spis treści, wyszukiwarka i statystyki.
- `friends/index.html` — społeczność, zaproszenia, znajomi i podgląd kolekcji.
- `messages/index.html` — prywatne wiadomości.
- `help.html` — pomoc.
- `scan.html` — skaner tablic.
- `plate-generator-preview.html` — techniczny podgląd generatora.

### CSS
W katalogu `css/` znajdują się osobne warstwy dla albumu, okładki, kart, papieru, ustawień konta, pomocy, społeczności, wiadomości, skanera i motywów. System tablic nadal składa się z trzech świadomie warstwowych arkuszy:
- `plates.css` — baza, fonty i starsze reguły krajowe;
- `plates-redesign-v2.css` — warstwa redesignu używana przez album i społeczność;
- `plate-system.css` — reguły wspierające konfiguracje nowego renderera.

Te warstwy mają nakładające się selektory. Nie są automatycznie martwymi duplikatami: kolejność ładowania ma znaczenie, a część reguł pełni rolę nadpisań dla krajów jeszcze nieprzeniesionych do konfiguracji. Nie usuwano ich bez testów wizualnych. Dodatkowo wykryto wyjątek: konfiguracje GB, CH i TR mają status `approved` dla panelu, ale nadal korzystają z indywidualnych reguł typografii w `plates-redesign-v2.css`. Status ten nie powinien być interpretowany jako pełna migracja kraju.

### JavaScript
- `auth.js`, `theme.js`, `account-settings.js` — konto, sesja i motywy.
- `album-*.js`, `script.js`, `paper.js` — kolekcja, formularz, edycja, wyszukiwarka, nawigacja, renderowanie i animacja albumu.
- `distance.js`, `global-countries.js`, `countries/` — dane krajowe, podpowiedzi i odległości.
- `community-data.js`, `friends.js`, `messages/messages.js` — wspólne zapytania relacji/profili, społeczność i wiadomości.
- `plate-scanner.js` — skaner.
- `plate-system/` — rejestr, renderer i konfiguracje wizualne 12 krajów.
- `plate-generator/` — osobny prototyp generatora z podglądem; nie jest tym samym co renderer kart.

### Dane i zasoby
- `countries/` — 20 plików baz krajowych oraz README; ścieżki pozostają bez zmian, bo są ładowane bezpośrednio przez album.
- `fonts/` — 7 plików fontów i plik źródłowy URL.
- `icons/` — ikona aplikacji i ikony powiadomień.
- `reference-plates/` — oryginalne fotografie referencyjne oraz katalogi przygotowane na kolejne warianty.
- `plates/` — symbole SVG, opisowa specyfikacja TXT, strukturalna specyfikacja JSON v2 (52 kody) oraz katalogi materiałów.
- `sounds/` — katalog rezerwowy na przyszłe dźwięki; pozostawiony celowo.

## 3. Zależności i ryzyka

### System tablic
Renderer i konfiguracje krajów są teraz w jednym module `js/plate-system/`. Generator prototypowy pozostaje osobno, ponieważ ma inny cel i własny silnik. CSS tablic pozostaje w katalogu CSS, zgodnie z rozdzieleniem logiki i prezentacji.

Do dalszej migracji pozostają krajowe reguły w arkuszach `plates.css` i `plates-redesign-v2.css`. Należy przenosić je do konfiguracji kraju etapami, porównując obraz przed/po. Nie wolno usuwać wyjątków tylko dlatego, że istnieje już plik konfiguracji danego kraju.

### Powtarzające się nazwy funkcji
W kilku modułach występują lokalne funkcje o nazwach takich jak `setStatus`, `initialize` i `$`. Są zamknięte w różnych zakresach lub dotyczą innych widoków; sama zbieżność nazwy nie dowodzi duplikacji logiki. Nie łączono ich na siłę.

### Zasoby referencyjne
Pliki obrazów pozostawiono bez zmian. Część katalogów krajowych zawiera wyłącznie `.gitkeep` — są to przygotowane miejsca na kolejne materiały, nie martwe funkcje aplikacji.

### Zależności zewnętrzne
Projekt korzysta z bibliotek ładowanych z CDN (m.in. Supabase JS i Tesseract.js) oraz zewnętrznego źródła fontu na stronie startowej. Nie ma lokalnego procesu bundlowania ani manifestu npm w katalogu głównym. Nie aktualizowano wersji bibliotek bez testów zgodności.

## 4. Kontrole wykonane w audycie

- Automatyczny audyt sprawdza lokalne odwołania HTML/CSS/JS, wpisy Service Workera i ikony manifestu; wszystkie wymagane zasoby istnieją.
- Sprawdzono składnię modułów JavaScript używanych przez widoki, konfiguracji krajów i generatora.
- Wydzielone bloki CSS porównano z oryginalną zawartością HTML — reguły zostały zachowane dokładnie.
- Sprawdzono bilans nawiasów klamrowych w nowych arkuszach CSS.
- Sprawdzono kolejność arkuszy tablic w albumie i społeczności.
- Wszystkie 7 stron HTML nie zawiera atrybutów `style` ani bloków `<style>`; 13 skryptów inline jest sprawdzanych składniowo.
- Sprawdzono, że nowy renderer jest ładowany przez album i społeczność oraz uwzględniony w cache Service Workera.
- 11 testów Node.js sprawdza wspólne helpery danych społeczności/wiadomości; wszystkie przechodzą w GitHub Actions.
- 52 tokeny `--community-*` mają definicje i użycia; nie ma tokenów brakujących ani nieużywanych.
- Dodatkowy przegląd wszystkich 15 arkuszy nie wykazał identycznych bloków CSS w tym samym zakresie media/theme.
- Nie wykonano testów wizualnych w prawdziwej przeglądarce ani testów end-to-end na zalogowanych kontach. Nie deklarujemy więc pełnej walidacji zachowania UI na urządzeniach.

## 5. Granice bezpieczeństwa

Nie zmieniano:
- rekordów kolekcji;
- tabel ani migracji Supabase;
- polityk RLS;
- konfiguracji Auth;
- prywatnych zdjęć ani danych kont.

Funkcje Supabase i migracje zostały potraktowane jako obszar tylko do odczytu.

## 6. Co pozostaje do następnej fazy

1. Migracja typografii GB, CH i TR do konfiguracji jest zakończona; w starszych arkuszach pozostają jeszcze przejściowe wyjątki układu FR i IT.
2. Wizualne porównanie tablic w albumie i społeczności na telefonie oraz komputerze.
3. Dalsza standaryzacja tokenów kolorów, typografii, formularzy i przycisków w pozostałych widokach; społeczność i wiadomości mają już wspólną paletę 52 tokenów.
4. Dalszy przegląd funkcji danych pod kątem uproszczeń — wspólne pobieranie relacji i profili społeczności/wiadomości jest już scalone i pokryte testami.
5. Publikacja GitHub Pages — zakończona sukcesem 04.12.2026 po wdrożeniu wersji z cache v16.14.

## 7. Decyzja o usuwaniu kodu

Nie usuwano modułów JavaScript, danych krajowych, fontów ani materiałów referencyjnych, których nieużywanie nie zostało jednoznacznie wykazane. Usunięcia ograniczono do niepotrzebnych arkuszy na ekranie logowania oraz potwierdzonych, zastąpionych lub identycznych reguł CSS. Wszystkie arkusze CSS i moduły runtime mają potwierdzoną ścieżkę użycia. Priorytetem było zachowanie funkcjonalności, nie zmniejszenie liczby plików za wszelką cenę.


## 8. Uzupełnienie inwentaryzacji — 04.12.2026

- Repozytorium po integracji zawiera 168 plików śledzonych w drzewie Git (w tym 18 znaczników `.gitkeep`), 7 stron HTML, 64 pliki JavaScript, 15 arkuszy CSS i 12 konfiguracji wyglądu tablic (10 w pełni zatwierdzonych, 2 przejściowe).
- Wszystkie 7 stron HTML nie zawiera już atrybutów `style` ani bloków `<style>`; nawigacja powrotna skanera korzysta z `css/scan.css`.
- Stopka albumu zawiera małą, klikalną etykietę `BETA 1.0`, która rozwija datę wydania i dziedziczy kolor z motywu.
- Audyt GitHub Actions sprawdza składnię zewnętrznych plików JS i skryptów inline w HTML. Nie zastępuje testów przeglądarkowych ani end-to-end.
- Wszystkie 15 arkuszy CSS oraz 62 pliki JavaScript aplikacji mają potwierdzone odwołanie z widoku, Service Workera lub rejestracji workera; trzy skrypty `scripts/` są narzędziami deweloperskimi.
- Reguły typografii GB, CH i TR zostały przeniesione do konfiguracji krajów, a ich selektory numeru usunięte ze starszego CSS. FR i IT pozostają przejściowe ze względu na odmienne układy prawych paneli.
- Nie usuwano plików krajowych, fontów, obrazów referencyjnych, prototypu generatora ani katalogów rezerwowych: ich rola lub przyszłe użycie nie zostały jednoznacznie wykluczone.
