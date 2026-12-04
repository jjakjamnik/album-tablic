# Ikony aplikacji i powiadomień

Katalog pozostaje w katalogu głównym celowo: jego ścieżki są częścią publicznego kontraktu PWA i powiadomień.

## Pliki

- `app-icon.jpg` — ikona PWA i favicon; wskazuje na nią `manifest.json`, strony HTML, Service Worker oraz Edge Function `supabase/functions/send-push/index.ts`.
- `notification-book.png` — ikona/badge powiadomień przeglądarkowych używana przez Service Worker.
- `notification-book.svg` — wektorowy wariant ikony; zachować, nawet jeśli obecnie nie ma potwierdzonego odwołania runtime.

## Ważne zależności

`app-icon.jpg` jest używany pod publicznym adresem `/album-tablic/icons/app-icon.jpg`. Nie przenosić ani nie zmieniać nazwy pliku bez równoczesnej aktualizacji manifestu, HTML, Service Workera i kodu Edge Function oraz wdrożenia tej funkcji w Supabase.

## PWA

`app-icon.jpg` i `notification-book.png` są wpisane do app shell. Po zmianie ich zawartości należy podnieść `CACHE_NAME` i sprawdzić instalację PWA oraz powiadomienia na urządzeniu.
