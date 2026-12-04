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
| `style.css` | Wspólna baza i główna oprawa aplikacji | Zostawić jako wspólną bazę |
| `index.css` | Okładka i ekran logowania | Zostawić; kandydat do `css/pages/` w późniejszym etapie |
| `album.css` | Układ głównego albumu | Zostawić; kandydat do `css/pages/` |
| `paper.css` | Papier, strony i efekty albumu | Zostawić; kandydat do `css/components/` |
| `stickers.css` | Karty kolekcjonerskie i kieszonki | Zostawić; kandydat do `css/components/` |
| `plates.css` | Bazowa/starsza warstwa tablic i fontów | Zachować; nie usuwać bez migracji i testów wizualnych |
| `plates-redesign-v2.css` | Warstwa redesignu tablic | Zachować; kolejność nadpisywania ma znaczenie |
| `plate-system.css` | Style wspólnego systemu renderowania tablic | Zachować; używany w albumie i społeczności |
| `account-settings.css` | Modal i ustawienia konta | Zostawić; kandydat do `css/components/` |
| `theme-global.css` | Tokeny i wspólne reguły motywów | Zostawić jako wspólny arkusz |
| `help.css` | Strona pomocy | Zostawić; kandydat do `css/pages/` |
| `friends.css` | Widok społeczności | Zostawić; kandydat do `css/pages/` |
| `messages.css` | Widok wiadomości | Zostawić; kandydat do `css/pages/` |
| `scan.css` | Widok skanera | Zostawić; kandydat do `css/pages/` |
| `plate-generator-preview.css` | Samodzielny podgląd generatora | Zostawić; kandydat do `css/pages/` lub osobnego obszaru generatora |

**Ważna zależność:** `plates.css`, `plates-redesign-v2.css` i `plate-system.css` nie są trzema przypadkowymi kopiami. Ich selektory częściowo się pokrywają, a kolejność w znacznikach `<link>` wpływa na wygląd. Nie scalać ani nie przenosić ich w ramach zwykłego porządkowania folderów.

## 4. JavaScript — obszary odpowiedzialności

### Konto i wspólne usługi

| Obecny plik | Rola / zależności | Decyzja |
|---|---|---|
| `js/auth.js` | Supabase Auth, sesja, ochrona stron, obecność online, przekierowania i udostępnienie `window.albumAuth` | Kandydat do `js/core/`; przenosić dopiero po aktualizacji wszystkich stron |
| `js/theme.js` | Wspólny resolver motywów; udostępnia `window.applyAlbumTheme` | Kandydat do `js/core/` |
| `js/account-settings.js` | Ustawienia profilu, awatar, kraj, powiadomienia i motyw; korzysta z Auth, motywów i globalnej listy krajów | Kandydat do `js/account/` |
| `js/global-countries.js` | Globalna lista krajów i funkcje nazw/flag używane w formularzach i ustawieniach | Kandydat do `js/data/` lub `js/shared/`; wymaga sprawdzenia wszystkich globalnych wywołań |
| `js/distance.js` | Obliczanie odległości drogowej i zapytania do usługi tras | Kandydat do `js/services/` |
| `js/community-data.js` | Wspólne pobieranie zaakceptowanych relacji i profili znajomych | Kandydat do `js/community/` lub `js/shared/`; ładowany przed logiką społeczności i wiadomości |

### Moduły albumu

| Obecny plik | Rola | Decyzja |
|---|---|---|
| `js/script.js` | Koordynator widoku albumu i inicjalizacji | Kandydat do `js/album/`; ważny punkt integracji |
| `js/album-form.js` | Pomocnicza obsługa pól formularza | Kandydat do `js/album/` |
| `js/album-form-controller.js` | Zdarzenia, walidacja i zapis formularza; współpracuje ze skanerem i zdjęciami | Kandydat do `js/album/` |
| `js/album-private-photos.js` | Prywatne zdjęcia kart i przekazanie zdjęcia ze skanera | Kandydat do `js/album/` lub `js/services/`; zachować globalne punkty integracji |
| `js/album-country-lookup.js` | Rozpoznawanie kraju/regionu na podstawie tablic | Kandydat do `js/album/` |
| `js/album-storage.js` | Odczyt/zapis kolekcji i obsługa migracji lokalnej | Kandydat do `js/album/`; szczególnie ostrożnie, bez zmiany formatu danych |
| `js/album-rarity.js` | Reguły rzadkości i gwiazdek | Kandydat do `js/album/` |
| `js/album-editing.js` | Wypełnianie i reset formularza edycji | Kandydat do `js/album/` |
| `js/album-collection.js` | Operacje na kolekcji i kontrola duplikatów | Kandydat do `js/album/` |
| `js/album-search.js` | Wyszukiwanie i filtrowanie kolekcji | Kandydat do `js/album/` |
| `js/album-cards.js` | Budowanie kart kolekcjonerskich | Kandydat do `js/album/` |
| `js/album-stats.js` | Statystyki kolekcji | Kandydat do `js/album/` |
| `js/album-navigation.js` | Spis treści, paginacja i nawigacja | Kandydat do `js/album/` |
| `js/album-renderer.js` | Renderowanie stron albumu i kieszonek | Kandydat do `js/album/` |
| `js/paper.js` | Efekty i animacja przewracania stron | Kandydat do `js/album/` lub `js/effects/` |

Moduły albumu są ładowane klasycznymi znacznikami skryptów i współpracują przez globalny zakres strony. Nie wolno zamieniać ich automatycznie na moduły ES ani zmieniać kolejności ładowania przy okazji przenosin.

### Społeczność, wiadomości i skaner

| Obecny plik | Rola | Decyzja |
|---|---|---|
| `js/friends.js` | Zaproszenia, lista znajomych i podgląd kolekcji | Kandydat do `js/community/` |
| `messages/messages.js` | Logika wiadomości prywatnych | Kandydat do `js/community/` lub `js/messages/`; obecna ścieżka jest jawnie wpisana do cache PWA |
| `js/plate-scanner.js` | Kamera, zdjęcia, OCR i przekazanie wyniku do albumu | Kandydat do `js/scanner/` |

### Dwa osobne systemy tablic

| Obszar | Pliki | Rola | Decyzja |
|---|---|---|---|
| Renderer albumu | `js/plate-system/registry.js`, `renderer.js`, `countries/*/plate.js` | Rejestr, konfiguracje wyglądu i wspólny renderer kart w albumie oraz społeczności | Zachować jako jeden obszar; kandydat do `js/plates/system/` |
| Generator prototypowy | `js/plate-generator/engine.js`, `glyphs-pl.js`, `countries/pl.js` | Niezależny silnik używany przez `plate-generator-preview.html` | Zachować osobno; kandydat do `js/plates/generator/` |

Nie scalać generatora z rendererem albumu. To dwa różne zastosowania i dwa niezależne zestawy zależności.

## 5. Dane krajów i zasoby

| Obecna lokalizacja | Rola | Zależności / decyzja |
|---|---|---|
| `countries/*.js` | Dane rozpoznawania tablic państw, regionów i departamentów | Album ładuje je jawnie z HTML. Docelowo można przenieść do `js/country-data/`, ale dopiero w jednym skoordynowanym PR obejmującym wszystkie znaczniki skryptów i cache |
| `fonts/*` | Fonty tablicowe i kroje używane przez CSS/renderery | Zachować; ścieżki fontów są zależnościami CSS i muszą być aktualizowane wraz z arkuszami |
| `plates/eu-stars.svg`, `plates/pl-mark.svg` | Oznaczenia wykorzystywane przez system tablic | Zachować; referencje CSS i cache PWA |
| `plates/tablice_europejskie_szczegoly (1).txt` | Czytelna specyfikacja dla człowieka | Zachować jako źródło dokumentacyjne |
| `plates/tablice_europejskie_szczegoly_v2.json` | Ustrukturyzowane dane 52 kodów | Zachować; nie jest duplikatem pliku TXT |
| `plates/backgrounds/`, `plates/fonts/`, `plates/templates/` | Katalogi przygotowane na przyszłe zasoby; zawierają README | Zachować, nie usuwać pustych katalogów |
| `reference-plates/*` | Oryginalne wzory referencyjne i katalogi krajów | Zachować pliki źródłowe; nie kompresować ani nie zmieniać nazw bez potrzeby |
| `icons/*` | Ikony aplikacji i powiadomień | Zachować; ścieżki występują w manifeście i Service Workerze |
| `sounds/effects/`, `sounds/music/` | Rezerwowe katalogi przyszłych dźwięków | Zachować README i katalogi |
| `friends/README.md`, `plates/README.md`, `js/plate-system/README.md` | Dokumentacja odpowiednich obszarów | Zachować i aktualizować po każdej zmianie struktury |

Zdjęcia w `reference-plates/` służą do analizy wzorów, a nie do bezpośredniego renderowania kart. Przed publikacją nowych fotografii należy zasłonić rzeczywiste numery pojazdów lub użyć materiału, do którego projekt ma prawa.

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
- Wpis dla `countries/turcja.js` zawiera query string wersji. Należy zachować semantykę cache-bustingu podczas zmian.
- Worker obsługuje cache-first w trybie offline po nieudanym żądaniu sieciowym, nawigację awaryjną do `index.html` oraz powiadomienia push i kliknięcia powiadomień.

Każde przeniesienie pliku używanego przez aplikację wymaga jednoczesnego sprawdzenia: HTML `src/href`, CSS `url()`, odwołań JS, `manifest.json`, `APP_SHELL_FILES`, linków wewnętrznych, przekierowań i dokumentacji. Po zmianie ścieżek należy podnieść `CACHE_NAME`.

## 7. Supabase i granice zmian

| Lokalizacja | Rola | Decyzja |
|---|---|---|
| `supabase/migrations/` | Historia zmian schematu i polityk | Zostawić bez zmian |
| `supabase/functions/send-push/` | Funkcja powiadomień push | Zostawić bez zmian |
| `js/auth.js`, `js/album-storage.js`, `js/account-settings.js`, `js/community-data.js`, `js/friends.js`, `messages/messages.js` | Klient aplikacji korzystający z Auth, tabel, Storage i Functions | Przenosiny ścieżek są dopuszczalne; zmiany logiki danych wymagają osobnego zakresu i testów |

W Beta 1.1 nie wykonujemy zmian danych ani konfiguracji Supabase. Nie zmieniamy nazw tabel, kolumn, polityk RLS, bucketów, endpointów, migracji ani sposobu przypisywania rekordów do użytkowników.

## 8. Narzędzia deweloperskie i dokumentacja

| Lokalizacja | Rola | Decyzja |
|---|---|---|
| `.github/workflows/project-audit.yml` | Uruchamia audyt statyczny i testy w PR/push do main | Zostawić |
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
│   ├── reference-plates/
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
- Dane krajów nie powinny być przenoszone, dopóki wszystkie jawne znaczniki skryptów w `album.html` i wpisy cache nie będą aktualizowane razem.
- Nie tworzyć nowych warstw katalogów wyłącznie dla estetyki, jeżeli utrudni to znalezienie plików.

## 10. Kolejność bezpiecznych etapów

1. **Dokumentacja i mapa** — ta inwentaryzacja, korekta nieaktualnych informacji i ustalenie docelowych granic katalogów. Bez zmian runtime.
2. **Narzędzia i dokumentacja** — uporządkowanie opisów, bez przenoszenia aktywnych plików aplikacji.
3. **Zasoby statyczne** — ewentualne przenosiny fontów/ikon/oznaczeń w osobnych grupach; aktualizacja CSS, manifestu, HTML i workera.
4. **Dane krajów** — jeden skoordynowany etap przenosin skryptów rozpoznawania krajów; aktualizacja HTML i cache.
5. **Moduły JavaScript** — przenosiny małymi grupami, z zachowaniem kolejności klasycznych skryptów i globalnych punktów integracji.
6. **CSS** — dopiero po ustaleniu ostatecznych granic; aktualizacja ścieżek fontów/obrazów i linków w HTML. Nie łączyć automatycznie trzech warstw tablic.
7. **Końcowy audyt** — kontrola statyczna, testy Node, wszystkie lokalne ścieżki, PWA, GitHub Pages oraz ręczne sprawdzenie wyglądu i działania przez właściciela aplikacji.

Każdy etap ma osobny PR, ograniczony diff i czytelny opis ryzyka. Jeżeli kontrola wykryje regresję albo niejednoznaczną zależność, etap należy cofnąć lub rozbić na mniejsze części, a nie obchodzić test.

## 11. Znane rozbieżności i punkty do dalszej weryfikacji

- W poprzedniej wersji `map.txt` numer cache PWA był opisany jako `album-tablic-v16.12-community-palette-tokens`; rzeczywisty worker Beta 1.0 ma `album-tablic-v16.14-beta-footer-badge`. Dokumentacja wymaga korekty.
- `plate-generator-preview.html` i jego zasoby nie są w `APP_SHELL_FILES`. To może być zamierzone, ponieważ jest to samodzielny podgląd, a nie główna ścieżka użytkownika.
- W `sw.js` znajduje się wersjonowany wpis `countries/turcja.js?v=20261126`; nie usuwać query string bez sprawdzenia cache i aktualizacji.
- Część konfiguracji tablic jest ładowana jawnie z HTML, nie przez importy JS. Sam brak `import` nie świadczy o nieużywaniu pliku.
- Fonty są zależnościami arkuszy CSS; należy je prześledzić przez `url()` przed przenoszeniem.
- Katalogi `sounds/`, `plates/backgrounds/`, `plates/fonts/`, `plates/templates/` i katalogi referencyjne z `.gitkeep` są rezerwami/strukturą materiałów, nie potwierdzonymi śmieciami.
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

**Status:** inwentaryzacja statyczna i plan etapów. Na tym etapie nie przeniesiono ani nie usunięto żadnego pliku aplikacji.
