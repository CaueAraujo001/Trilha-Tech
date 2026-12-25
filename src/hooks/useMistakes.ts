import { useEffect,useState,useSyncExternalStore } from 'react';
import { supabase } from '../services/supabase';
import { createMistakeStore,type MistakeRepo } from '../services/mistakes';

const TABLE='trilha_question_mistakes';
const repository=(userId:string):MistakeRepo=>({
 list:async()=>{const {data,error}=await supabase.from(TABLE).select('question_id').eq('user_id',userId).order('created_at');if(error)throw error;return data.map(row=>String(row.question_id))},
 add:async ids=>{const {error}=await supabase.from(TABLE).upsert(ids.map(question_id=>({user_id:userId,question_id})),{onConflict:'user_id,question_id',ignoreDuplicates:true});if(error)throw error},
 remove:async ids=>{const {error}=await supabase.from(TABLE).delete().eq('user_id',userId).in('question_id',ids);if(error)throw error}
});
const memory={getItem:()=>null,setItem:()=>{}};
const safeStorage=()=>{try{return window.localStorage}catch{return memory}};

export function useMistakes(userId:string){
 const [store]=useState(()=>createMistakeStore(userId,repository(userId),safeStorage()));
 const ids=useSyncExternalStore(store.subscribe,store.getSnapshot);
 useEffect(()=>{
  void store.sync();
  const online=()=>void store.sync();
  window.addEventListener('online',online);
  return()=>window.removeEventListener('online',online);
 },[store]);
 return {store,ids};
}
