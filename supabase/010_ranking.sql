-- v8.0 etapa 3: ranking opcional e temporadas de 15 dias (virada à meia-noite de Brasília).
create extension if not exists pg_cron;

create table public.trilha_ranking_optin (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now()
);
create table public.trilha_seasons (season integer primary key, settled_at timestamptz not null default now());
create table public.trilha_season_awards (
  season integer not null references public.trilha_seasons(season),
  place integer not null check (place between 1 and 3),
  user_id uuid not null references auth.users(id) on delete cascade,
  score integer not null, coins integer not null,
  primary key (season, place), unique (season, user_id)
);
alter table public.trilha_ranking_optin enable row level security;
alter table public.trilha_seasons enable row level security;
alter table public.trilha_season_awards enable row level security;
revoke all on public.trilha_ranking_optin, public.trilha_seasons, public.trilha_season_awards from public, anon, authenticated;
grant select, delete on public.trilha_ranking_optin to authenticated;
grant insert (user_id) on public.trilha_ranking_optin to authenticated;
grant select on public.trilha_season_awards to authenticated;
create policy trilha_optin_read on public.trilha_ranking_optin for select to authenticated using ((select auth.uid()) = user_id);
create policy trilha_optin_join on public.trilha_ranking_optin for insert to authenticated
  with check ((select auth.uid()) = user_id and exists (select 1 from public.trilha_profiles p where p.user_id = (select auth.uid())));
create policy trilha_optin_leave on public.trilha_ranking_optin for delete to authenticated using ((select auth.uid()) = user_id);
create policy trilha_awards_own on public.trilha_season_awards for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.trilha_coin_balance()
returns integer language sql stable security invoker set search_path = '' as $$
  select (coalesce((select sum(c.xp - coalesce(c.bonus_xp,0)) from public.trilha_question_completions c where c.user_id = (select auth.uid())),0)
        + coalesce((select sum(a.coins) from public.trilha_season_awards a where a.user_id = (select auth.uid())),0)
        - coalesce((select sum(p.price) from public.trilha_purchases p where p.user_id = (select auth.uid())),0))::integer;
$$;

create function trilha_private.season_of(p_now timestamptz) returns integer language sql immutable set search_path = '' as $$
  select floor(((p_now at time zone 'America/Sao_Paulo')::date - date '2026-12-25') / 15.0)::integer;
$$;
create function trilha_private.season_start(p_season integer) returns timestamptz language sql immutable set search_path = '' as $$
  select (date '2026-12-25' + p_season * 15)::timestamp at time zone 'America/Sao_Paulo';
$$;

-- Placar de quem participa: XP total, acertos ou XP dentro da temporada.
create function trilha_private.scores(p_board text, p_season integer)
returns table (place integer, user_id uuid, score integer) language sql stable security definer set search_path = '' as $$
  select (row_number() over (order by s.score desc, s.reached, s.user_id))::integer, s.user_id, s.score
  from (
    select c.user_id, (case when p_board = 'answers' then count(*) else sum(c.xp) end)::integer as score, max(c.completed_at) as reached
    from public.trilha_question_completions c
    join public.trilha_ranking_optin o on o.user_id = c.user_id
    where p_board <> 'season' or (c.completed_at >= trilha_private.season_start(p_season) and c.completed_at < trilha_private.season_start(p_season + 1))
    group by c.user_id
  ) s where s.score > 0;
$$;

create function trilha_private.settle_seasons(p_now timestamptz default now())
returns void language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('trilha-seasons', 0));
  for n in 0 .. trilha_private.season_of(p_now) - 1 loop
    insert into public.trilha_seasons (season) values (n) on conflict do nothing;
    if found then
      insert into public.trilha_season_awards (season, place, user_id, score, coins)
      select n, s.place, s.user_id, s.score, (array[200,100,50])[s.place]
      from trilha_private.scores('season', n) s where s.place <= 3;
    end if;
  end loop;
end $$;

create function public.trilha_ranking(p_board text)
returns table (place integer, nickname text, avatar text, total_xp integer, score integer, is_me boolean)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare uid uuid := auth.uid(); current_season integer := trilha_private.season_of(now());
begin
  if uid is null then raise exception 'Autenticação necessária' using errcode = '42501'; end if;
  if p_board is null or p_board not in ('season','previous','xp','answers') then raise exception 'Placar inválido'; end if;
  perform trilha_private.settle_seasons();
  return query
  with board as (
    select s.place, s.user_id, s.score from trilha_private.scores(p_board, current_season) s where p_board <> 'previous'
    union all
    select a.place, a.user_id, a.score from public.trilha_season_awards a
      join public.trilha_ranking_optin o on o.user_id = a.user_id
      where p_board = 'previous' and a.season = current_season - 1
  )
  select b.place, p.nickname, e.item_id,
    (select coalesce(sum(c.xp),0)::integer from public.trilha_question_completions c where c.user_id = b.user_id),
    b.score, b.user_id = uid
  from board b
  join public.trilha_profiles p on p.user_id = b.user_id
  left join public.trilha_equipped e on e.user_id = b.user_id and e.slot = 'avatar'
  where b.place <= 10 or b.user_id = uid
  order by b.place;
end $$;

create function public.trilha_season_ends() returns timestamptz language sql stable security definer set search_path = '' as $$
  select trilha_private.season_start(trilha_private.season_of(now()) + 1);
$$;

-- Filtro de apelidos ofensivos ou que se passam pela equipe.
create function trilha_private.check_nickname() returns trigger language plpgsql set search_path = '' as $$
declare plain text;
begin
  plain := translate(lower(new.nickname), 'áàâãäéèêëíìîïóòôõöúùûüçñ013457_', 'aaaaaeeeeiiiiooooouuuucnoieast');
  if plain ~ '(porra|caralh|buceta|boceta|putaria|punheta|piroca|arrombad|viado|viadinho|boiola|sapatao|vagabund|cuzao|fdp|foder|fodase|estupr|pedofil|nazi|hitler|racist|macaco|retardad|mongoloid|fuck|shit|bitch|nigg|faggot|porn|admin|moderador|nextcode|suporte)'
     or plain ~ '^(cu|puta|puto|rola|pau|pinto|gay|kkk|sex|sexo)$' then
    raise exception 'Apelido não permitido' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger trilha_profiles_nickname before insert or update of nickname on public.trilha_profiles
  for each row execute function trilha_private.check_nickname();

revoke all on function trilha_private.season_of(timestamptz), trilha_private.season_start(integer), trilha_private.scores(text,integer),
  trilha_private.settle_seasons(timestamptz), trilha_private.check_nickname() from public, anon, authenticated;
revoke all on function public.trilha_ranking(text), public.trilha_season_ends() from public, anon;
grant execute on function public.trilha_ranking(text), public.trilha_season_ends() to authenticated;

-- 00:05 em Brasília, todos os dias; só premia temporadas encerradas e ainda não premiadas.
select cron.schedule('trilha-temporadas', '5 3 * * *', 'select trilha_private.settle_seasons()');
