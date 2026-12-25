// Lista de questões para revisar. Funciona offline: as mudanças ficam pendentes até sincronizar.
export type MistakeRepo={list:()=>Promise<string[]>;add:(ids:string[])=>Promise<void>;remove:(ids:string[])=>Promise<void>};
type Saved={ids:string[];add:string[];remove:string[]};
type Storage={getItem:(key:string)=>string|null;setItem:(key:string,value:string)=>void};
const strings=(value:unknown)=>Array.isArray(value)?value.filter((item):item is string=>typeof item==='string'):[];
export function createMistakeStore(userId:string,repo:MistakeRepo,storage:Storage){
 const key='trilha-mistakes-v1:'+userId;
 let state:Saved={ids:[],add:[],remove:[]};
 try{const saved=JSON.parse(storage.getItem(key)||'{}');state={ids:strings(saved.ids),add:strings(saved.add),remove:strings(saved.remove)}}catch{}
 const listeners=new Set<()=>void>();
 let queue:Promise<void>=Promise.resolve();
 const set=(next:Saved)=>{state=next;try{storage.setItem(key,JSON.stringify(next))}catch{}listeners.forEach(notify=>notify())};
 const without=(list:string[],drop:string[])=>list.filter(item=>!drop.includes(item));
 const flush=async()=>{
  const add=state.add,remove=state.remove;
  if(add.length)await repo.add(add);
  if(remove.length)await repo.remove(remove);
  set({...state,add:without(state.add,add),remove:without(state.remove,remove)});
  const remote=await repo.list();
  set({...state,ids:without([...new Set([...remote,...state.add])],state.remove)});
 };
 const sync=()=>queue=queue.then(flush).catch(()=>{});
 return {
  subscribe:(listener:()=>void)=>{listeners.add(listener);return()=>{listeners.delete(listener)}},
  getSnapshot:()=>state.ids,
  add:(id:string)=>{
   if(state.ids.includes(id))return queue;
   set({ids:[...state.ids,id],add:[...without(state.add,[id]),id],remove:without(state.remove,[id])});return sync();
  },
  resolve:(id:string)=>{
   if(!state.ids.includes(id))return queue;
   set({ids:without(state.ids,[id]),add:without(state.add,[id]),remove:[...without(state.remove,[id]),id]});return sync();
  },
  sync
 };
}
