# Plan porządkowania albumu — v4.5

## Zasady bezpieczeństwa
- Prace prowadzone wyłącznie na branchu `refactor-v4.5`.
- `main` i backup `backup-2026-11-30-v4.5` pozostają nietknięte.
- Nie zmieniamy schematu ani danych Supabase w ramach samego refaktoru.
- Nie usuwamy plików, dopóki nie potwierdzimy, że nie są używane przez żadną stronę/aplikację.
- Małe etapy, kontrola diffu i testy po każdym etapie; merge do `main` dopiero po akceptacji i testach.

## Inwentaryzacja stanu wyjściowego
- `script.js`: ok. 4 164 linii / 104 KB.
- `album.html`: ok. 1 014 linii.
- `cards.js`: ok. 423 linie.
- `distance.js`: ok. 598 linii.
- `paper.js`: ok. 693 linie.
- Bazy krajów są rozproszone w plikach głównych katalogu (np. `polska.js`, `niemcy.js`, `francja.js`, `irlandia.js`) oraz istnieje katalog `countries/` z osobnymi stronami HTML.

## Ważne obserwacje i ryzyka
1. `album.html` ładuje kolejno bazy krajów, `distance.js`, `cards.js`, `script.js` i `paper.js`. Są to klasyczne skrypty, nie moduły ES.
2. Zarówno `cards.js`, jak i `script.js` deklarują globalną funkcję `createStickerCard`. Ponieważ `script.js` jest ładowany później, jego deklaracja może przesłaniać wcześniejszą. Trzeba ustalić, który renderer jest rzeczywiście używany, zanim cokolwiek usuniemy.
3. Krajowe bazy są globalnymi stałymi o nazwach typu `POLSKA_KODY`, `NIEMCY_KODY`, `FRANCJA_KODY`. `script.js` odwołuje się do tych nazw, więc przeniesienie plików wymaga zachowania kontraktu i kolejności ładowania albo kontrolowanej migracji do rejestru.
4. `countries/*.html` to osobne, historyczne strony, które w różnym stopniu ładują stare pliki. Nie wolno zakładać, że katalog jest nieużywany tylko dlatego, że główny album działa z `album.html`.
5. `guest.html` i `vip.html` również ładują część wspólnych skryptów i trzeba je uwzględnić w testach.
6. `script.txt` wygląda na dodatkową kopię/starszy wariant kodu, ale nie będzie usuwany bez porównania i potwierdzenia jego roli.
7. Repo ma obecnie dwa sposoby organizowania danych krajów: pliki JS w katalogu głównym oraz stare strony HTML w `countries/`. Nowy docelowy układ powinien oddzielić definicję danych kraju od widoku strony.

## Proponowany kierunek architektury
Najpierw uporządkować kod bez zmiany zachowania, następnie stopniowo wydzielać:
- rdzeń aplikacji (start, stan kolekcji, nawigacja),
- formularze i zapis kart,
- renderowanie kart i kieszonek,
- statystyki,
- wyszukiwanie i filtry,
- dystanse/geokodowanie,
- konfigurację i dane krajów.

Dane krajowe docelowo powinny mieć jeden spójny kontrakt (np. kod kraju, nazwa, reguły parsowania tablic, regiony/departamenty, wyjątki, rzadkość). Nie każdy kraj musi mieć wszystkie pliki — np. kraj bez departamentów nie potrzebuje pustego `departments.js`.

## Kolejność prac
1. Dokończyć mapę zależności: funkcje globalne, kolejność ładowania, odwołania HTML/CSS/JS i Service Worker.
2. Ustalić docelowy kontrakt danych kraju oraz wspólny rejestr.
3. Wydzielić jeden niewielki, niezależny moduł z `script.js` i sprawdzić regresję.
4. Powtarzać małe migracje, utrzymując kompatybilność wszystkich stron.
5. Dopiero po testach usunąć potwierdzone martwe pliki i stare kopie.
6. Na końcu dodać wyszukiwarkę i filtry rzadkości jako osobne moduły.

## Testy akceptacyjne
- Logowanie, wylogowanie i blokada niezalogowanego dostępu.
- Odczyt/zapis/edycja/usuwanie w Supabase oraz izolacja kont.
- Dodawanie kart i zapobieganie duplikatom.
- Poprawne miasta/regiony/departamenty dla krajów z bazami.
- Gwiazdki, serduszka, VIP i prezenty.
- Kilometry i zachowanie kart, dla których dystans jest niedostępny.
- Statystyki, spis treści, nawigacja, desktop i telefon.
- Strony `guest.html`, `vip.html` oraz inne nadal dostępne widoki.
- PWA/cache: zmiana wersji cache dopiero przy zmianach wymagających odświeżenia zasobów.

## Czego nie robimy w ramach refaktoru
- Nie zmieniamy projektu wizualnego.
- Nie zmieniamy logiki rzadkości ani reguł krajów bez osobnej decyzji.
- Nie zmieniamy danych ani polityk Supabase.
- Nie dodajemy zależności wymagających płatnych usług.
