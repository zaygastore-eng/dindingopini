-- Run this in Supabase Dashboard > SQL Editor.
-- The server uses SUPABASE_SECRET_KEY; browser roles get no table access.
create table if not exists public.opinion_store (
  id boolean primary key default true check (id = true),
  opinions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.opinion_store enable row level security;
revoke all on table public.opinion_store from anon, authenticated;
grant select, insert, update, delete on table public.opinion_store to service_role;

create or replace function public.set_opinion_store_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists opinion_store_updated_at on public.opinion_store;
create trigger opinion_store_updated_at
before update on public.opinion_store
for each row execute function public.set_opinion_store_updated_at();
