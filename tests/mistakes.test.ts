import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMistakeStore } from '../src/services/mistakes';

function setup(){
 const remote=new Set<string>(),data=new Map<string,string>();
 const net={online:true};
 const check=()=>{if(!net.online)throw new Error('offline')};
 const repo={list:async()=>{check();return [...remote]},add:async(ids:string[])=>{check();ids.forEach(id=>remote.add(id))},remove:async(ids:string[])=>{check();ids.forEach(id=>remote.delete(id))}};
 const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v)}};
 return {remote,net,open:(user='u')=>createMistakeStore(user,repo,storage)};
}
test('erro entra na revisão sem duplicar e sai ao ser resolvido',async()=>{
 const env=setup(),store=env.open();
 await store.add('sql00');await store.add('sql00');
 assert.deepEqual(store.getSnapshot(),['sql00']);assert.deepEqual([...env.remote],['sql00']);
 await store.resolve('sql00');
 assert.deepEqual(store.getSnapshot(),[]);assert.equal(env.remote.size,0);
});
test('mudanças offline sobrevivem ao recarregar e sincronizam depois',async()=>{
 const env=setup();env.remote.add('git00');
 await env.open().sync();
 env.net.online=false;
 const offline=env.open();await offline.add('js01');await offline.resolve('git00');
 env.net.online=true;
 const again=env.open();await again.sync();
 assert.deepEqual(again.getSnapshot(),['js01']);assert.deepEqual([...env.remote],['js01']);
});
test('cada conta tem a própria lista local',async()=>{
 const env=setup();env.net.online=false;
 await env.open('a').add('sql01');
 assert.deepEqual(env.open('b').getSnapshot(),[]);
});
