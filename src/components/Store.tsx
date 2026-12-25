import { useState } from 'react';
import { ITEMS,rarity,type Item,type Slot } from '../data/store';
import { PixelAvatar } from './PixelAvatar';
import type { useStore } from '../hooks/useStore';

const SECTIONS:[Slot,string][]=[['avatar','Avatares'],['banner','Banners'],['theme','Temas']];

export function Store({store,onExit}:{store:ReturnType<typeof useStore>;onExit:()=>void}){
 const [confirm,setConfirm]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const run=async(action:()=>Promise<void>,done:string)=>{
  setBusy(true);setMessage('');
  try{await action();setMessage(done)}catch{setMessage('Não foi possível concluir. Confira seu saldo e a conexão.')}
  finally{setBusy(false);setConfirm('')}
 };
 const action=(item:Item)=>{
  const owned=store.owned.includes(item.id);
  if(store.equipped[item.slot]===item.id)return <button disabled={busy} onClick={()=>void run(()=>store.equip(item.slot,null),item.name+' removido.')}>Remover</button>;
  if(owned)return <button disabled={busy} onClick={()=>void run(()=>store.equip(item.slot,item.id),item.name+' equipado.')}>Equipar</button>;
  const missing=item.price-(store.coins??0);
  if(store.coins===null||missing>0)return <button disabled>{store.coins===null?'Carregando…':'Faltam '+missing+' 🪙'}</button>;
  if(confirm!==item.id)return <button disabled={busy} onClick={()=>setConfirm(item.id)}>Comprar</button>;
  return <button className="tt-confirm" disabled={busy} onClick={()=>void run(()=>store.buy(item.id),item.name+' comprado. Toque em Equipar para usar.')}>Confirmar {item.price} 🪙</button>;
 };
 return <section className="tt-dash-panel tt-store">
  <header><h2 id="tt-store-title" tabIndex={-1}>Loja</h2><strong>🪙 {store.coins??'…'} moedas</strong></header>
  <button onClick={onExit}>← Voltar ao início</button>
  <p role="status">{message}</p>
  {SECTIONS.map(([slot,title])=><div key={slot}><h3>{title}</h3><ul className="tt-store-grid">
   {ITEMS.filter(item=>item.slot===slot).map(item=><li key={item.id}>
    <div className={'tt-store-preview '+item.id} aria-hidden="true">{slot==='avatar'&&<PixelAvatar id={item.id} fallback=""/>}</div>
    <strong>{item.name}</strong><span>{rarity(item.price)} · {item.price} moedas</span>{action(item)}
   </li>)}
  </ul></div>)}
 </section>;
}
