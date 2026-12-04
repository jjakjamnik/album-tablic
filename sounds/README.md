# Dźwięki aplikacji

Katalog jest zarezerwowany na oryginalne pliki audio aplikacji. Pozostaje w katalogu głównym celowo jako osobny obszar zasobów dźwiękowych.

## Podkatalogi

- `effects/` — krótkie efekty interfejsu i zdarzeń.
- `music/` — ewentualna oryginalna muzyka aplikacji.

Oba podkatalogi zawierają obecnie tylko README. Nie ma jeszcze aktywnych odwołań runtime ani wpisów Service Workera do plików audio.

## Zasady dodawania

- Dodawać tylko materiały oryginalne lub takie, do których projekt ma odpowiednie prawa.
- Zachowywać logiczny podział na efekty i muzykę.
- Po dodaniu audio aktualizować Service Workera i cache tylko wtedy, gdy pliki mają być dostępne offline.
- Przed podłączeniem dźwięków sprawdzić ustawienia użytkownika i możliwość ich wyłączenia.
