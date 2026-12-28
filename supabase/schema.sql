-- Portfolio content store for Vercel Edit Mode.
-- Run this in the Supabase SQL editor, then insert the write secret:
--   insert into public.portfolio_write_auth (id, secret)
--   values ('default', 'YOUR_SUPABASE_WRITE_SECRET')
--   on conflict (id) do update set secret = excluded.secret;

create table if not exists public.portfolio_write_auth (
  id text primary key,
  secret text not null
);

alter table public.portfolio_write_auth enable row level security;
revoke all on table public.portfolio_write_auth from anon, authenticated, public;

create table if not exists public.portfolio_content (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

revoke all on table public.portfolio_content from anon, authenticated, public;
grant select on table public.portfolio_content to anon, authenticated;

drop policy if exists "Public read portfolio content" on public.portfolio_content;
create policy "Public read portfolio content"
  on public.portfolio_content
  for select
  to anon, authenticated
  using (true);

create or replace function public.upsert_portfolio_content(p_secret text, p_content jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  expected text;
begin
  select secret into expected
  from public.portfolio_write_auth
  where id = 'default';

  if expected is null or p_secret is null or expected <> p_secret then
    raise exception 'unauthorized';
  end if;

  insert into public.portfolio_content (id, content, updated_at)
  values ('default', p_content, now())
  on conflict (id) do update
    set content = excluded.content,
        updated_at = now();
end;
$$;

create or replace function public.reset_portfolio_content(p_secret text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  expected text;
begin
  select secret into expected
  from public.portfolio_write_auth
  where id = 'default';

  if expected is null or p_secret is null or expected <> p_secret then
    raise exception 'unauthorized';
  end if;

  delete from public.portfolio_content
  where id = 'default';
end;
$$;

revoke all on function public.upsert_portfolio_content(text, jsonb) from public, anon, authenticated;
revoke all on function public.reset_portfolio_content(text) from public, anon, authenticated;
grant execute on function public.upsert_portfolio_content(text, jsonb) to anon, authenticated;
grant execute on function public.reset_portfolio_content(text) to anon, authenticated;
