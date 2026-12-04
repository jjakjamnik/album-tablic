# Narzędzia i testy projektu

Katalog zawiera bezpłatne, lokalne kontrole jakości uruchamiane przez Node.js. Nie wymaga instalowania pakietów npm ani dodatkowych zależności.

## Zawartość

- `audit-project.mjs` — audyt statyczny całego repozytorium: lokalne odwołania HTML/CSS, składnia JavaScript (w tym skrypty inline), bilans bloków CSS, wpisy Service Workera, ikony manifestu oraz użycie tokenów palety społeczności.
- `community-data.test.js` — testy jednostkowe wspólnych helperów społeczności, w tym kierunku relacji, deduplikacji identyfikatorów, budowania zapytań i obsługi błędów.
- `plate-number-config.test.js` — testy konfiguracji typografii tablic GB, CH i TR oraz zgodności renderera z konfiguracją.

## Wymagania

- Node.js 20 lub nowszy.
- Brak `npm install`, pakietów zewnętrznych i płatnych usług.

## Uruchamianie lokalne

Z katalogu głównego repozytorium:

```bash
node scripts/audit-project.mjs
node --test scripts/*.test.js
```

Audyt statyczny powinien zakończyć się komunikatem `Kontrola zakończona: bez błędów.`. Testy Node.js powinny zakończyć się kodem wyjścia 0.

## Automatyzacja

Workflow `.github/workflows/project-audit.yml` uruchamia te same kontrole dla pull requestów kierowanych do `main` oraz po zmianach na `main`.

## Granice kontroli

Audyt sprawdza strukturę plików i część zależności statycznych. Nie uruchamia przeglądarki, nie testuje rzeczywistych sesji Supabase, uprawnień RLS, OCR, powiadomień push ani wizualnego wyglądu stron. Zielony wynik CI nie zastępuje testu aplikacji w przeglądarce i ręcznego sprawdzenia kluczowych widoków.
