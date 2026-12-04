# Fonty aplikacji

Katalog zawiera oryginalne fonty używane przez warstwę wyglądu tablic rejestracyjnych.

## Zawartość

- `FE-Schrift.TTF` — krój tablic niemieckich.
- `DIN1451.ttf` — krój DIN używany przez kilka konfiguracji krajów.
- `CzechLicensePlate.ttf` — krój czeski.
- `Kenteken.ttf` — krój niderlandzki.
- `Tratex.TTF` — krój szwedzki.
- `Motor4F.ttf` — krój motocykli.
- `KeepCalm.ttf` — dodatkowy krój używany przez elementy aplikacji.
- `fontsme.com.url` — pomocniczy odnośnik źródłowy, nie jest ładowany jako font.

## Użycie

Lokalne fonty tablicowe są deklarowane w `css/plates/plates.css`. Po przeniesieniu katalogu ścieżki w CSS wskazują `../../assets/fonts/`. Nie zmieniać nazw plików bez aktualizacji deklaracji `@font-face` i konfiguracji krajów.

## Licencje i integralność

Zachować oryginalne pliki. Przed dodawaniem nowych fontów sprawdzać warunki licencji i prawo do redystrybucji. Nie podmieniać ani nie konwertować istniejących plików w ramach porządkowania struktury.
