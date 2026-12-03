# Generator i materiały tablic

Generator prototypowy jest zaimplementowany w osobnym module:

- `plate-generator-preview.html` — strona podglądu.
- `js/plate-generator/engine.js` — silnik generowania.
- `js/plate-generator/glyphs-pl.js` — definicje znaków.
- `js/plate-generator/countries/pl.js` — konfiguracja polskiego wzoru.

To narzędzie jest odrębne od `js/plate-system/renderer.js`, który
renderuje tablice na kartach kolekcji. Nie należy scalać tych
dwóch rozwiązań bez osobnego projektu i testów porównawczych.

Katalog może przechowywać przyszłe szablony i materiały referencyjne;
sam fakt pustego podkatalogu nie oznacza nieużywanego kodu.