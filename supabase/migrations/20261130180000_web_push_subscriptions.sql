create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists push_subscriptions_user_id_idx
  on public.push_subscriptions(user_id);

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
grant all on public.push_subscriptions to service_role;

create table if not exists public.push_delivery_cooldowns (
  recipient_id uuid not null references auth.users(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (event_type in ('friend_online')),
  last_sent_at timestamptz not null default now(),
  primary key (recipient_id, sender_id, event_type)
);

alter table public.push_delivery_cooldowns enable row level security;
revoke all on public.push_delivery_cooldowns from anon, authenticated;
grant all on public.push_delivery_cooldowns to service_role;
