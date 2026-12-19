# Zasady pracy nad konfiguracjami tablic

## Statusy krajów

- `frozen` — kraj zamrożony; pliku nie wolno zmieniać bez wyraźnego polecenia użytkownika.
- `approved` — wygląd zaakceptowany; poprawki wyłącznie na wyraźne polecenie.
- `draft` — kraj w warsztacie; można dopracowywać jego własny plik.
- `legacy-unreviewed` — istniejąca konfiguracja, której nie należy traktować jako zatwierdzonej ani automatycznie poprawiać.

## Zasada izolacji

1. Każdy kraj ma własny plik `countries/<iso>/plate.js`.
2. Zmiana wyglądu kraju trafia wyłącznie do jego konfiguracji.
3. Renderer może otrzymać wyłącznie ogólną funkcję, której użycie jest opt-in przez właściwość konfiguracji. Nie dodajemy do niego warunków typu `if (country === "XX")`.
4. Nie przenosimy i nie zmieniamy konfiguracji krajów `frozen`.
5. Przed promocją draftu uruchamiamy testy konfiguracji, testy izolacji i porównanie wyglądu na desktopie oraz telefonie.
6. Zatwierdzony draft dopiero po akceptacji trafia z gałęzi warsztatowej do `main`.

## Aktualna granica prac

Gałąź `country-isolation-workshop-2026-12-19` jest warsztatem. Nie jest wdrożeniem produkcyjnym. Gałąź `backup-before-country-isolation-2026-12-19` przechowuje stan bazowy.

## Uwaga o rendererze

W rendererze pozostaje historyczna obsługa układu Kazachstanu (`layout.kind === "kazakhstan"`), ponieważ Kazachstan jest zamrożony i nie wolno teraz przebudowywać jego konfiguracji. Nie dodajemy kolejnych wyjątków krajowych. Ewentualna generalizacja tej starej ścieżki wymaga osobnego zadania, testów i jawnej zgody na zmianę zamrożonego kraju.
