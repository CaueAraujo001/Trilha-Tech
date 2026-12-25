import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AVATARS,ITEMS } from '../src/data/store';

test('preços da tela são iguais aos do servidor',()=>{
 const sql=readFileSync(new URL('../supabase/009_store.sql',import.meta.url),'utf8');
 const server=[...sql.matchAll(/\('((?:av|bn|th)-[a-z]+)','(avatar|banner|theme)',(\d+)\)/g)].map(m=>m.slice(1).join(':'));
 assert.deepEqual(server.sort(),ITEMS.map(i=>i.id+':'+i.slot+':'+i.price).sort());
});
test('todo avatar tem arte 8x8 com cores definidas',()=>{
 for(const item of ITEMS.filter(i=>i.slot==='avatar')){
  const art=AVATARS[item.id];assert.equal(art.rows.length,8);
  for(const row of art.rows){assert.equal(row.length,8,item.id);for(const c of row)assert(c==='.'||art.colors[c],item.id+' '+c)}
 }
});
