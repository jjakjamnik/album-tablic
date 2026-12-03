# System wyglądu tablic

## Podział odpowiedzialności

- `registry.js` — wspólne ustawienia stref i rejestr konfiguracji.
- `countries/<kod>/plate.js` — centralne miejsce konfiguracji kraju; zawiera przeniesione ustawienia panelu, oznaczeń i — tam, gdzie migracja jest kompletna — typografii numeru. Starsze arkusze CSS nadal zawierają część reguł przejściowych.
- `renderer.js` — wspólny silnik DOM, układ paneli i dopasowanie numeru.

## Geometria

Każda tablica ma trzy logiczne strefy:

1. lewy panel (zwykle niebieski),
2. białe pole numeru (elastyczna szerokość),
3. prawy panel / dodatek (opcjonalny, np. departament albo prowincja).

Numer jest dopasowywany do rzeczywistej szerokości białego pola po wyrenderowaniu. Najpierw zmniejszany jest rozmiar fontu do minimum z konfiguracji, a jeśli nadal brakuje miejsca, stosowane jest proporcjonalne zwężenie poziome. Dopasowanie ponawia się po zmianie szerokości tablicy i po załadowaniu fontów.

## Dodawanie lub poprawianie kraju

Dodaj plik `countries/<kod ISO>/plate.js` i zarejestruj konfigurację przez `window.PlateSystem.register("XX", {...})`. Wpisz tam lewy lub prawy panel, znacznik (flaga lub gwiazdy UE), krój pisma, rozmiar, odstępy, kolor, ramkę i ewentualny `layout.rightPanel` dla dodatków. Dla tablic z prefiksem regionu użyj `layout.kind: "region-prefix"`. Nie dopisuj wyjątków kraju na końcu wspólnego CSS.

Status `approved` oznacza zatwierdzony wygląd konfiguracji kraju, ale nie zawsze pełną migrację wszystkich reguł typograficznych. PL, UA, HU, MT, MD, UZ i NO mają przeniesione ustawienia panelu oraz zaakceptowane reguły do konfiguracji. GB, CH i TR mają już zatwierdzone panele, lecz część ustawień czcionki numeru nadal pochodzi z `plates.css` lub `plates-redesign-v2.css`; tych reguł nie wolno usuwać, dopóki nie zostaną przeniesione i porównane wizualnie. Pozostałe kraje nadal korzystają z dotychczasowych reguł CSS.

## Konfiguracje przeniesione w pierwszym etapie

- PL — Polska
- UA — Ukraina
- HU — Węgry
- MT — Malta
- MD — Mołdawia
- UZ — Uzbekistan
- NO — Norwegia

## Zatwierdzone panele z pozostałą typografią w CSS

- GB — Wielka Brytania: krój, grubość, tracking i część rozmiaru numeru pozostają w `plates-redesign-v2.css`.
- CH — Szwajcaria: reguła kroju i grubości numeru pozostaje w `plates-redesign-v2.css`.
- TR — Turcja: krój, tracking i poziome zwężenie numeru pozostają w `plates-redesign-v2.css`.

## Konfiguracje przejściowe

- FR — Francja: zachowany dotychczasowy prawy panel departamentu; wygląd będzie dopracowywany.
- IT — Włochy: zachowany dotychczasowy prawy panel prowincji/roku; wygląd będzie dopracowywany.

Te dwie konfiguracje nie są oznaczone jako zaakceptowane. Przenoszą jedynie istniejący układ do pliku kraju, aby renderer nie musiał znać wyjątków po kodzie państwa.

Katalog `/countries` w głównym katalogu projektu zawiera dane do rozpoznawania kodów rejestracyjnych i nie jest częścią systemu wyglądu tablic.
