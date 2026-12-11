# System wyglądu tablic

## Architektura

- `registry.js` zawiera wspólną bazę geometrii i rejestr konfiguracji.
- Każdy obsługiwany kraj ma własny plik `countries/<kod>/plate.js` z konfiguracją panelu oraz indywidualnymi cechami numeru.
- `renderer.js` jest neutralnym mechanizmem renderującym: nie zawiera list krajów UE, wyjątków paneli ani warunków dla konkretnych państw.
- Wspólna geometria, dopasowanie numeru i bazowe wymiary pozostają wspólne.

## Konfiguracja kraju

W pliku kraju można niezależnie ustawić stronę panelu, rodzaj oznaczenia (`eu` lub `flag`), kolory, wymiary, kod, odstępy, typografię, segmentację numeru oraz opcjonalne dodatki po prawej stronie.

Wyjątki zachowane w konfiguracjach krajowych:
- Kazachstan: jasny panel i segmentowany numer.
- Ukraina: jaśniejszy niebieski panel.
- Białoruś: przezroczysty panel, czarny kod.
- Uzbekistan: jasny panel po prawej, czarny kod.
- Szwajcaria: sama flaga bez kodu i niebieskiego tła.
- Wielka Brytania i Turcja: oznaczenie gwiazd UE.

Nie dodawaj wyjątków krajowych do `renderer.js`. Nowe państwo otrzymuje własny plik konfiguracyjny i wpis w `album.html`.
