-- Community 7.0: private friend requests and accepted friendships.
-- Only usernames are discoverable; account email addresses are never exposed.

create table if not exists public.friend_connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.account_profiles(user_id) on delete cascade,
  recipient_id uuid not null references public.account_profiles(user_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint friend_connections_not_self check (requester_id <> recipient_id)
);

create unique index if not exists friend_connections_unique_pair
  on public.friend_connections (least(requester_id, recipient_id), greatest(requester_id, recipient_id));
create index if not exists friend_connections_requester_status_idx
  on public.friend_connections (requester_id, status);
create index if not exists friend_connections_recipient_status_idx
  on public.friend_connections (recipient_id, status);

alter table public.friend_connections enable row level security;

grant select on public.account_profiles to authenticated;
grant select, insert, update, delete on public.friend_connections to authenticated;

drop policy if exists "Authenticated users can find collector profiles" on public.account_profiles;
create policy "Authenticated users can find collector profiles"
  on public.account_profiles for select to authenticated
  using (true);

drop policy if exists "Users can view their friend connections" on public.friend_connections;
create policy "Users can view their friend connections"
  on public.friend_connections for select to authenticated
  using ((select auth.uid()) = requester_id or (select auth.uid()) = recipient_id);

drop policy if exists "Users can send friend requests" on public.friend_connections;
create policy "Users can send friend requests"
  on public.friend_connections for insert to authenticated
  with check (
    (select auth.uid()) = requester_id
    and status = 'pending'
    and requester_id <> recipient_id
  );

drop policy if exists "Recipients can accept friend requests" on public.friend_connections;
create policy "Recipients can accept friend requests"
  on public.friend_connections for update to authenticated
  using ((select auth.uid()) = recipient_id and status = 'pending')
  with check ((select auth.uid()) = recipient_id and status = 'accepted');

drop policy if exists "Participants can remove friend connections" on public.friend_connections;
create policy "Participants can remove friend connections"
  on public.friend_connections for delete to authenticated
  using ((select auth.uid()) = requester_id or (select auth.uid()) = recipient_id);

drop policy if exists "Friends can view accepted collectors' stickers" on public.stickers;
create policy "Friends can view accepted collectors' stickers"
  on public.stickers for select to authenticated
  using (
    exists (
      select 1
      from public.friend_connections fc
      where fc.status = 'accepted'
        and (
          (fc.requester_id = (select auth.uid()) and fc.recipient_id = stickers.user_id)
          or
          (fc.recipient_id = (select auth.uid()) and fc.requester_id = stickers.user_id)
        )
    )
  );
