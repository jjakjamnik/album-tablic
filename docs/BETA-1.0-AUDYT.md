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
- podniesiono cache PWA do `album-tablic-v16.8-beta-inline-cleanup`, aby nowy HTML i arkusz skanera zostały pobrane przez zainstalowane aplikacje;
- rozszerzono automatyczny audyt o składnię skryptów inline i wykrywanie stylów osadzonych w HTML;
- podłączono wcześniej nieużywany `js/community-data.js` do widoku społeczności i wiadomości, eliminując lokalne powtórzenia zapytań zaakceptowanych relacji, mapowania identyfikatorów i pobierania profili;
- dodano testy Node.js dla wspólnych helperów społeczności i uruchamianie ich w GitHub Actions (w tym osobny test domyślnego zapytania używanego przez wiadomości);
- wprowadzono 52 wspólne tokeny palety dla społeczności i prywatnych wiadomości; wszystkie 52 są używane, nie ma brakujących ani osieroconych tokenów, a `friends.css` i `messages.css` nie zawierają już bezpośrednich literałów kolorów (hex, RGB ani nazwanych);
- podniesiono cache PWA do `album-tablic-v16.12-community-palette-tokens` po centralizacji kolorów;
- usunięto z ekranu logowania niepotrzebne arkusze kart i tablic;
- usunięto potwierdzone powtórzenia reguł przycisków motywów, nadpisane mobilne reguły typografii tablic i przestarzały układ mobilnego nagłówka;
- podniesiono cache PWA do `album-tablic-v16.10-css-duplicate-cleanup` po zmianach arkuszy CSS;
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

- Sprawdzono lokalne odwołania CSS/JS/HTML w głównych widokach i wpisy Service Workera; sprawdzane zasoby istnieją.
- Sprawdzono składnię modułów JavaScript używanych przez widoki, konfiguracji krajów i generatora.
- Wydzielone bloki CSS porównano z oryginalną zawartością HTML — reguły zostały zachowane dokładnie.
- Sprawdzono bilans nawiasów klamrowych w nowych arkuszach CSS.
- Sprawdzono kolejność arkuszy tablic w albumie i społeczności.
- Sprawdzono, że po ekstrakcji nie pozostały bloki `<style>` w głównych stronach.
- Sprawdzono, że nowy renderer jest ładowany przez album, społeczność i Service Workera.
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

1. Stopniowa migracja reguł krajowych z dwóch starszych arkuszy do konfiguracji `plate-system/countries/<kod>/plate.js`.
2. Wizualne porównanie tablic w albumie i społeczności na telefonie oraz komputerze.
3. Dalsza standaryzacja tokenów kolorów, typografii, formularzy i przycisków w głównych arkuszach (pozostałe widoki).
4. Przegląd poszczególnych funkcji danych pod kątem możliwych uproszczeń — wyłącznie tam, gdzie można wykazać równoważność zachowania.
5. Potwierdzenie publikacji GitHub Pages po stronie środowiska wdrożeniowego.

## 7. Decyzja o usuwaniu kodu

Nie usuwano modułów, danych krajowych, fontów ani materiałów referencyjnych, których nieużywanie nie zostało jednoznacznie wykazane. Bezpieczne usunięcie ograniczyło się do odpięcia niepotrzebnych arkuszy z ekranu logowania oraz usunięcia potwierdzonego powtórzenia deklaracji CSS w systemie tablic. Priorytetem było zachowanie funkcjonalności, nie zmniejszenie liczby plików za wszelką cenę.


## 8. Uzupełnienie inwentaryzacji — 04.12.2026

- Repozytorium po integracji zawiera 167 plików śledzonych w drzewie Git (w tym 18 znaczników `.gitkeep`), 7 stron HTML, 63 pliki JavaScript, 15 arkuszy CSS i 12 konfiguracji wyglądu tablic.
- Wszystkie 7 stron HTML nie zawiera już atrybutów `style` ani bloków `<style>`; nawigacja powrotna skanera korzysta z `css/scan.css`.
- Audyt GitHub Actions sprawdza składnię zewnętrznych plików JS i skryptów inline w HTML. Nie zastępuje testów przeglądarkowych ani end-to-end.
- Inwentaryzacja selektorów wykazała pozostałe reguły typografii dla GB, CH i TR w starszych arkuszach. Zostały udokumentowane jako prace migracyjne, a nie usunięte bez porównania renderingu.
- Nie usuwano plików krajowych, fontów, obrazów referencyjnych, prototypu generatora ani katalogów rezerwowych: ich rola lub przyszłe użycie nie zostały jednoznacznie wykluczone.
