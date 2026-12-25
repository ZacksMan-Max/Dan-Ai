-- DAM AI Classroom administrator avatar storage
-- Run this script in Supabase SQL Editor after the main supabase/schema.sql.
-- The only listed administrator is the default account used by this project.

create table if not exists public.dam_admins (
  email text primary key,
  created_at timestamptz not null default now(),
  constraint dam_admins_email_lowercase check (email = lower(email))
);

alter table public.dam_admins enable row level security;
revoke all on public.dam_admins from anon;
grant select on public.dam_admins to authenticated;

drop policy if exists "DAM admins can read their own admin record" on public.dam_admins;
create policy "DAM admins can read their own admin record"
on public.dam_admins for select to authenticated
using (lower(email) = lower(coalesce(auth.jwt() ->> 'email','')));

insert into public.dam_admins (email)
values ('mareefatullah@gmail.com')
on conflict (email) do nothing;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('dam-assets','dam-assets',true,8388608,array['image/png','image/jpeg','image/webp'])
on conflict (id) do update
set public = true,
    file_size_limit = 8388608,
    allowed_mime_types = array['image/png','image/jpeg','image/webp'];

drop policy if exists "DAM admin can upload robot avatar" on storage.objects;
create policy "DAM admin can upload robot avatar"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'dam-assets'
  and exists (
    select 1 from public.dam_admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email',''))
  )
);

drop policy if exists "DAM admin can replace robot avatar" on storage.objects;
create policy "DAM admin can replace robot avatar"
on storage.objects for update to authenticated
using (
  bucket_id = 'dam-assets'
  and exists (
    select 1 from public.dam_admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email',''))
  )
)
with check (
  bucket_id = 'dam-assets'
  and exists (
    select 1 from public.dam_admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email',''))
  )
);

drop policy if exists "DAM admin can delete robot avatar" on storage.objects;
create policy "DAM admin can delete robot avatar"
on storage.objects for delete to authenticated
using (
  bucket_id = 'dam-assets'
  and exists (
    select 1 from public.dam_admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email',''))
  )
);
