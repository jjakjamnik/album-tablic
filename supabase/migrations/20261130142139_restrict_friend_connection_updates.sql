-- Restrict friend-request acceptance to changing only the status column.
-- Prevent recipients from changing either participant UUID when accepting.
revoke update on table public.friend_connections from authenticated;
grant update (status) on table public.friend_connections to authenticated;
