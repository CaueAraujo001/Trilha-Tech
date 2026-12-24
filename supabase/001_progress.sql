-- Trilha Tech v4: Execute uma vez no SQL Editor do projeto Supabase.
-- Não remove nem altera usuários do Supabase Auth.
begin;
create table if not exists public.trilha_question_completions (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question_id text not null check (question_id ~ '^[a-z][a-z0-9]{1,64}$'),
  xp integer not null check (xp between 0 and 100000),
  completed_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
alter table public.trilha_question_completions enable row level security;
revoke all on table public.trilha_question_completions from anon, authenticated;
grant select, insert on table public.trilha_question_completions to authenticated;
drop policy if exists "trilha_read_own" on public.trilha_question_completions;
create policy "trilha_read_own" on public.trilha_question_completions
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "trilha_insert_own" on public.trilha_question_completions;
create policy "trilha_insert_own" on public.trilha_question_completions
  for insert to authenticated with check ((select auth.uid()) = user_id);
commit;
