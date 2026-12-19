# System wyglądu tablic

## Architektura

- `registry.js` zawiera wspólną bazę geometrii i rejestr konfiguracji.
- Każdy obsługiwany kraj ma własny plik `countries/<kod>/plate.js` z konfiguracją panelu oraz indywidualnymi cechami numeru.
- `renderer.js` zawiera wspólny mechanizm renderowania. Nie dodajemy do niego nowych wyjątków krajowych; właściwości kraju muszą być deklarowane w jego pliku. Pozostała w nim historyczna ścieżka Kazachstanu (`layout.kind: "kazakhstan"`), której nie ruszamy, ponieważ konfiguracja KZ jest zamrożona.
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

## Izolacja i statusy

Zasady statusów `frozen`, `approved`, `draft` i `legacy-unreviewed` oraz procedura promocji zmian znajdują się w `workshop/README.md`. Bieżące kraje zamrożone i warsztatowe są zapisane w `workshop/STATUS.json`. Test `scripts/plate-country-isolation.test.js` pilnuje niezmienności siedmiu zamrożonych konfiguracji oraz tego, że każdy plik rejestruje wyłącznie swój kod ISO.
