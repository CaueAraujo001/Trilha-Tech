-- v8.0 etapa 1: apelido e saldo de moedas. Não altera XP nem conclusões.
create table if not exists public.trilha_profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nickname text not null check (nickname ~ '^[A-Za-zÀ-ÖØ-öø-ÿ0-9_]{3,20}$'),
  updated_at timestamptz not null default now()
);
create unique index if not exists trilha_profiles_nickname on public.trilha_profiles (lower(nickname));
alter table public.trilha_profiles enable row level security;
revoke all on public.trilha_profiles from public, anon, authenticated;
grant select on public.trilha_profiles to authenticated;
grant insert (user_id, nickname), update (user_id, nickname) on public.trilha_profiles to authenticated;
create policy trilha_profiles_select_own on public.trilha_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy trilha_profiles_insert_own on public.trilha_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy trilha_profiles_update_own on public.trilha_profiles
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Moedas: 10 (Iniciante) ou 20 (Intermediário) por questão, sem o bônus de sequência.
-- Calculadas das conclusões, que só o servidor grava; inclui o progresso já conquistado.
create or replace function public.trilha_coin_balance()
returns integer language sql stable security invoker set search_path = '' as $$
  select coalesce(sum(c.xp - coalesce(c.bonus_xp, 0)), 0)::integer
  from public.trilha_question_completions c where c.user_id = (select auth.uid());
$$;
revoke all on function public.trilha_coin_balance() from public, anon;
grant execute on function public.trilha_coin_balance() to authenticated;
