# Dźwięki aplikacji

System audio jest aktywny na stronie głównej, w albumie, społeczności, wiadomościach, skanerze i FAQ.

- `effects/` — syntetyczne kliknięcia oraz szelest przewracanej strony/karty.
- `music/` — autorska, spokojna kompozycja jazzowa generowana lokalnie.

Dźwięk powstaje w przeglądarce przez Web Audio API — bez zewnętrznych nagrań, pobierania próbek i połączenia z usługą audio. Przeglądarki mobilne wymagają pierwszego dotknięcia ekranu lub klawisza, zanim zezwolą na odtwarzanie.

Na Androidzie/iOS system może wstrzymać audio po przejściu aplikacji do tła lub zablokowaniu ekranu. Po powrocie do aplikacji system próbuje wznowić odtwarzanie. Zachowanie w tle nadal zależy od przeglądarki i systemu.

Przycisk `♫` otwiera ustawienia muzyki, efektów i ich głośności. Preferencje są zapisywane lokalnie na urządzeniu.
