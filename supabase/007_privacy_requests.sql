-- v7.4: pedidos de privacidade (LGPD). Leitura pelo responsável no painel do Supabase.
create table if not exists public.trilha_privacy_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('acesso','correcao','exclusao','outro')),
  message text not null default '' check (char_length(message) <= 2000),
  created_at timestamptz not null default now()
);
create unique index if not exists trilha_privacy_requests_daily
  on public.trilha_privacy_requests (user_id, kind, ((created_at at time zone 'UTC')::date));
alter table public.trilha_privacy_requests enable row level security;
revoke all on public.trilha_privacy_requests from public, anon, authenticated;
grant select on public.trilha_privacy_requests to authenticated;
grant insert (kind, message) on public.trilha_privacy_requests to authenticated;
create policy trilha_privacy_select_own on public.trilha_privacy_requests
  for select to authenticated using ((select auth.uid()) = user_id);
create policy trilha_privacy_insert_own on public.trilha_privacy_requests
  for insert to authenticated with check ((select auth.uid()) = user_id);
