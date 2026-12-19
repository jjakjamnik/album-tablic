-- Przypisz zachowane wcześniej karty PL i SE do nowego typu historycznego.
-- Nie zmieniamy numerów, okresów, lokalizacji ani pozostałych danych.
update public.stickers
set owner = 'historic'
where owner = 'other'
  and country in ('PL', 'SE')
  and historical_period is not null;
