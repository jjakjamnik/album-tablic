# Warstwy wyglądu tablic

Wszystkie trzy arkusze są osobnymi warstwami kaskady. Nie scalać ich ani nie zmieniać kolejności bez porównania renderingu albumu i podglądu kolekcji znajomych.

## Kolejność ładowania

1. `plates.css` — warstwa bazowa: ogólna geometria tablic, fonty i starsze style krajowe.
2. `plates-redesign-v2.css` — warstwa redesignu, która celowo nadpisuje część selektorów bazowych.
3. `plate-system.css` — style wspierające wspólny renderer i skonfigurowane panele.

Kolejność ta jest zachowana w `album.html` i `friends/index.html`.

## Zależności zasobów

- Fonty pozostają w katalogu głównym `fonts/`.
- Oznaczenia SVG pozostają w katalogu głównym `plates/`.
- Ponieważ arkusze znajdują się teraz o poziom głębiej, lokalne ścieżki fontów i SVG zaczynają się od `../../`.
- Zewnętrzne adresy flag z CDN nie wymagają zmiany.

## Zasady utrzymania

Wyjątki typografii i paneli przenosić do konfiguracji krajów w `js/plate-system/countries/`, a nie dopisywać kolejnych selektorów na końcu wspólnego CSS. Starsze reguły pozostają do czasu zakończenia migracji i ręcznego porównania wizualnego.

Po zmianie arkuszy sprawdzić zarówno album, jak i podgląd kolekcji znajomego na desktopie i telefonie. Audyt statyczny weryfikuje ścieżki, ale nie zastępuje testu wyglądu.
