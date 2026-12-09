-- Run this once in Supabase Dashboard > SQL Editor.
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  category text not null check (category in ('childcare', 'products', 'campus')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;

grant select, insert on public.posts to anon, authenticated;

drop policy if exists "Anyone can read chatboard posts" on public.posts;
create policy "Anyone can read chatboard posts"
  on public.posts for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can create chatboard posts" on public.posts;
create policy "Anyone can create chatboard posts"
  on public.posts for insert
  to anon, authenticated
  with check (true);

do $$
begin
  alter publication supabase_realtime add table public.posts;
exception
  when duplicate_object then null;
end $$;