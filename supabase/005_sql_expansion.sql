-- v7.2: SQL passa a ter 19 questões no Iniciante e 18 no Intermediário. Só amplia o limite aceito.
-- Aplicado em produção como migração trilha_sql_expansion_limits.
do $do$
declare def text; novo text;
begin
  def := pg_get_functiondef('trilha_private.apply_verified_events'::regproc);
  novo := replace(def,
    $$(case when parts[2]='0' then 13 else 12 end)$$,
    $$(case when parts[1]='sql' then (case when parts[2]='0' then 19 else 18 end) when parts[2]='0' then 13 else 12 end)$$);
  if novo = def then raise exception 'Trecho do limite não encontrado'; end if;
  execute novo;
end
$do$;
