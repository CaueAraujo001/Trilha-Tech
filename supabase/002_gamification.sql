-- Trilha Tech v6. Execute após 001_progress.sql, antes de publicar o frontend.
-- A migração é aditiva: não altera os XP ou datas existentes.
begin;
alter table public.trilha_question_completions
  add column if not exists bonus_xp integer not null default 0 check (bonus_xp >= 0 and bonus_xp <= 60);
create table if not exists public.trilha_game_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  streak integer not null default 0 check (streak >= 0),
  best integer not null default 0 check (best >= streak),
  revision bigint not null default 0
);
create table if not exists public.trilha_game_receipts (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid not null,
  primary key (user_id, event_id)
);
alter table public.trilha_game_state enable row level security;
alter table public.trilha_game_receipts enable row level security;
revoke all on public.trilha_game_state, public.trilha_game_receipts from anon, authenticated;
-- Existing completion policies stay intact for unsynced v5 migrations.
-- Clients cannot write the server-awarded bonus column or choose a timestamp.
revoke insert on public.trilha_question_completions from authenticated;
grant insert(user_id, question_id, xp) on public.trilha_question_completions to authenticated;
-- New awards compute XP and streak atomically on the server.
create or replace function public.trilha_apply_game_events(p_expected_user uuid,p_events jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  event jsonb;
  event_id uuid;
  qid text;
  parts text[];
  kind text;
  current_streak integer;
  best_streak integer;
  rev bigint;
  reward integer;
  bonus integer;
  affected integer;
  result_rows jsonb;
begin
  if uid is null or p_expected_user is distinct from uid then raise exception 'Autenticação necessária' using errcode = '42501'; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then raise exception 'Eventos inválidos'; end if;
  if jsonb_array_length(p_events) > 100 then raise exception 'Limite de eventos excedido'; end if;
  insert into public.trilha_game_state(user_id) values(uid) on conflict do nothing;
  select s.streak,s.best,s.revision into current_streak,best_streak,rev
    from public.trilha_game_state s where s.user_id=uid for update;
  for event in select value from jsonb_array_elements(p_events) loop
    event_id := (event->>'id')::uuid;
    kind := event->>'kind';
    if event_id is null or kind is null or kind not in ('correct','reset') then raise exception 'Evento inválido'; end if;
    if kind = 'correct' then
      qid := event->>'question_id';
      parts := regexp_match(qid, '^(sql|git|python|js|docker|ansible|terraform)([01])(0|[1-9][0-9]?)$');
      if parts is null or parts[3]::integer >= (case when parts[2]='0' then 13 else 12 end) then
        raise exception 'Questão inválida';
      end if;
    end if;
    insert into public.trilha_game_receipts(user_id,event_id) values(uid,event_id) on conflict do nothing;
    get diagnostics affected = row_count;
    if affected = 0 then continue; end if;
    rev := rev + 1;
    if kind='reset' then
      current_streak := 0;
      continue;
    end if;
    bonus := case current_streak+1 when 3 then 5 when 5 then 10 when 10 then 25 when 15 then 40 when 20 then 60 else 0 end;
    reward := case when parts[2]='0' then 10 else 20 end + bonus;
    insert into public.trilha_question_completions(user_id,question_id,xp,bonus_xp)
      values(uid,qid,reward,bonus) on conflict(user_id,question_id) do nothing;
    get diagnostics affected = row_count;
    if affected > 0 then
      current_streak := current_streak+1;
      best_streak := greatest(best_streak,current_streak);
    end if;
  end loop;
  update public.trilha_game_state set streak=current_streak,best=best_streak,revision=rev where user_id=uid;
  select coalesce(jsonb_agg(jsonb_build_object('question_id',c.question_id,'xp',c.xp,'bonus_xp',c.bonus_xp,'completed_at',c.completed_at) order by c.completed_at,c.question_id),'[]'::jsonb)
    into result_rows from public.trilha_question_completions c where c.user_id=uid;
  return jsonb_build_object('rows',result_rows,'streak',current_streak,'best',best_streak,'revision',rev);
end;
$$;
revoke all on function public.trilha_apply_game_events(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.trilha_apply_game_events(uuid,jsonb) to authenticated;
commit;
