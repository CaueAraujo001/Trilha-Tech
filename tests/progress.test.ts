import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ProgressStore,migrateLegacy,type Completion,type ProgressRepository,type StorageLike } from '../src/services/progress';
import { Q,T,questionIds,questionKey } from '../src/data/catalog';
import { corrigir } from '../src/utils/validator';
class Memory implements StorageLike {
  private values=new Map<string,string>();
  getItem(k:string){return this.values.get(k)??null}
  setItem(k:string,v:string){this.values.set(k,v)}
}
class FakeRepo implements ProgressRepository {
  rows=new Map<string,Map<string,number>>();
  unavailable=false;
  async list(userId:string):Promise<Completion[]>{
    if(this.unavailable)throw new Error('Network unavailable');
    return Array.from(this.rows.get(userId)||[],([question_id,xp])=>({question_id,xp}));
  }
  async add(userId:string,rows:Completion[]){
    if(this.unavailable)throw new Error('Network unavailable');
    const store=this.rows.get(userId)||new Map<string,number>();this.rows.set(userId,store);
    for(const r of rows)if(!store.has(r.question_id))store.set(r.question_id,r.xp);
  }
}
const ids=new Set(['sql00','sql01','git10']);
test('catálogo original: tecnologias, níveis e IDs únicos',()=>{
 assert.equal(Object.keys(T).length,7);
 assert.equal(questionIds.size,Object.values(Q).flat(2).length);
 assert.equal(questionIds.size,112);
 assert.equal(questionKey('sql',0,0),'sql00');
 assert(corrigir(Q.sql[0][0],'SELECT nome, email FROM clientes;')[0]);
 assert(!corrigir(Q.sql[0][0],'SELECT x FROM clientes;')[0]);
});
test('importação do progresso antigo conserva o total de XP',()=>{
 const legacy={feitas:{sql00:1,sql01:1,invalid:1},pontos:37};
 const migrated=migrateLegacy(legacy,ids);
 assert.equal(Object.values(migrated).reduce((a,b)=>a+b,0),37);
 assert.deepEqual(Object.keys(migrated),['sql00','sql01']);
});
test('sincronização reúne questões de dois dispositivos e não duplica',async()=>{
 const repo=new FakeRepo(),a=new Memory(),b=new Memory();
 a.setItem('trilha:u',JSON.stringify({feitas:{sql00:1},pontos:10}));
 const storeA=new ProgressStore('u',a,repo,ids);await storeA.sync();
 const storeB=new ProgressStore('u',b,repo,ids);await storeB.sync();
 assert.equal(storeB.getSnapshot().points,10);
 assert.equal(storeB.complete('sql00',12),false);
 assert.equal(storeB.complete('sql01',12),true);await storeB.sync();
 await storeA.sync();assert.equal(storeA.getSnapshot().points,22);
 assert.equal(storeA.getSnapshot().status,'synced');
 assert.equal((await repo.list('u')).length,2);
});
test('sem internet, guarda local; reconexão envia e recupera',async()=>{
 const storage=new Memory(),repo=new FakeRepo();
 let online=false;
 const store=new ProgressStore('u',storage,repo,ids,()=>online);
 assert(store.complete('sql00',10));await store.sync();
 assert.equal(store.getSnapshot().status,'offline');
 assert.equal(new ProgressStore('u',storage,repo,ids).getSnapshot().points,10);
 online=true;await store.sync();
 assert.equal(store.getSnapshot().status,'synced');
 assert.equal((await repo.list('u')).length,1);
});
test('falha do servidor não apaga progresso pendente',async()=>{
 const storage=new Memory(),repo=new FakeRepo();repo.unavailable=true;
 const store=new ProgressStore('u',storage,repo,ids);store.complete('sql00',10);await store.sync();
 assert.equal(store.getSnapshot().status,'error');assert.equal(store.getSnapshot().points,10);
 repo.unavailable=false;await store.sync();assert.equal(store.getSnapshot().status,'synced');
});
test('contas diferentes não compartilham cache local ou registros',async()=>{
 const storage=new Memory(),repo=new FakeRepo();
 const a=new ProgressStore('a',storage,repo,ids);a.complete('sql00',10);await a.sync();
 const b=new ProgressStore('b',storage,repo,ids);await b.sync();
 assert.equal(b.getSnapshot().points,0);assert.deepEqual(await repo.list('b'),[]);
 assert.equal(b.complete('inexistente',10),false);
});
test('conflito de XP no mesmo id mantém o primeiro valor remoto',async()=>{
 const repo=new FakeRepo(),storage=new Memory();await repo.add('u',[{question_id:'sql00',xp:14}]);
 storage.setItem('trilha:u',JSON.stringify({feitas:{sql00:1},pontos:10}));
 const store=new ProgressStore('u',storage,repo,ids);await store.sync();
 assert.equal(store.getSnapshot().points,14);assert.equal((await repo.list('u')).length,1);
});
