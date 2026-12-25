import { useCallback,useEffect,useState } from 'react';
import { supabase } from '../services/supabase';
import type { Slot } from '../data/store';

export function useStore(userId:string,points:number,synced:boolean){
 const [coins,setCoins]=useState<number|null>(null);
 const [owned,setOwned]=useState<string[]>([]);
 const [equipped,setEquipped]=useState<Partial<Record<Slot,string>>>({});
 const load=useCallback(async()=>{
  const [balance,purchases,using]=await Promise.all([
   supabase.rpc('trilha_coin_balance'),
   supabase.from('trilha_purchases').select('item_id').eq('user_id',userId),
   supabase.from('trilha_equipped').select('slot,item_id').eq('user_id',userId)
  ]);
  if(!balance.error)setCoins(Number(balance.data));
  if(!purchases.error)setOwned((purchases.data??[]).map(row=>String(row.item_id)));
  if(!using.error)setEquipped(Object.fromEntries((using.data??[]).map(row=>[row.slot,row.item_id])));
 },[userId]);
 useEffect(()=>{void load()},[load,points,synced]);
 const buy=async(id:string)=>{const {error}=await supabase.rpc('trilha_buy_item',{p_item:id});await load();if(error)throw error};
 const equip=async(slot:Slot,id:string|null)=>{const {error}=await supabase.rpc('trilha_equip_item',{p_slot:slot,p_item:id});await load();if(error)throw error};
 return {coins,owned,equipped,buy,equip};
}
