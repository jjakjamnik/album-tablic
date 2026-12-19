-- Album Tablic: osobny okres historyczny dla kolekcji INNE.
-- Bez zmian w istniejących rekordach ani w nominalnych szablonach tablic.
ALTER TABLE public.stickers
ADD COLUMN IF NOT EXISTS historical_period text;

COMMENT ON COLUMN public.stickers.historical_period
IS 'Zakres dat lub okres historyczny egzemplarza w kolekcji INNE, np. 1900–1915.';
