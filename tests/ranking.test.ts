import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('ranking: prêmios, virada em Brasília e filtro de apelido no servidor',()=>{
 const sql=readFileSync(new URL('../supabase/010_ranking.sql',import.meta.url),'utf8');
 assert.match(sql,/array\[200,100,50\]/);
 assert.match(sql,/America\/Sao_Paulo/);
 assert.match(sql,/trilha_profiles_nickname before insert or update/);
});
