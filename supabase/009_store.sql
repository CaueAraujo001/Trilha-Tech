-- v8.0 etapa 2: loja. Preços, saldo e compras decididos só no servidor.
create table public.trilha_store_items (
  id text primary key, slot text not null check (slot in ('avatar','banner','theme')), price integer not null check (price > 0)
);
insert into public.trilha_store_items (id, slot, price) values
  ('av-ninja','avatar',50),('av-slime','avatar',50),('av-robot','avatar',150),('av-astro','avatar',150),('av-wizard','avatar',400),('av-dragon','avatar',1000),
  ('bn-forest','banner',50),('bn-ninja','banner',150),('bn-neon','banner',150),('bn-space','banner',400),
  ('th-forest','theme',150),('th-space','theme',400),('th-cyber','theme',1000);
create table public.trilha_purchases (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.trilha_store_items(id),
  price integer not null, created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
create table public.trilha_equipped (
  user_id uuid not null references auth.users(id) on delete cascade,
  slot text not null check (slot in ('avatar','banner','theme')),
  item_id text not null references public.trilha_store_items(id),
  primary key (user_id, slot)
);
alter table public.trilha_store_items enable row level security;
alter table public.trilha_purchases enable row level security;
alter table public.trilha_equipped enable row level security;
revoke all on public.trilha_store_items, public.trilha_purchases, public.trilha_equipped from public, anon, authenticated;
grant select on public.trilha_store_items, public.trilha_purchases, public.trilha_equipped to authenticated;
create policy trilha_items_read on public.trilha_store_items for select to authenticated using (true);
create policy trilha_purchases_own on public.trilha_purchases for select to authenticated using ((select auth.uid()) = user_id);
create policy trilha_equipped_own on public.trilha_equipped for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.trilha_coin_balance()
returns integer language sql stable security invoker set search_path = '' as $$
  select (coalesce((select sum(c.xp - coalesce(c.bonus_xp,0)) from public.trilha_question_completions c where c.user_id = (select auth.uid())),0)
        - coalesce((select sum(p.price) from public.trilha_purchases p where p.user_id = (select auth.uid())),0))::integer;
$$;

create function public.trilha_buy_item(p_item text)
returns integer language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); cost integer;
begin
  if uid is null then raise exception 'Autenticação necessária' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 8));
  select i.price into cost from public.trilha_store_items i where i.id = p_item;
  if cost is null then raise exception 'Item inexistente'; end if;
  if not exists (select 1 from public.trilha_purchases p where p.user_id = uid and p.item_id = p_item) then
    if public.trilha_coin_balance() < cost then raise exception 'Saldo insuficiente'; end if;
    insert into public.trilha_purchases (user_id, item_id, price) values (uid, p_item, cost);
  end if;
  return public.trilha_coin_balance();
end $$;

create function public.trilha_equip_item(p_slot text, p_item text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Autenticação necessária' using errcode = '42501'; end if;
  if p_item is null then
    delete from public.trilha_equipped e where e.user_id = uid and e.slot = p_slot;
    return;
  end if;
  if not exists (select 1 from public.trilha_purchases p join public.trilha_store_items i on i.id = p.item_id
                 where p.user_id = uid and p.item_id = p_item and i.slot = p_slot) then
    raise exception 'Item não adquirido';
  end if;
  insert into public.trilha_equipped (user_id, slot, item_id) values (uid, p_slot, p_item)
    on conflict (user_id, slot) do update set item_id = excluded.item_id;
end $$;
revoke all on function public.trilha_buy_item(text), public.trilha_equip_item(text,text) from public, anon;
grant execute on function public.trilha_buy_item(text), public.trilha_equip_item(text,text) to authenticated;
