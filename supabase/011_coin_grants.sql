-- Créditos manuais de moedas (só o administrador do banco insere).
create table public.trilha_coin_grants (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  coins integer not null, reason text not null, created_at timestamptz not null default now()
);
alter table public.trilha_coin_grants enable row level security;
revoke all on public.trilha_coin_grants from public, anon, authenticated;
grant select on public.trilha_coin_grants to authenticated;
create policy trilha_grants_own on public.trilha_coin_grants for select to authenticated using ((select auth.uid()) = user_id);
create or replace function public.trilha_coin_balance()
returns integer language sql stable security invoker set search_path = '' as $$
  select (coalesce((select sum(c.xp - coalesce(c.bonus_xp,0)) from public.trilha_question_completions c where c.user_id = (select auth.uid())),0)
        + coalesce((select sum(a.coins) from public.trilha_season_awards a where a.user_id = (select auth.uid())),0)
        + coalesce((select sum(g.coins) from public.trilha_coin_grants g where g.user_id = (select auth.uid())),0)
        - coalesce((select sum(p.price) from public.trilha_purchases p where p.user_id = (select auth.uid())),0))::integer;
$$;
