import { useEffect,useState,type FormEvent } from 'react';
import { supabase } from '../services/supabase';
import { PixelAvatar } from './PixelAvatar';
import { levelInfo } from '../services/gamification';

const NICKNAME=/^[A-Za-zÀ-ÖØ-öø-ÿ0-9_]{3,20}$/;

export function PlayerCard({userId,points,coins,avatar,banner,onStore,onRanking}:{userId:string;points:number;coins:number|null;avatar?:string;banner?:string;onStore:()=>void;onRanking:()=>void}){
 const [nickname,setNickname]=useState(''),[draft,setDraft]=useState(''),[editing,setEditing]=useState(false);
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{
  let active=true;
  void supabase.from('trilha_profiles').select('nickname').eq('user_id',userId).maybeSingle().then(({data})=>{if(active&&data)setNickname(String(data.nickname))});
  return()=>{active=false};
 },[userId]);
 const save=async(event:FormEvent)=>{
  event.preventDefault();
  const value=draft.trim();
  if(!NICKNAME.test(value)){setMessage('Use de 3 a 20 letras, números ou _ (sem espaços).');return}
  setBusy(true);setMessage('');
  try{
   const {error}=await supabase.from('trilha_profiles').upsert({user_id:userId,nickname:value},{onConflict:'user_id'});
   if(error?.code==='23505')setMessage('Esse apelido já está em uso.');
   else if(error?.code==='23514')setMessage('Esse apelido não é permitido.');
   else if(error)throw error;
   else{setNickname(value);setEditing(false)}
  }catch{setMessage('Não foi possível salvar. Tente novamente.')}
  finally{setBusy(false)}
 };
 const name=nickname||'Sem apelido';
 return <section className="tt-dash-panel tt-player" aria-label="Seu perfil de jogador">
  <div className={'tt-player-banner '+(banner??'')} aria-hidden="true"/>
  <div className="tt-player-body">
   <div className="tt-player-avatar" aria-hidden="true"><PixelAvatar id={avatar} fallback={(nickname||'?').charAt(0).toUpperCase()}/></div>
   <div className="tt-player-info"><strong>{name}</strong><span>Nível {levelInfo(points).level} · {points} XP</span></div>
   <div className="tt-player-coins"><strong>🪙 {coins??'…'}</strong><span>moedas</span></div>
   <button type="button" onClick={()=>{setDraft(nickname);setMessage('');setEditing(!editing)}} aria-expanded={editing}>{nickname?'Editar apelido':'Criar apelido'}</button>
   <button type="button" onClick={onStore}>🛒 Loja</button>
   <button type="button" onClick={onRanking}>🏆 Ranking</button>
  </div>
  {editing&&<form onSubmit={save}><label>Apelido<input value={draft} maxLength={20} onChange={e=>setDraft(e.target.value)} autoComplete="off"/></label><button disabled={busy}>Salvar</button></form>}
  <p role="status">{message}</p>
 </section>;
}
