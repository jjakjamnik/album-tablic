# Bazowe style i motywy

## Arkusze

- `style.css` — wspólna baza wyglądu aplikacji, typografia interfejsu i podstawowe elementy oprawy.
- `theme-global.css` — wspólne tokeny kolorów, reguły motywów i palety używane na stronach aplikacji.

## Użycie

Arkusze są ładowane na aktywnych stronach w różnych kombinacjach. Nie każda strona musi ładować oba pliki: zachowuj dokładnie istniejące znaczniki i ich kolejność. Parametr wersji przy `theme-global.css` należy zachować przy aktualizacjach, dopóki nie zostanie osobno ujednolicony.

## Zależności

`style.css` korzysta z zewnętrznego importu Google Fonts. Oba arkusze nie mają lokalnych względnych odwołań do fontów ani obrazów, więc przeniesienie nie wymaga korekty ścieżek zasobów.

## Utrzymanie

Zmiany w bazowych stylach mogą wpływać na wiele widoków. Po edycji sprawdzać okładkę, album, społeczność, wiadomości, pomoc i skaner, a także motywy jasny, ciemny, nocny, różowy i automatyczny. Style specyficzne dla stron są w `../pages/`, komponenty w `../components/`, a warstwy tablic w `../plates/`.
