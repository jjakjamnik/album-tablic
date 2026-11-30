-- Schema for private friend-to-friend chat and mailbox messages.
create table if not exists public.friend_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  message_type text not null check (message_type in ('chat','mailbox')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint friend_messages_no_self_message check (sender_id <> recipient_id)
);
create index if not exists friend_messages_recipient_unread_idx on public.friend_messages (recipient_id, message_type, created_at desc) where read_at is null;
create index if not exists friend_messages_conversation_idx on public.friend_messages (sender_id, recipient_id, created_at desc);
alter table public.friend_messages enable row level security;
grant select, insert, update on public.friend_messages to authenticated;
create policy "friends can read their messages" on public.friend_messages for select to authenticated using ((auth.uid() = sender_id or auth.uid() = recipient_id) and exists (select 1 from public.friend_connections fc where fc.status = 'accepted' and ((fc.requester_id = sender_id and fc.recipient_id = recipient_id) or (fc.requester_id = recipient_id and fc.recipient_id = sender_id))));
create policy "friends can send messages" on public.friend_messages for insert to authenticated with check (auth.uid() = sender_id and exists (select 1 from public.friend_connections fc where fc.status = 'accepted' and ((fc.requester_id = sender_id and fc.recipient_id = recipient_id) or (fc.requester_id = recipient_id and fc.recipient_id = sender_id))));
create policy "recipients can mark messages read" on public.friend_messages for update to authenticated using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);
alter publication supabase_realtime add table public.friend_messages;