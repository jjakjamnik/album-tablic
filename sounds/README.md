# Dźwięki aplikacji

Katalog zawiera oryginalny system audio Albumu Tablic.

- `effects/` — krótkie efekty interfejsu i przewracania kart.
- `music/` — nastrojowa, generowana lokalnie pętla jazzowa.

Muzyka i efekty są syntezowane przez Web Audio API w `js/shared/sound-manager.js`; nie pobierają zewnętrznych próbek ani nie wymagają połączenia z usługą audio. Odtwarzanie rozpoczyna się dopiero po pierwszej interakcji użytkownika, zgodnie z ograniczeniami przeglądarek.

Ustawienia głośności i włączania muzyki/efektów są zapisywane lokalnie na urządzeniu.