-- Okres historyczny indywidualnego egzemplarza w kolekcji INNE.
alter table public.stickers
add column if not exists historical_period text;

comment on column public.stickers.historical_period is
'Zakres dat lub okres historyczny egzemplarza w kolekcji INNE, np. 1900–1915.';
