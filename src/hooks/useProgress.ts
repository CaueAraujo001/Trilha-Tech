import { useEffect, useState, useSyncExternalStore } from 'react';
import { ProgressStore } from '../services/progress';
import { progressRepository } from '../services/progressRepository';
import { questionIds } from '../data/catalog';
export function useProgress(userId:string){
 const [store]=useState(()=>new ProgressStore(userId,{getItem:key=>window.localStorage.getItem(key),setItem:(key,value)=>window.localStorage.setItem(key,value)},progressRepository,questionIds,()=>navigator.onLine));
 const snapshot=useSyncExternalStore(store.subscribe,store.getSnapshot);
 useEffect(()=>{
   const sync=()=>{void store.sync()};
   sync();window.addEventListener('online',sync);window.addEventListener('focus',sync);
   const interval=window.setInterval(sync,60000);
   // Sync on focus, reconnect and periodic refresh, without cross-tab write loops.
   return()=>{window.removeEventListener('online',sync);window.removeEventListener('focus',sync);clearInterval(interval);store.dispose()};
 },[store,userId]);
 return {store,snapshot};
}
