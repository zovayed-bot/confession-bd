-- Confession BD schema (run in Supabase SQL Editor, same project as Faceless)
create extension if not exists pgcrypto;

create table if not exists public.confessions (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('crush','secret-love','broken-heart','funny','life','campus')),
  nickname text default 'Anonymous',
  to_hint text,
  mood text default '💌',
  body text not null check (char_length(body) between 10 and 2000),
  likes int not null default 0,
  views int not null default 0,
  created_at timestamptz not null default now()
);
-- If table already existed without views:
alter table public.confessions add column if not exists views int not null default 0;

create table if not exists public.confession_comments (
  id uuid primary key default gen_random_uuid(),
  confession_id uuid not null references public.confessions(id) on delete cascade,
  nickname text default 'Anonymous',
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

create table if not exists public.confession_reports (
  id uuid primary key default gen_random_uuid(),
  confession_id uuid not null references public.confessions(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now()
);

alter table public.confessions enable row level security;
alter table public.confession_comments enable row level security;
alter table public.confession_reports enable row level security;

drop policy if exists "confessions anon select" on public.confessions;
create policy "confessions anon select" on public.confessions for select to anon, authenticated using (true);
drop policy if exists "confessions anon insert" on public.confessions;
create policy "confessions anon insert" on public.confessions for insert to anon, authenticated with check (true);
drop policy if exists "confessions anon update counters" on public.confessions;
create policy "confessions anon update counters" on public.confessions for update to anon, authenticated using (true) with check (true);

drop policy if exists "comments anon select" on public.confession_comments;
create policy "comments anon select" on public.confession_comments for select to anon, authenticated using (true);
drop policy if exists "comments anon insert" on public.confession_comments;
create policy "comments anon insert" on public.confession_comments for insert to anon, authenticated with check (true);

drop policy if exists "reports anon insert" on public.confession_reports;
create policy "reports anon insert" on public.confession_reports for insert to anon, authenticated with check (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.confessions to anon, authenticated;
grant select, insert on public.confession_comments to anon, authenticated;
grant insert on public.confession_reports to anon, authenticated;

create or replace function public.increment_confession_likes(cid uuid)
returns void language sql security definer set search_path = public as $$
  update public.confessions set likes = likes + 1 where id = cid;
$$;

create or replace function public.increment_confession_views(cid uuid)
returns void language sql security definer set search_path = public as $$
  update public.confessions set views = views + 1 where id = cid;
$$;

grant execute on function public.increment_confession_likes(uuid) to anon, authenticated;
grant execute on function public.increment_confession_views(uuid) to anon, authenticated;
