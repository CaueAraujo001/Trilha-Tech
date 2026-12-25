-- v7.3: questões erradas para revisão. Não altera XP nem conclusões.
create table if not exists public.trilha_question_mistakes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question_id text not null check (question_id ~ '^(sql|git|python|js|docker|ansible|terraform)[01](0|[1-9][0-9]?)$'),
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
alter table public.trilha_question_mistakes enable row level security;
revoke all on public.trilha_question_mistakes from public, anon, authenticated;
grant select, insert, delete on public.trilha_question_mistakes to authenticated;
create policy trilha_mistakes_select_own on public.trilha_question_mistakes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy trilha_mistakes_insert_own on public.trilha_question_mistakes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy trilha_mistakes_delete_own on public.trilha_question_mistakes
  for delete to authenticated using ((select auth.uid()) = user_id);
