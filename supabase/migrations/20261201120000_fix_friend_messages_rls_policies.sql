-- Fix the friend_messages RLS checks.
-- Qualify both outer-row columns explicitly: otherwise recipient_id inside
-- the friend_connections subquery can resolve to fc.recipient_id itself.
drop policy if exists "friends can read their messages" on public.friend_messages;
drop policy if exists "friends can send messages" on public.friend_messages;

create policy "friends can read their messages"
on public.friend_messages
for select
to authenticated
using (
  (auth.uid() = friend_messages.sender_id or auth.uid() = friend_messages.recipient_id)
  and exists (
    select 1
    from public.friend_connections as fc
    where fc.status = 'accepted'
      and (
        (fc.requester_id = friend_messages.sender_id and fc.recipient_id = friend_messages.recipient_id)
        or
        (fc.requester_id = friend_messages.recipient_id and fc.recipient_id = friend_messages.sender_id)
      )
  )
);

create policy "friends can send messages"
on public.friend_messages
for insert
to authenticated
with check (
  auth.uid() = friend_messages.sender_id
  and friend_messages.sender_id <> friend_messages.recipient_id
  and exists (
    select 1
    from public.friend_connections as fc
    where fc.status = 'accepted'
      and (
        (fc.requester_id = friend_messages.sender_id and fc.recipient_id = friend_messages.recipient_id)
        or
        (fc.requester_id = friend_messages.recipient_id and fc.recipient_id = friend_messages.sender_id)
      )
  )
);

-- The client only needs to set read_at when marking received messages as read.
revoke update on public.friend_messages from authenticated;
grant update (read_at) on public.friend_messages to authenticated;
