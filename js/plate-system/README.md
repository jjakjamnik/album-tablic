# System wyglądu tablic

## Podział odpowiedzialności

- `registry.js` — wspólne ustawienia stref i rejestr konfiguracji.
- `countries/<kod>/plate.js` — jedyne miejsce na wygląd konkretnego państwa.
- `../plate-renderer.js` — wspólny silnik DOM, układ paneli i dopasowanie numeru.

## Geometria

Każda tablica ma trzy logiczne strefy:

1. lewy panel (zwykle niebieski),
2. białe pole numeru (elastyczna szerokość),
3. prawy panel / dodatek (opcjonalny, np. departament albo prowincja).

Numer jest dopasowywany do rzeczywistej szerokości białego pola po wyrenderowaniu. Najpierw zmniejszany jest rozmiar fontu do minimum z konfiguracji, a jeśli nadal brakuje miejsca, stosowane jest proporcjonalne zwężenie poziome. Dopasowanie ponawia się po zmianie szerokości tablicy i po załadowaniu fontów.

## Dodawanie lub poprawianie kraju

Dodaj plik `countries/<kod ISO>/plate.js` i zarejestruj konfigurację przez `window.PlateSystem.register("XX", {...})`. Wpisz tam lewy lub prawy panel, znacznik (flaga lub gwiazdy UE), krój pisma, rozmiar, odstępy, kolor, ramkę i ewentualny `layout.rightPanel` dla dodatków. Dla tablic z prefiksem regionu użyj `layout.kind: "region-prefix"`. Nie dopisuj wyjątków kraju na końcu wspólnego CSS.

Konfiguracje oznaczone `status: "approved"` są przeniesione z dotychczasowych ustawień zaakceptowanych wzorów. Zatwierdzone kraje nie mają już indywidualnych reguł w `plates.css` ani `plates-redesign-v2.css`. Pozostałe kraje nadal korzystają z dotychczasowych reguł i będą migrowane osobno po zatwierdzaniu.

## Konfiguracje przeniesione w pierwszym etapie

- PL — Polska
- UA — Ukraina
- HU — Węgry
- MT — Malta
- MD — Mołdawia
- UZ — Uzbekistan
- NO — Norwegia

## Konfiguracje przejściowe

- FR — Francja: zachowany dotychczasowy prawy panel departamentu; wygląd będzie dopracowywany.
- IT — Włochy: zachowany dotychczasowy prawy panel prowincji/roku; wygląd będzie dopracowywany.

Te dwie konfiguracje nie są oznaczone jako zaakceptowane. Przenoszą jedynie istniejący układ do pliku kraju, aby renderer nie musiał znać wyjątków po kodzie państwa.

Katalog `/countries` w głównym katalogu projektu zawiera dane do rozpoznawania kodów rejestracyjnych i nie jest częścią systemu wyglądu tablic.
