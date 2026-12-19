-- Katalog krajów i domyślnych zakresów lat dla nowego typu kart historycznych.
create table if not exists public.historical_card_countries (
    country_code text primary key,
    country_name text not null,
    start_year smallint not null,
    end_year smallint not null,
    watch_count smallint not null default 1,
    constraint historical_card_countries_years_check check (start_year <= end_year),
    constraint historical_card_countries_watch_count_check check (watch_count between 1 and 5)
);

alter table public.historical_card_countries enable row level security;

drop policy if exists "Historical card countries are readable by everyone" on public.historical_card_countries;
create policy "Historical card countries are readable by everyone"
on public.historical_card_countries
for select
to anon, authenticated
using (true);

grant select on public.historical_card_countries to anon, authenticated;

insert into public.historical_card_countries
    (country_code, country_name, start_year, end_year, watch_count)
values
    ('PL', 'Polska', 1976, 2000, 1),
    ('SE', 'Szwecja', 1994, 2001, 2)
on conflict (country_code) do update set
    country_name = excluded.country_name,
    start_year = excluded.start_year,
    end_year = excluded.end_year,
    watch_count = excluded.watch_count;

comment on column public.stickers.historical_period is
    'Zakres lat karty historycznej, np. 1976–2000.';
