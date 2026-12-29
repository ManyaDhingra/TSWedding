create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(guest_name) between 2 and 80),
  relation text check (relation is null or char_length(relation) <= 80),
  message text not null check (char_length(message) between 10 and 1000),
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

alter table public.wishes
  add column if not exists status text not null default 'pending';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'wishes_status_check'
      and conrelid = 'public.wishes'::regclass
  ) then
    alter table public.wishes
      add constraint wishes_status_check
      check (status in ('pending', 'approved', 'rejected'));
  end if;
end
$$;

create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  storage_path text not null unique,
  caption text check (caption is null or char_length(caption) <= 240),
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_videos (
  id uuid primary key default gen_random_uuid(),
  video_url text not null,
  storage_path text not null unique,
  title text not null check (char_length(title) between 1 and 120),
  description text check (description is null or char_length(description) <= 1000),
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists wishes_status_created_at_idx
  on public.wishes (status, created_at desc);
create index if not exists gallery_photos_public_order_idx
  on public.gallery_photos (is_published, display_order, created_at desc);
create index if not exists gallery_videos_public_order_idx
  on public.gallery_videos (is_published, display_order, created_at desc);

create or replace function public.is_wedding_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_wedding_admin() from public, anon, authenticated;
grant execute on function public.is_wedding_admin() to authenticated;

alter table public.admin_users enable row level security;
alter table public.wishes enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.gallery_videos enable row level security;

grant select on public.admin_users to authenticated;
grant select, insert, update, delete
  on public.wishes, public.gallery_photos, public.gallery_videos
  to anon, authenticated;

do $$
declare
  existing_policy record;
begin
  for existing_policy in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('admin_users', 'wishes', 'gallery_photos', 'gallery_videos')
  loop
    execute format(
      'drop policy %I on %I.%I',
      existing_policy.policyname,
      existing_policy.schemaname,
      existing_policy.tablename
    );
  end loop;
end
$$;

create policy "Admins can view their own access record"
  on public.admin_users for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Anyone can read approved wishes"
  on public.wishes for select
  to anon, authenticated
  using (status = 'approved');
create policy "Admins can read all wishes"
  on public.wishes for select
  to authenticated
  using (public.is_wedding_admin());
create policy "Visitors can submit pending wishes"
  on public.wishes for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and char_length(trim(guest_name)) between 2 and 80
    and (relation is null or char_length(relation) <= 80)
    and char_length(trim(message)) between 10 and 1000
  );
create policy "Admins can moderate wishes"
  on public.wishes for update
  to authenticated
  using (public.is_wedding_admin())
  with check (public.is_wedding_admin());
create policy "Admins can delete wishes"
  on public.wishes for delete
  to authenticated
  using (public.is_wedding_admin());

create policy "Anyone can read published gallery photos"
  on public.gallery_photos for select
  to anon, authenticated
  using (is_published);
create policy "Admins can manage gallery photos"
  on public.gallery_photos for all
  to authenticated
  using (public.is_wedding_admin())
  with check (public.is_wedding_admin());

create policy "Anyone can read published gallery videos"
  on public.gallery_videos for select
  to anon, authenticated
  using (is_published);
create policy "Admins can manage gallery videos"
  on public.gallery_videos for all
  to authenticated
  using (public.is_wedding_admin())
  with check (public.is_wedding_admin());

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values
  (
    'wedding-photos',
    'wedding-photos',
    false,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'wedding-videos',
    'wedding-videos',
    false,
    262144000,
    array['video/mp4', 'video/webm', 'video/quicktime']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Visitors can sign published wedding media" on storage.objects;
drop policy if exists "Admins can read wedding media" on storage.objects;
drop policy if exists "Admins can upload wedding media" on storage.objects;
drop policy if exists "Admins can update wedding media" on storage.objects;
drop policy if exists "Admins can delete wedding media" on storage.objects;

create policy "Visitors can sign published wedding media"
  on storage.objects for select
  to anon, authenticated
  using (
    (
      bucket_id = 'wedding-photos'
      and exists (
        select 1
        from public.gallery_photos
        where gallery_photos.storage_path = storage.objects.name
          and gallery_photos.is_published
      )
    )
    or (
      bucket_id = 'wedding-videos'
      and exists (
        select 1
        from public.gallery_videos
        where gallery_videos.storage_path = storage.objects.name
          and gallery_videos.is_published
      )
    )
  );

create policy "Admins can read wedding media"
  on storage.objects for select
  to authenticated
  using (
    bucket_id in ('wedding-photos', 'wedding-videos')
    and public.is_wedding_admin()
  );
create policy "Admins can upload wedding media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('wedding-photos', 'wedding-videos')
    and public.is_wedding_admin()
  );
create policy "Admins can update wedding media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('wedding-photos', 'wedding-videos')
    and public.is_wedding_admin()
  )
  with check (
    bucket_id in ('wedding-photos', 'wedding-videos')
    and public.is_wedding_admin()
  );
create policy "Admins can delete wedding media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('wedding-photos', 'wedding-videos')
    and public.is_wedding_admin()
  );
