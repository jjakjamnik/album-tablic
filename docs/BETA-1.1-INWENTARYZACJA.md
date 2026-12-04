# Beta 1.1 — inwentaryzacja struktury i plan reorganizacji

Data przeglądu: 04.12.2026  
Gałąź robocza: `refactor/beta-1.1-structure-inventory`  
Punkt odniesienia: `main` / wydanie Beta 1.0  
Rodzaj zmian w tym etapie: wyłącznie dokumentacja; bez zmian w kodzie aplikacji.

## 1. Cel i zasady

Celem Beta 1.1 jest uporządkowanie repozytorium tak, aby nowy programista mógł szybko znaleźć właściwy widok, moduł, dane kraju, zasób lub narzędzie. Nie jest to przebudowa funkcji aplikacji.

Nienaruszalne warunki:
- zachować działanie wszystkich siedmiu stron i ich obecne adresy URL;
- zachować wygląd, kolejność ładowania CSS oraz kolejność skryptów;
- zachować działanie logowania, prywatnych kolekcji, społeczności, wiadomości, skanera, generatora i PWA;
- nie zmieniać danych, tabel, migracji, RLS, Auth ani konfiguracji Supabase;
- nie usuwać plików tylko dlatego, że nie mają oczywistego importu;
- każdą grupę przenosić w osobnym, małym PR;
- po każdej zmianie ścieżek aktualizować wszystkie odwołania i cache PWA;
- `main` pozostaje stabilną bazą Beta 1.0 do czasu zatwierdzenia kolejnych etapów.

## 2. Obraz repozytorium

Repozytorium zawiera 7 stron HTML, 15 arkuszy CSS, moduły JavaScript aplikacji i narzędzia deweloperskie, dane krajów, konfiguracje wyglądu tablic, zasoby graficzne i fonty, materiały referencyjne, konfigurację PWA, dokumentację, testy, workflow GitHub Actions oraz migracje i funkcje Supabase.

### Punkty wejścia — pozostawić obecnie w dotychczasowych ścieżkach

| Plik | Rola | Zależności / uwagi | Decyzja |
|---|---|---|---|
| `index.html` | Okładka, logowanie, rejestracja i odzyskiwanie hasła | Ładuje CSS strony startowej, Auth, motywy, ustawienia konta i listę państw | Zostawić w root |
| `album.html` | Główny prywatny album | Największy punkt integracji: formularz, moduły albumu, dane krajów, renderer tablic, konfiguracje krajów, CSS i efekty papieru | Zostawić w root |
| `friends/index.html` | Społeczność i podgląd kolekcji znajomych | Wspólny renderer tablic, konfiguracje krajów, `community-data.js`, `friends.js` | Zostawić ścieżkę |
| `messages/index.html` | Prywatne wiadomości | Ładuje `messages/messages.js` oraz wspólną warstwę społeczności | Zostawić ścieżkę |
| `help.html` | Pomoc | Osobny arkusz i wspólny silnik motywów | Zostawić w root |
| `scan.html` | Skaner tablic | Auth, motywy, OCR z CDN i `plate-scanner.js` | Zostawić w root |
| `plate-generator-preview.html` | Samodzielny podgląd prototypowego generatora | Osobny CSS i osobny silnik generatora; nie jest rendererem albumu | Zostawić w root |

Nie przenosić na tym etapie HTML do katalogu `pages/`. Zmieniłoby to bazę względnych ścieżek, adresy stron, przekierowania Auth, linki społeczności, skróty PWA i obsługę nawigacji. Zachowanie obecnych URL jest ważniejsze niż kosmetyczne grupowanie HTML.

## 3. CSS — 15 arkuszy

Wszystkie arkusze pozostają na razie w `css/`. Najpierw należy wydzielić ich role i zależności, a dopiero później rozważyć podfoldery.

| Plik | Odpowiedzialność | Decyzja |
|---|---|---|
| `css/base/style.css` | Wspólna baza i główna oprawa aplikacji | Przeniesiono do `css/base/` w Beta 1.1.12 |
| `css/pages/index.css` | Okładka i ekran logowania | Przeniesiono do `css/pages/` w Beta 1.1.9 |
| `css/pages/album.css` | Układ głównego albumu | Przeniesiono do `css/pages/` w Beta 1.1.9 |
| `css/components/paper.css` | Papier, strony i efekty albumu | Przeniesiono do `css/components/` w Beta 1.1.10 |
| `css/components/stickers.css` | Karty kolekcjonerskie i kieszonki | Przeniesiono do `css/components/` w Beta 1.1.10 |
| `css/plates/plates.css` | Bazowa/starsza warstwa tablic i fontów | Przeniesiono do `css/plates/` w Beta 1.1.11; zachować jako warstwę |
| `css/plates/plates-redesign-v2.css` | Warstwa redesignu tablic | Przeniesiono do `css/plates/` w Beta 1.1.11; kolejność nadpisywania ma znaczenie |
| `css/plates/plate-system.css` | Style wspólnego systemu renderowania tablic | Przeniesiono do `css/plates/` w Beta 1.1.11; używany w albumie i społeczności |
| `css/components/account-settings.css` | Modal i ustawienia konta | Przeniesiono do `css/components/` w Beta 1.1.10 |
| `css/base/theme-global.css` | Tokeny i wspólne reguły motywów | Przeniesiono do `css/base/` w Beta 1.1.12 |
| `css/pages/help.css` | Strona pomocy | Przeniesiono do `css/pages/` w Beta 1.1.9 |
| `css/pages/friends.css` | Widok społeczności | Przeniesiono do `css/pages/` w Beta 1.1.9 |
| `css/pages/messages.css` | Widok wiadomości | Przeniesiono do `css/pages/` w Beta 1.1.9 |
| `css/pages/scan.css` | Widok skanera | Przeniesiono do `css/pages/` w Beta 1.1.9 |
| `css/pages/plate-generator-preview.css` | Samodzielny podgląd generatora | Przeniesiono do `css/pages/` w Beta 1.1.9; nadal poza app shell PWA |

**Ważna zależność:** `plates.css`, `plates-redesign-v2.css` i `plate-system.css` nie są trzema przypadkowymi kopiami. Ich selektory częściowo się pokrywają, a kolejność w znacznikach `<link>` wpływa na wygląd. Nie scalać ani nie przenosić ich w ramach zwykłego porządkowania folderów.

## 4. JavaScript — obszary odpowiedzialności

### Konto i wspólne usługi

| Obecny plik | Rola / zależności | Decyzja |
|---|---|---|
| `js/core/auth.js` | Supabase Auth, sesja, ochrona stron, obecność online, przekierowania i udostępnienie `window.albumAuth` | Przeniesiono do `js/core/` w Beta 1.1.3 |
| `js/core/theme.js` | Wspólny resolver motywów; udostępnia `window.applyAlbumTheme` | Przeniesiono do `js/core/` w Beta 1.1.3 |
| `js/account/account-settings.js` | Ustawienia profilu, awatar, kraj, powiadomienia i motyw; korzysta z Auth, motywów i globalnej listy krajów | Przeniesiono do `js/account/` w Beta 1.1.6 |
| `js/shared/global-countries.js` | Globalna lista krajów i funkcje nazw/flag używane w formularzach i ustawieniach | Przeniesiono do `js/shared/` w Beta 1.1.8; ładowany w index i album |
| `js/services/distance.js` | Obliczanie odległości drogowej i zapytania do usługi tras | Przeniesiono do `js/services/` w Beta 1.1.5 |
| `js/community/community-data.js` | Wspólne pobieranie zaakceptowanych relacji i profili znajomych | Przeniesiono do `js/community/` w Beta 1.1.2; ładowany przed logiką znajomych i wiadomości |

### Moduły albumu

| Obecny plik | Rola | Decyzja |
|---|---|---|
| `js/album/script.js` | Koordynator widoku albumu i inicjalizacji | Przeniesiono do `js/album/` w Beta 1.1.7; ważny punkt integracji |
| `js/album/album-form.js` | Pomocnicza obsługa pól formularza | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/album-form-controller.js` | Zdarzenia, walidacja i zapis formularza; współpracuje ze skanerem i zdjęciami | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/album-private-photos.js` | Prywatne zdjęcia kart i przekazanie zdjęcia ze skanera | Przeniesiono do `js/album/` w Beta 1.1.7; zachować globalne punkty integracji |
| `js/album/album-country-lookup.js` | Rozpoznawanie kraju/regionu na podstawie tablic | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/album-storage.js` | Odczyt/zapis kolekcji i obsługa migracji lokalnej | Przeniesiono do `js/album/` w Beta 1.1.7; szczególnie ostrożnie, bez zmiany formatu danych |
| `js/album/album-rarity.js` | Reguły rzadkości i gwiazdek | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/album-editing.js` | Wypełnianie i reset formularza edycji | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/album-collection.js` | Operacje na kolekcji i kontrola duplikatów | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/album-search.js` | Wyszukiwanie i filtrowanie kolekcji | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/album-cards.js` | Budowanie kart kolekcjonerskich | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/album-stats.js` | Statystyki kolekcji | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/album-navigation.js` | Spis treści, paginacja i nawigacja | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/album-renderer.js` | Renderowanie stron albumu i kieszonek | Przeniesiono do `js/album/` w Beta 1.1.7 |
| `js/album/paper.js` | Efekty i animacja przewracania stron | Przeniesiono do `js/album/` w Beta 1.1.7 |

Moduły albumu są ładowane klasycznymi znacznikami skryptów i współpracują przez globalny zakres strony. Nie wolno zamieniać ich automatycznie na moduły ES ani zmieniać kolejności ładowania przy okazji przenosin.

### Społeczność, wiadomości i skaner

| Obecny plik | Rola | Decyzja |
|---|---|---|
| `js/community/friends.js` | Zaproszenia, lista znajomych i podgląd kolekcji | Przeniesiono do `js/community/` w Beta 1.1.2 |
| `messages/messages.js` | Logika wiadomości prywatnych | Kandydat do `js/community/` lub `js/messages/`; obecna ścieżka jest jawnie wpisana do cache PWA |
| `js/scanner/plate-scanner.js` | Kamera, zdjęcia, OCR i przekazanie wyniku do albumu | Przeniesiono do `js/scanner/` w Beta 1.1.4 |

### Dwa osobne systemy tablic

| Obszar | Pliki | Rola | Decyzja |
|---|---|---|---|
| Renderer albumu | `js/plate-system/registry.js`, `renderer.js`, `countries/*/plate.js` | Rejestr, konfiguracje wyglądu i wspólny renderer kart w albumie oraz społeczności | Zachować jako jeden obszar; kandydat do `js/plates/system/` |
| Generator prototypowy | `js/plate-generator/engine.js`, `glyphs-pl.js`, `countries/pl.js` | Niezależny silnik używany przez `plate-generator-preview.html` | Zachować osobno; kandydat do `js/plates/generator/` |

Nie scalać generatora z rendererem albumu. To dwa różne zastosowania i dwa niezależne zestawy zależności.

## 5. Dane krajów i zasoby

| Obecna lokalizacja | Rola | Zależności / decyzja |
|---|---|---|
| `js/country-data/*.js` | Dane rozpoznawania tablic państw, regionów i departamentów | Przeniesione w etapie Beta 1.1.1; są jawnie ładowane z `album.html`. Zachować kolejność skryptów i wpisy cache PWA |
| `assets/fonts/` | Fonty tablicowe i kroje używane przez CSS/renderery | Przeniesiono z `fonts/` do `assets/fonts/` w Beta 1.1.13; zachować oryginalne pliki |
| `assets/plates/eu-stars.svg`, `assets/plates/pl-mark.svg` | Oznaczenia wykorzystywane przez system tablic | Przeniesiono do `assets/plates/` w Beta 1.1.14; referencje CSS i cache PWA zaktualizowane |
| `assets/plates/tablice_europejskie_szczegoly (1).txt` | Czytelna specyfikacja dla człowieka | Zachować jako źródło dokumentacyjne |
| `assets/plates/tablice_europejskie_szczegoly_v2.json` | Ustrukturyzowane dane 52 kodów | Zachować; nie jest duplikatem pliku TXT |
| `assets/plates/backgrounds/`, `assets/plates/fonts/`, `assets/plates/templates/` | Katalogi przygotowane na przyszłe zasoby; zawierają README | Zachować, nie usuwać pustych katalogów |
| `assets/reference-plates/*` | Oryginalne wzory referencyjne i katalogi krajów | Przeniesiono do `assets/reference-plates/` w Beta 1.1.15; zachować oryginały |
| `icons/*` | Ikony aplikacji i powiadomień | Zachować w katalogu głównym; ścieżki publiczne używane przez manifest, HTML, Service Worker i Supabase Edge Function |
| `sounds/` | Rezerwowy katalog audio z podziałem na efekty i muzykę | Zachować w katalogu głównym; brak plików runtime nie oznacza zbędności |
| `friends/README.md`, `assets/plates/README.md`, `js/plate-system/README.md` | Dokumentacja odpowiednich obszarów | Zachować i aktualizować po każdej zmianie struktury |

Zdjęcia w `assets/reference-plates/` służą do analizy wzorów, a nie do bezpośredniego renderowania kart. Przed publikacją nowych fotografii należy zasłonić rzeczywiste numery pojazdów lub użyć materiału, do którego projekt ma prawa.

## 6. PWA, publikacja i ścieżki krytyczne

### `manifest.json`
- `start_url` wskazuje `./index.html`.
- `scope` wskazuje `./`.
- Ikona aplikacji znajduje się w `./icons/app-icon.jpg`.
- Skrót PWA prowadzi do `./album.html`.
- Zmiana położenia stron lub ikon wymaga aktualizacji manifestu i testu instalacji.

### `sw.js`
- Aktualna nazwa cache w punkcie odniesienia Beta 1.0: `album-tablic-v16.14-beta-footer-badge`.
- `APP_SHELL_FILES` zawiera jawne ścieżki stron, CSS, JS, konfiguracji tablic, danych krajów i ikon.
- `messages/messages.js` jest wymieniony jawnie w cache.
- Katalog generatora podglądowego nie jest obecnie częścią app shell. Nie dodawać go automatycznie bez decyzji, czy narzędzie ma działać offline.
- Wpis dla `js/country-data/turcja.js` zawiera query string wersji. Należy zachować semantykę cache-bustingu podczas zmian.
- Worker obsługuje cache-first w trybie offline po nieudanym żądaniu sieciowym, nawigację awaryjną do `index.html` oraz powiadomienia push i kliknięcia powiadomień.

Każde przeniesienie pliku używanego przez aplikację wymaga jednoczesnego sprawdzenia: HTML `src/href`, CSS `url()`, odwołań JS, `manifest.json`, `APP_SHELL_FILES`, linków wewnętrznych, przekierowań i dokumentacji. Po zmianie ścieżek należy podnieść `CACHE_NAME`.

## 7. Supabase i granice zmian

| Lokalizacja | Rola | Decyzja |
|---|---|---|
| `supabase/migrations/` | Historia zmian schematu i polityk | Zostawić bez zmian |
| `supabase/functions/send-push/` | Funkcja powiadomień push | Zostawić bez zmian |
| `js/core/auth.js`, `js/album/album-storage.js`, `js/account/account-settings.js`, `js/community/community-data.js`, `js/community/friends.js`, `messages/messages.js` | Klient aplikacji korzystający z Auth, tabel, Storage i Functions | Przenosiny ścieżek są dopuszczalne; zmiany logiki danych wymagają osobnego zakresu i testów |

W Beta 1.1 nie wykonujemy zmian danych ani konfiguracji Supabase. Nie zmieniamy nazw tabel, kolumn, polityk RLS, bucketów, endpointów, migracji ani sposobu przypisywania rekordów do użytkowników.

## 8. Narzędzia deweloperskie i dokumentacja

| Lokalizacja | Rola | Decyzja |
|---|---|---|
| `.github/workflows/project-audit.yml` | Uruchamia audyt statyczny i testy w PR/push do main | Zostawić |
| `scripts/README.md` | Instrukcja uruchamiania audytu i testów | Zostawić; punkt wejścia dla osób rozwijających projekt |
| `scripts/audit-project.mjs` | Kontrola lokalnych odwołań HTML/CSS, składni JS, stylów inline, cache PWA, manifestu i tokenów | Zostawić; rozważyć rozszerzenie kontroli dynamicznych zależności |
| `scripts/community-data.test.js` | Testy wspólnych helperów społeczności | Zostawić |
| `scripts/plate-number-config.test.js` | Testy konfiguracji typografii tablic | Zostawić |
| `docs/BETA-1.0-AUDYT.md` | Historia audytu wydania Beta 1.0 | Zachować jako raport historyczny |
| `map.txt` | Skrócona mapa projektu | Aktualizować razem z każdą zmianą struktury |
| `README.md` | Wprowadzenie i podstawowe informacje | Zachować, dodać link do tej inwentaryzacji |

## 9. Zalecana struktura docelowa

Proponowany układ jest celem etapowym, a nie instrukcją do jednorazowego przeniesienia wszystkiego:

```text
/
├── index.html
├── album.html
├── help.html
├── scan.html
├── plate-generator-preview.html
├── manifest.json
├── sw.js
├── friends/
│   ├── index.html
│   └── README.md
├── messages/
│   ├── index.html
│   └── messages.js
├── css/
│   ├── core/
│   ├── components/
│   ├── pages/
│   └── plates/
├── js/
│   ├── core/
│   ├── account/
│   ├── album/
│   ├── community/
│   ├── scanner/
│   ├── services/
│   ├── country-data/
│   └── plates/
│       ├── system/
│       └── generator/
├── assets/
│   ├── fonts/
│   ├── icons/
│   ├── plates/
│   ├── assets/reference-plates/
│   └── sounds/
├── supabase/
├── scripts/
├── docs/
└── README.md
```

Uwagi do docelowego układu:
- `friends/` i `messages/` pozostają na dotychczasowych ścieżkach, ponieważ są częścią URL aplikacji.
- Pliki wejściowe HTML, manifest i Service Worker pozostają w root.
- Wspólny system tablic i generator pozostają rozdzielone.
- `assets/` jest możliwym docelowym miejscem dla zasobów statycznych, ale przenosiny fontów, ikon i oznaczeń tablic muszą uwzględnić CSS, manifest i worker.
- Dane krajów zostały przeniesione w etapie Beta 1.1.1; znaczniki skryptów w `album.html` i wpisy `APP_SHELL_FILES` wskazują teraz `js/country-data/`.
- Nie tworzyć nowych warstw katalogów wyłącznie dla estetyki, jeżeli utrudni to znalezienie plików.

## 10. Kolejność bezpiecznych etapów

1. **Dokumentacja i mapa** — ta inwentaryzacja, korekta nieaktualnych informacji i ustalenie docelowych granic katalogów. Bez zmian runtime.
2. **Narzędzia i dokumentacja** — uporządkowanie opisów, bez przenoszenia aktywnych plików aplikacji.
3. **Zasoby statyczne** — ewentualne przenosiny fontów/ikon/oznaczeń w osobnych grupach; aktualizacja CSS, manifestu, HTML i workera.
4. **Dane krajów — zakończone** — 20 skryptów i README przeniesiono do `js/country-data/`; zaktualizowano `album.html`, `sw.js` i dokumentację.
5. **Moduły JavaScript** — społeczność w `js/community/` (Beta 1.1.2), rdzeń w `js/core/` (Beta 1.1.3), skaner w `js/scanner/` (Beta 1.1.4), odległość w `js/services/` (Beta 1.1.5), ustawienia konta w `js/account/` (Beta 1.1.6), a 15 modułów albumu w `js/album/` (Beta 1.1.7) oraz globalną listę państw w `js/shared/` (Beta 1.1.8). Kolejne grupy przenosić oddzielnie, zachowując kolejność klasycznych skryptów i globalne punkty integracji.
6. **CSS** — dopiero po ustaleniu ostatecznych granic; aktualizacja ścieżek fontów/obrazów i linków w HTML. Nie łączyć automatycznie trzech warstw tablic.
7. **Końcowy audyt** — kontrola statyczna, testy Node, wszystkie lokalne ścieżki, PWA, GitHub Pages oraz ręczne sprawdzenie wyglądu i działania przez właściciela aplikacji.

Każdy etap ma osobny PR, ograniczony diff i czytelny opis ryzyka. Jeżeli kontrola wykryje regresję albo niejednoznaczną zależność, etap należy cofnąć lub rozbić na mniejsze części, a nie obchodzić test.

## 11. Znane rozbieżności i punkty do dalszej weryfikacji

- W poprzedniej wersji `map.txt` występowała nieaktualna wersja cache v16.12; została skorygowana do v16.14, a po migracji danych krajowych worker używa `album-tablic-v16.15-beta11-country-data`.
- `plate-generator-preview.html` i jego zasoby nie są w `APP_SHELL_FILES`. To może być zamierzone, ponieważ jest to samodzielny podgląd, a nie główna ścieżka użytkownika.
- W `sw.js` znajduje się wersjonowany wpis `js/country-data/turcja.js?v=20261126`; nie usuwać query string bez sprawdzenia cache i aktualizacji.
- Część konfiguracji tablic jest ładowana jawnie z HTML, nie przez importy JS. Sam brak `import` nie świadczy o nieużywaniu pliku.
- Fonty są zależnościami arkuszy CSS; należy je prześledzić przez `url()` przed przenoszeniem.
- Katalogi `sounds/`, `assets/plates/backgrounds/`, `assets/plates/fonts/`, `assets/plates/templates/` i katalogi referencyjne z `.gitkeep` są rezerwami/strukturą materiałów, nie potwierdzonymi śmieciami.
- Audyt statyczny sprawdza istniejące odwołania HTML/CSS, składnię skryptów i wpisy app shell, ale nie jest pełnym testem dynamicznego działania przeglądarki. Nie zastępuje testu PWA, Auth, społeczności ani wizualnego.

## 12. Kryterium zakończenia Beta 1.1

Beta 1.1 można uznać za uporządkowaną dopiero wtedy, gdy:
- każdy aktywny plik ma jednoznaczne miejsce i opisaną odpowiedzialność;
- nie ma niepotrzebnych kopii ani osieroconych plików potwierdzonych analizą zależności;
- wszystkie ścieżki i kolejność ładowania są poprawne;
- Service Worker i manifest wskazują właściwe zasoby;
- audyt statyczny i testy przechodzą;
- wdrożenie GitHub Pages jest zielone;
- właściciel potwierdzi ręcznie działanie kluczowych widoków i wygląd aplikacji.

**Status:** Beta 1.1.1 — dane krajowe (`js/country-data/`); Beta 1.1.2 — społeczność (`js/community/`); Beta 1.1.3 — rdzeń Auth i motywów (`js/core/`); Beta 1.1.4 — skaner (`js/scanner/`); Beta 1.1.5 — odległość (`js/services/`); Beta 1.1.6 — ustawienia konta (`js/account/`); Beta 1.1.7 — 15 modułów albumu (`js/album/`); Beta 1.1.8 — wspólna lista państw (`js/shared/`); Beta 1.1.9 — siedem arkuszy widoków (`css/pages/`); Beta 1.1.10 — trzy arkusze komponentów (`css/components/`); Beta 1.1.11 — trzy warstwy tablic (`css/plates/`) z aktualizacją ścieżek fontów i SVG; Beta 1.1.12 — dwa arkusze bazowe i motywów (`css/base/`); Beta 1.1.13 — fonty aplikacji (`assets/fonts/`) z aktualizacją ścieżek `@font-face`; Beta 1.1.14 — zasoby i specyfikacje tablic (`assets/plates/`) z aktualizacją SVG i cache; Beta 1.1.15 — zdjęcia referencyjne (`assets/reference-plates/`) bez zmian zawartości. Żaden z tych etapów nie usuwał logiki aplikacji.


## 13. Rejestr śledzonych plików — dokładne ścieżki

Migawka drzewa Git z 04.12.2026: 169 śledzonych plików, drzewo kompletne (API nie zgłosiło obcięcia wyników). Poniższe zestawienie doprecyzowuje grupy z poprzednich sekcji. Decyzja „zostawić” oznacza zachować obecny plik i rolę; „przenieść później” oznacza wyłącznie kandydaturę po aktualizacji wszystkich zależności; nie ma tu potwierdzonego pliku do usunięcia.

### Root i dokumentacja

| Ścieżka | Rola | Decyzja |
|---|---|---|
| `README.md` | Wprowadzenie, historia wersji, publikacja | Zostawić w root |
| `map.txt` | Skrócona mapa modułów i ścieżek | Zostawić w root; aktualizować po zmianach |
| `index.html` | Okładka / Auth | Zostawić w root |
| `album.html` | Główny album | Zostawić w root |
| `help.html` | Pomoc | Zostawić w root |
| `scan.html` | Skaner | Zostawić w root |
| `plate-generator-preview.html` | Podgląd generatora | Zostawić w root |
| `manifest.json` | Manifest PWA | Zostawić w root |
| `sw.js` | Service Worker | Zostawić w root |
| `docs/BETA-1.0-AUDYT.md` | Raport zamknięcia Beta 1.0 | Zostawić jako historię |
| `docs/BETA-1.1-INWENTARYZACJA.md` | Ten rejestr i plan reorganizacji | Zostawić; dokument nadrzędny |

### Dane krajowe — `js/country-data/`

Wszystkie poniższe pliki są klasycznymi skryptami danych, a nie niezależnymi stronami. Od etapu Beta 1.1.1 znajdują się w `js/country-data/` i są jawnie ładowane z `album.html`, dlatego ich ścieżki są częścią kontraktu runtime.

| Ścieżka | Rola | Decyzja |
|---|---|---|
| `js/country-data/README.md` | Zasady przechowywania baz krajowych i zdjęć | Zostawić; aktualizować przy migracji |
| `js/country-data/austria.js` | Kody austriackich tablic | Zostawić w `js/country-data/` |
| `js/country-data/bialorus.js` | Kody białoruskie | Zostawić w `js/country-data/` |
| `js/country-data/bulgaria.js` | Kody bułgarskie | Zostawić w `js/country-data/` |
| `js/country-data/chorwacja.js` | Kody chorwackie | Zostawić w `js/country-data/` |
| `js/country-data/czarnogora.js` | Kody czarnogórskie | Zostawić w `js/country-data/` |
| `js/country-data/czechy.js` | Kody czeskie | Zostawić w `js/country-data/` |
| `js/country-data/francja.js` | Kody departamentów Francji | Zostawić w `js/country-data/` |
| `js/country-data/grecja.js` | Kody greckie | Zostawić w `js/country-data/` |
| `js/country-data/irlandia.js` | Kody irlandzkie | Zostawić w `js/country-data/` |
| `js/country-data/niemcy.js` | Kody niemieckie | Zostawić w `js/country-data/` |
| `js/country-data/polska.js` | Kody polskie | Zostawić w `js/country-data/` |
| `js/country-data/rumunia.js` | Kody rumuńskie | Zostawić w `js/country-data/` |
| `js/country-data/serbia.js` | Kody serbskie | Zostawić w `js/country-data/` |
| `js/country-data/slowacja.js` | Kody słowackie i dodatkowe reguły gwiazdek | Zostawić w `js/country-data/` |
| `js/country-data/slowenia.js` | Kody słoweńskie | Zostawić w `js/country-data/` |
| `js/country-data/szwajcaria.js` | Kody szwajcarskie | Zostawić w `js/country-data/` |
| `js/country-data/turcja.js` | Kody tureckie | Zostawić w `js/country-data/`; zachować wersjonowane odwołanie |
| `js/country-data/ukraina.js` | Kody ukraińskie | Zostawić w `js/country-data/` |
| `js/country-data/uzbekistan.js` | Kody uzbeckie i funkcja rozpoznawania miasta | Zostawić w `js/country-data/` |
| `js/country-data/wielkabrytania.js` | Kody brytyjskie | Zostawić w `js/country-data/` |

### CSS — warstwy i style stron oraz komponentów

Wszystkie 15 plików pozostaje obecnie w jednym katalogu. Podział na podfoldery można wykonać dopiero po zamrożeniu i zapisaniu kolejności ładowania na każdej stronie.

- `css/components/account-settings.css` — ustawienia konta; przeniesiono do `css/components/` w Beta 1.1.10.
- `css/pages/album.css` — układ albumu; przeniesiono do `css/pages/` w Beta 1.1.9.
- `css/pages/friends.css` — społeczność; przeniesiono do `css/pages/` w Beta 1.1.9.
- `css/pages/help.css` — pomoc; przeniesiono do `css/pages/` w Beta 1.1.9.
- `css/pages/index.css` — okładka i logowanie; przeniesiono do `css/pages/` w Beta 1.1.9.
- `css/pages/messages.css` — wiadomości; przeniesiono do `css/pages/` w Beta 1.1.9.
- `css/components/paper.css` — papier i animacja stron; przeniesiono do `css/components/` w Beta 1.1.10.
- `css/pages/plate-generator-preview.css` — generator preview; przeniesiono do `css/pages/` w Beta 1.1.9; nadal poza app shell PWA.
- `css/plates/plate-system.css` — system tablic; przeniesiono do `css/plates/` w Beta 1.1.11.
- `css/plates/README.md` — opis warstw, kaskady i względnych ścieżek zasobów.
- `css/plates/plates-redesign-v2.css` — redesign tablic; przeniesiono do `css/plates/` w Beta 1.1.11; zachować jako warstwę.
- `css/plates/plates.css` — baza tablic; przeniesiono do `css/plates/` w Beta 1.1.11; zachować jako warstwę.
- `css/pages/scan.css` — skaner; przeniesiono do `css/pages/` w Beta 1.1.9.
- `css/components/stickers.css` — karty i kieszonki; przeniesiono do `css/components/` w Beta 1.1.10.
- `css/base/style.css` — wspólna baza; przeniesiono do `css/base/` w Beta 1.1.12.
- `css/base/theme-global.css` — tokeny i motywy; przeniesiono do `css/base/` w Beta 1.1.12.
- `css/base/README.md` — opis wspólnych arkuszy bazowych i motywów.

### JavaScript — moduły pogrupowane w katalogach

- `js/account/account-settings.js` — profil, awatar, preferencje i powiadomienia; przeniesiono do `account/` w Beta 1.1.6.
- `js/account/README.md` — opis modułu ustawień konta.
- `js/album/album-cards.js` — budowanie kart; przeniesiono do `album/` w Beta 1.1.7.
- `js/album/album-collection.js` — operacje kolekcji i duplikaty; kandydat: `album/`.
- `js/album/album-country-lookup.js` — rozpoznawanie kraju/regionu; kandydat: `album/`.
- `js/album/album-editing.js` — edycja formularza; kandydat: `album/`.
- `js/album/album-form-controller.js` — kontroler formularza; kandydat: `album/`.
- `js/album/album-form.js` — pola formularza; kandydat: `album/`.
- `js/album/album-navigation.js` — nawigacja; kandydat: `album/`.
- `js/album/album-private-photos.js` — prywatne zdjęcia i integracja skanera; kandydat: `album/`.
- `js/album/album-rarity.js` — reguły rzadkości; kandydat: `album/`.
- `js/album/album-renderer.js` — render stron albumu; kandydat: `album/`.
- `js/album/album-search.js` — wyszukiwarka; kandydat: `album/`.
- `js/album/album-stats.js` — statystyki; kandydat: `album/`.
- `js/album/album-storage.js` — zapis/odczyt kolekcji i migracja lokalna; przeniesiono do `album/` w Beta 1.1.7; szczególnie chronić.
- `js/core/auth.js` — Auth i ochrona sesji; przeniesiono do `core/` w Beta 1.1.3.
- `js/community/community-data.js` — wspólne dane relacji i profili; kandydat: `community/`.
- `js/services/distance.js` — obliczanie tras; przeniesiono do `services/` w Beta 1.1.5.
- `js/services/README.md` — opis usług i modułu odległości.
- `js/community/friends.js` — logika społeczności; kandydat: `community/`.
- `js/shared/global-countries.js` — globalne nazwy/flagowanie krajów; przeniesiono do `shared/` w Beta 1.1.8.
- `js/shared/README.md` — opis wspólnych danych i kolejności ładowania.
- `js/album/paper.js` — efekty przewracania stron; przeniesiono do `album/` w Beta 1.1.7.
- `js/scanner/plate-scanner.js` — kamera i OCR; przeniesiono do `scanner/` w Beta 1.1.4.
- `js/scanner/README.md` — opis skanera i kontraktu przekazania zdjęcia.
- `js/album/script.js` — koordynator albumu; przeniesiono do `album/` w Beta 1.1.7.
- `js/core/theme.js` — silnik motywów; przeniesiono do `core/` w Beta 1.1.3.

### System tablic — konfiguracje krajów

- `js/plate-system/README.md` — opis architektury systemu; zostawić.
- `js/plate-system/registry.js` — rejestr; zostawić w tym samym obszarze co renderer.
- `js/plate-system/renderer.js` — renderer współdzielony przez album i społeczność; zostawić w tym samym obszarze co rejestr.
- `js/plate-system/countries/ch/plate.js` — konfiguracja Szwajcarii.
- `js/plate-system/countries/fr/plate.js` — konfiguracja Francji.
- `js/plate-system/countries/gb/plate.js` — konfiguracja Wielkiej Brytanii.
- `js/plate-system/countries/hu/plate.js` — konfiguracja Węgier.
- `js/plate-system/countries/it/plate.js` — konfiguracja Włoch.
- `js/plate-system/countries/md/plate.js` — konfiguracja Mołdawii.
- `js/plate-system/countries/mt/plate.js` — konfiguracja Malty.
- `js/plate-system/countries/no/plate.js` — konfiguracja Norwegii.
- `js/plate-system/countries/pl/plate.js` — konfiguracja Polski.
- `js/plate-system/countries/tr/plate.js` — konfiguracja Turcji.
- `js/plate-system/countries/ua/plate.js` — konfiguracja Ukrainy.
- `js/plate-system/countries/uz/plate.js` — konfiguracja Uzbekistanu.

Wszystkie 12 plików konfiguracji krajów jest ładowanych jawnie przez strony używające renderera. Nie przenosić ich niezależnie od rejestru, renderera, znaczników skryptów w HTML i app shell.

### Generator prototypowy

- `js/plate-generator/engine.js` — niezależny silnik SVG; zostawić w obszarze generatora.
- `js/plate-generator/glyphs-pl.js` — polskie wektorowe glify znaków; zostawić przy silniku.
- `js/plate-generator/countries/pl.js` — szablon Polski; zostawić przy silniku.

### Moduły społeczności oraz strony wiadomości

- `friends/index.html` — aktywna strona; nie przenosić.
- `friends/README.md` — dokumentacja społeczności; zostawić.
- `messages/index.html` — aktywna strona wiadomości; nie przenosić.
- `messages/README.md` — opis strony, kolejności skryptów i granic bezpieczeństwa; zostawić.
- `messages/messages.js` — logika wiadomości; obecna ścieżka jest używana w HTML i cache PWA. Kandydat do późniejszego wspólnego katalogu społeczności, ale tylko z aktualizacją obu referencji.

### Fonty i ikony

Fonty w `assets/fonts/` — zachować wszystkie, ponieważ użycie odbywa się przez CSS i konfiguracje renderera:
- `assets/fonts/CzechLicensePlate.ttf`
- `assets/fonts/DIN1451.ttf`
- `assets/fonts/FE-Schrift.TTF`
- `assets/fonts/KeepCalm.ttf`
- `assets/fonts/Kenteken.ttf`
- `assets/fonts/Motor4F.ttf`
- `assets/fonts/Tratex.TTF`
- `assets/fonts/fontsme.com.url` — plik pomocniczy/odnośnik źródłowy, nie font runtime; zachować do weryfikacji pochodzenia/licencji.

Ikony w `icons/`:
- `icons/app-icon.jpg` — ikona PWA i aplikacji; manifest oraz Service Worker.
- `icons/notification-book.png` — ikona/badge powiadomień; Service Worker.
- `icons/notification-book.svg` — wektorowy wariant ikony; nie zakładać użycia runtime bez dalszej kontroli referencji.

### Zasoby systemu tablic

- `assets/plates/README.md` — dokumentacja.
- `assets/plates/eu-stars.svg` — gwiazdy UE; zachować.
- `assets/plates/pl-mark.svg` — oznaczenie Polski; zachować.
- `assets/plates/tablice_europejskie_szczegoly (1).txt` — opisowa specyfikacja; zachować.
- `assets/plates/tablice_europejskie_szczegoly_v2.json` — strukturalna specyfikacja 52 kodów; zachować.
- `assets/plates/backgrounds/README.md`, `assets/plates/fonts/README.md`, `assets/plates/templates/README.md` — dokumentacja rezerwowych katalogów; zachować.

### Materiały referencyjne

Pliki obrazów zachować w oryginalnych nazwach i bez modyfikacji:
- `assets/reference-plates/AT.webp`
- `assets/reference-plates/BE.webp`
- `assets/reference-plates/BY.webp`
- `assets/reference-plates/CH.webp`
- `assets/reference-plates/CZ.webp`
- `assets/reference-plates/DE.webp`
- `assets/reference-plates/DK.webp`
- `assets/reference-plates/ES.webp`
- `assets/reference-plates/F.webp`
- `assets/reference-plates/GB.webp`
- `assets/reference-plates/IRL.webp`
- `assets/reference-plates/IT.jpg`
- `assets/reference-plates/LT.webp`
- `assets/reference-plates/LU.webp`
- `assets/reference-plates/LV.webp`
- `assets/reference-plates/MD.webp`
- `assets/reference-plates/NL.webp`
- `assets/reference-plates/NO.webp`
- `assets/reference-plates/PL.webp`
- `assets/reference-plates/S.webp`
- `assets/reference-plates/SK.webp`
- `assets/reference-plates/TR.jpg`
- `assets/reference-plates/UA.webp`
- `assets/reference-plates/UZ.webp`
- `assets/reference-plates/INDEX.md`, `assets/reference-plates/README.md` — indeks i zasady.

Znaczniki `.gitkeep` w katalogach `AT/`, `BE/`, `CH/`, `CZ/`, `DK/`, `DE/`, `ES/`, `FI/`, `FR/`, `GB/`, `IT/`, `LU/`, `NL/`, `NO/`, `PL/`, `SE/`, `SK/` i `pozostale/` utrzymują przygotowane foldery na przyszłe wzory. Zachować; nie są martwymi plikami aplikacji.

### Dźwięki

- `sounds/README.md` — opis podkatalogów i zasad dodawania audio.
- `sounds/effects/README.md` — rezerwowy katalog efektów.
- `sounds/music/README.md` — rezerwowy katalog muzyki.

Oba pliki są dokumentacją planowanej struktury, nie aktywnymi plikami runtime. Zachować.

### Narzędzia i testy

- `scripts/README.md` — instrukcja uruchamiania audytu i testów; zostawić.
- `.github/workflows/project-audit.yml` — workflow CI; zostawić.
- `scripts/audit-project.mjs` — audyt statyczny; zostawić.
- `scripts/community-data.test.js` — testy helperów społeczności; zostawić.
- `scripts/plate-number-config.test.js` — testy konfiguracji tablic; zostawić.

### Supabase

- `supabase/functions/send-push/index.ts` — funkcja wysyłania powiadomień; zostawić w obecnej ścieżce.
- `supabase/migrations/20261130142000_community_friend_connections_v1.sql` — migracja relacji znajomych; historia, nie przenosić ani nie edytować.
- `supabase/migrations/20261130142139_restrict_friend_connection_updates.sql` — ograniczenia aktualizacji relacji; historia, nie przenosić ani nie edytować.
- `supabase/migrations/20261130165000_private_card_photos_all_cards.sql` — prywatne zdjęcia kart; historia, nie przenosić ani nie edytować.
- `supabase/migrations/20261130180000_web_push_subscriptions.sql` — subskrypcje push; historia, nie przenosić ani nie edytować.
- `supabase/migrations/20261130211000_grant_friend_connections_service_role_read.sql` — dostęp funkcji serwerowej do relacji; historia, nie przenosić ani nie edytować.
- `supabase/migrations/20261130223000_create_private_friend_messages.sql` — prywatne wiadomości; historia, nie przenosić ani nie edytować.
- `supabase/migrations/20261201120000_fix_friend_messages_rls_policies.sql` — poprawki RLS wiadomości; historia, nie przenosić ani nie edytować.

### Korekta zakresu

W aktualnym drzewie znajduje się **7 migracji Supabase** (nie 6, jak podano w jednej z wcześniejszych roboczych notatek). README baz krajowych przeniesiono razem ze skryptami do `js/country-data/README.md`. Rejestr powyżej opiera się na rzeczywistym, kompletnym drzewie Git z 04.12.2026.
