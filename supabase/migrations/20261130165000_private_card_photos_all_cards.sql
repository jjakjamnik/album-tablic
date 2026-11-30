-- Prywatne zdjęcia mogą być przypisane do dowolnej karty.
-- Dostęp pozostaje ograniczony do właściciela rekordu w public.stickers.
drop policy if exists "UZ test photo - owner can upload" on storage.objects;
drop policy if exists "UZ test photo - owner can view" on storage.objects;
drop policy if exists "UZ test photo - owner can delete" on storage.objects;

create policy "Private card photos - owner can upload"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'private-plate-photos'
  and exists (
    select 1
    from public.stickers s
    where s.user_id = (select auth.uid())
      and name in (
        (select auth.uid())::text || '/' || s.country || '/' || s.id || '.jpg',
        (select auth.uid())::text || '/' || s.country || '/' || s.id || '.png',
        (select auth.uid())::text || '/' || s.country || '/' || s.id || '.webp'
      )
  )
);

create policy "Private card photos - owner can view"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'private-plate-photos'
  and exists (
    select 1
    from public.stickers s
    where s.user_id = (select auth.uid())
      and name in (
        (select auth.uid())::text || '/' || s.country || '/' || s.id || '.jpg',
        (select auth.uid())::text || '/' || s.country || '/' || s.id || '.png',
        (select auth.uid())::text || '/' || s.country || '/' || s.id || '.webp'
      )
  )
);

create policy "Private card photos - owner can delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'private-plate-photos'
  and exists (
    select 1
    from public.stickers s
    where s.user_id = (select auth.uid())
      and name in (
        (select auth.uid())::text || '/' || s.country || '/' || s.id || '.jpg',
        (select auth.uid())::text || '/' || s.country || '/' || s.id || '.png',
        (select auth.uid())::text || '/' || s.country || '/' || s.id || '.webp'
      )
  )
);
