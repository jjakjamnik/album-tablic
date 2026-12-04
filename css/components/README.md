# Style komponentów

Arkusze w tym katalogu odpowiadają za elementy wielokrotnie używane lub niezależne od pojedynczej strony.

## Arkusze

- `account-settings.css` — modal i elementy ustawień konta; używany przez okładkę i główny album.
- `paper.css` — tekstury, papier i animacja przewracania stron albumu.
- `stickers.css` — karty kolekcjonerskie i kieszonki; używany przez album i widok kolekcji znajomego.

## Zasady

- Kolejność linków CSS w HTML ma znaczenie. Nie zmieniać jej przy przenosinach.
- Arkusze nie zawierają względnych odwołań `url()` do zasobów.
- Style stron znajdują się w `../pages/`; bazowe style i motywy pozostają bezpośrednio w `css/`.
- Style tablic są odrębnymi warstwami i nie należą do tego katalogu.

## PWA

Wszystkie trzy arkusze są częścią app shell Service Workera. Po zmianie ścieżek aktualizować wszystkie widoki korzystające z danego arkusza, `sw.js` i `CACHE_NAME`.
