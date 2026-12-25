import {test} from 'node:test';
import assert from 'node:assert/strict';
import { achievements, baseFor, bonusFor, levelInfo, projectGame, type GameEvent, type GameRemote, type GameCompletion } from '../src/services/gamification';
import { ProgressStore,type StorageLike,type ProgressRepository } from '../src/services/progress';
import { Q,T,questionIds,questionKey } from '../src/data/catalog';
import { activityHistory, dashboardAchievements, profileStats } from '../src/components/Profile';
class Memory implements StorageLike {
 private map=new Map<string,string>();
 getItem(k:string){return this.map.get(k)??null}
 setItem(k:string,v:string){this.map.set(k,v)}
}
class Server {
 users=new Map<string,{rows:Map<string,GameCompletion>;streak:number;best:number;revision:number;receipts:Set<string>}>();
 failAfterCommit=false;
 repo(user:string):ProgressRepository {
  const state=this.users.get(user)||{rows:new Map<string,GameCompletion>(),streak:0,best:0,revision:0,receipts:new Set<string>()};
  this.users.set(user,state);
  return {
   list:async id=>{assert.equal(id,user);return [...state.rows.values()]},
   add:async(id,rows)=>{assert.equal(id,user);for(const row of rows)if(!state.rows.has(row.question_id))state.rows.set(row.question_id,{...row,completed_at:'2026-12-25T02:00:00Z'})},
   applyGame:async(id,events):Promise<GameRemote>=>{
    assert.equal(id,user);
    for(const e of events){
     if(state.receipts.has(e.id))continue;
     state.receipts.add(e.id);state.revision++;
     if(e.kind==='reset'){state.streak=0;continue}
     const id=e.question_id!;assert(questionIds.has(id));
     if(state.rows.has(id))continue;
     // Independent server model checks the approved award schedule.
     ++state.streak;state.best=Math.max(state.best,state.streak);
     const bonus=([ [3,5],[5,10],[10,25],[15,40],[20,60] ].find(pair=>pair[0]===state.streak)?.[1])||0;
     state.rows.set(id,{question_id:id,xp:(/^[a-z]+1/.test(id)?20:10)+bonus,bonus_xp:bonus,completed_at:'2026-12-25T02:00:00Z'});
    }
    if(this.failAfterCommit){this.failAfterCommit=false;throw new Error('Connection lost after commit')}
    return {rows:[...state.rows.values()],streak:state.streak,best:state.best,revision:state.revision};
   }
  };
 }
}
const tick=()=>new Promise(r=>setTimeout(r,0));
async function sync(store:ProgressStore){await store.sync();await tick();await store.sync();await tick()}
test('limiares e títulos aprovados, incluindo nível máximo',()=>{
 const thresholds=[0,100,250,450,700,1000,1350,1750,2200,2500];
 thresholds.forEach((xp,i)=>{assert.equal(levelInfo(xp).level,i+1);if(i)assert.equal(levelInfo(xp-1).level,i)});
 assert.equal(levelInfo(750).remaining,250);assert.equal(levelInfo(2500).progress,100);assert.equal(levelInfo(10000).next,null);
});
test('XP por dificuldade, bônus somente nos cinco marcos e reset',()=>{
 assert.equal(baseFor('docker012'),10);assert.equal(baseFor('docker111'),20);
 assert.deepEqual(Array.from({length:21},(_,i)=>bonusFor(i)).filter(Boolean),[5,10,25,40,60]);
 const ids=[...questionIds].slice(0,21);
 const events:GameEvent[]=ids.map((id,i)=>({id:String(i),kind:'correct',question_id:id}));
 const result=projectGame({}, {streak:0,best:0},events);
 assert.equal(result.streak,21);assert.equal(result.best,21);
 assert.equal(Object.values(result.records).reduce((a,b)=>a+b,0),ids.reduce((a,id)=>a+baseFor(id),0)+140);
 const reset=projectGame(result.records,result,[{id:'r',kind:'reset'},{id:'d',kind:'correct',question_id:ids[0]}]);
 assert.equal(reset.streak,0);assert.equal(reset.best,21);
});
test('progresso legado conserva XP; eventos e sequência sobrevivem offline e sincronização',async()=>{
 const server=new Server(),storage=new Memory();let online=false;
 storage.setItem('trilha:u',JSON.stringify({feitas:{sql00:true},pontos:49}));
 let store=new ProgressStore('u',storage,server.repo('u'),questionIds,()=>online);
 assert(store.award('sql01'));assert(store.award('sql02'));assert(store.award('sql03'));
 assert.equal(store.getSnapshot().points,84);assert.equal(store.getSnapshot().streak,3);
 assert.equal(store.award('sql03'),false);store.dispose();await tick();
 store=new ProgressStore('u',storage,server.repo('u'),questionIds,()=>online);
 assert.equal(store.getSnapshot().best,3);
 online=true;await sync(store);assert.equal(store.getSnapshot().points,84);assert.equal(store.getSnapshot().history.length,4);
 assert.equal(store.getSnapshot().status,'synced');
 const other=new ProgressStore('u',new Memory(),server.repo('u'),questionIds);await sync(other);
 assert.equal(other.getSnapshot().streak,3);assert.equal(other.getSnapshot().points,84);
 other.resetStreak();await sync(other);await sync(store);
 assert.equal(store.getSnapshot().streak,0);assert.equal(store.getSnapshot().best,3);
 assert(store.award('sql10'));await sync(store);assert.equal(store.getSnapshot().points,104);
 assert.equal(store.getSnapshot().streak,1);
});
test('reenvio após falha de rede não duplica XP ou sequência; contas isoladas',async()=>{
 const server=new Server(),storage=new Memory();let online=false;
 const store=new ProgressStore('a',storage,server.repo('a'),questionIds,()=>online);
 store.award('git00');store.award('git01');store.award('git02');
 await tick();online=true;server.failAfterCommit=true;await store.sync();await tick();
 assert.equal(store.getSnapshot().status,'error');
 await sync(store);assert.equal(store.getSnapshot().points,35);assert.equal(store.getSnapshot().streak,3);
 assert.equal(server.users.get('a')!.rows.size,3);assert.equal(server.users.get('a')!.receipts.size,3);
 const other=new ProgressStore('b',storage,server.repo('b'),questionIds);await sync(other);assert.equal(other.getSnapshot().points,0);assert.equal(other.getSnapshot().best,0);
});
test('mesma questão em dois dispositivos é creditada uma única vez',async()=>{
 const server=new Server();let online=false;
 const a=new ProgressStore('u',new Memory(),server.repo('u'),questionIds,()=>online);
 const b=new ProgressStore('u',new Memory(),server.repo('u'),questionIds,()=>online);
 a.award('python10');b.award('python10');await tick();online=true;
 await sync(a);await sync(b);await sync(a);
 assert.equal(a.getSnapshot().points,20);assert.equal(b.getSnapshot().points,20);
 assert.equal(b.getSnapshot().streak,1);assert.equal(server.users.get('u')!.rows.size,1);
});
test('20 conquistas calculadas a partir de métricas reais; histórico sem registros fictícios',()=>{
 const records=Object.fromEntries([...questionIds].map(id=>[id,20]));
 const stats=profileStats(records);
 assert.equal(stats.done,187);assert.equal(stats.technologies.length,7);
 assert.equal(achievements(records,3500,20).filter(b=>b.unlocked).length,20);
 const empty={records:{},points:0,streak:0,best:0,history:[],status:'synced' as const,cacheSaved:true};
 assert.equal(dashboardAchievements(empty).filter(b=>b.unlocked).length,0);assert.deepEqual(activityHistory(empty),[]);
 const snap={...empty,records:{sql00:10,sql01:15},history:[{question_id:'sql00',xp:10,completed_at:'2026-12-25T02:00:00Z'},{question_id:'sql01',xp:15,bonus_xp:5,completed_at:'2026-12-25T02:15:00Z'}]};
 assert.deepEqual(activityHistory(snap).map(({date,done,xp,bonus})=>({date,done,xp,bonus})),[{date:'24/12/2026',done:2,xp:25,bonus:5}]);
 assert.deepEqual(Object.keys(T).map(id=>[Q[id][0].length,Q[id][1].length]),[[19,18],...Array(6).fill([13,12])]);
 assert(questionIds.has(questionKey('sql',1,11)));
});

// Use an independent fixture rather than deriving the baseline from today's catalog.
const originalTechs=['sql','git','python','js','docker','ansible','terraform'];
const originalQuestions=originalTechs.flatMap(tech=>
 [13,12].flatMap((count,level)=>Array.from({length:count},(_,index)=>tech+level+index)));
const originalRecords=()=>Object.fromEntries(originalQuestions.map(id=>[id,10]));
const badgeMap=(records:Record<string,number>,points=3500,best=20)=>
 Object.fromEntries(achievements(records,points,best).map(b=>[b.id,b.unlocked]));
test('conquistas v6.0 preservadas com questões e tecnologias novas',()=>{
 const original=originalRecords();
 const expanded={...original,sql013:10,python112:20,linux00:10,linux01:10};
 const before=badgeMap(original),after=badgeMap(expanded);
 assert.equal(Object.keys(before).length,20);
 assert(Object.values(before).every(Boolean));
 assert.deepEqual(after,before);
 assert.equal(after['master-linux'],undefined);
 assert(originalQuestions.every(id=>questionIds.has(id)));
});
test('questões novas não substituem as originais no domínio ou mestria',()=>{
 const records=originalRecords();
 delete records.sql012;
 records.sql013=10;
 records.linux00=10;
 const badges=badgeMap(records);
 assert(Object.keys(records).length>=175);
 assert.equal(badges.all,false);
 assert.equal(badges['master-sql'],false);
 assert.equal(badges['master-git'],true);
 assert.equal(badges.explorer,true);
 assert.equal(badges.hundred,true);
});
test('explorador exige cada tecnologia original e aceita registro sem XP legado',()=>{
 const records=Object.fromEntries(originalTechs.map(tech=>[tech+'00',0]));
 assert.equal(badgeMap(records,0,0).explorer,true);
 delete records.terraform00;
 records.terraform013=10;
 records.linux00=10;
 assert.equal(badgeMap(records,0,0).explorer,false);
 records.terraform00=0;
 assert.equal(badgeMap(records,0,0).explorer,true);
});

test('modo verificado não importa XP arbitrário nem apaga cache legado',async()=>{
 const server=new Server(),storage=new Memory();
 const old=JSON.stringify({records:{sql00:99999},pending:[]});
 storage.setItem('trilha-progress-v2:u',old);
 const repo=server.repo('u');repo.verified=true;
 const apply=repo.applyGame!;
 repo.applyGame=(user,events)=>{
  assert(events.every(e=>e.kind==='reset'||typeof e.answer==='string'));
  return apply(user,events);
 };
 const store=new ProgressStore('u',storage,repo,questionIds);
 assert.equal(store.getSnapshot().points,0);
 assert.equal(store.complete('sql00',99999),false);
 assert.equal(store.award('sql00'),false);
 assert.equal(store.award('sql00','SELECT nome,email FROM clientes'),true);
 await sync(store);
 assert.equal(store.getSnapshot().points,10);
 assert.equal(storage.getItem('trilha-progress-v2:u'),old);
 assert.equal(server.users.get('u')!.rows.size,1);
 store.dispose();
});
