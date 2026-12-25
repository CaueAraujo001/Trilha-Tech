-- Fase 2: somente depois de confirmar o frontend atualizado em produção.
begin;
revoke insert, update, delete, truncate on public.trilha_question_completions from public, anon, authenticated;
revoke insert(user_id,question_id,xp,bonus_xp,completed_at), update(user_id,question_id,xp,bonus_xp,completed_at) on public.trilha_question_completions from public, anon, authenticated;
revoke all on function public.trilha_apply_game_events(uuid,jsonb) from public, anon, authenticated;
drop policy if exists trilha_insert_own on public.trilha_question_completions;
commit;
