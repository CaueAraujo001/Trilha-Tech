import { useState,type FormEvent } from 'react';
import { supabase } from '../services/supabase';

const KINDS=[['acesso','Receber uma cópia dos meus dados'],['correcao','Corrigir meus dados'],['exclusao','Excluir minha conta e meus dados'],['outro','Outro assunto de privacidade']] as const;

export function PrivacyRequest(){
 const [kind,setKind]=useState<string>(KINDS[0][0]),[message,setMessage]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 const submit=async(event:FormEvent)=>{
  event.preventDefault();setBusy(true);setStatus('Enviando…');
  try{
   const {error}=await supabase.from('trilha_privacy_requests').insert({kind,message:message.trim()});
   if(error?.code==='23505')setStatus('Você já enviou um pedido desse tipo hoje. Ele está registrado.');
   else if(error)throw error;
   else{setStatus('Pedido registrado. A resposta vai para o e-mail da sua conta em até 15 dias.');setMessage('')}
  }catch{setStatus('Não foi possível enviar. Tente novamente.')}
  finally{setBusy(false)}
 };
 return <details className="tt-dash-panel tt-privacy">
  <summary>Meus dados e privacidade</summary>
  <p>Faça um pedido sobre os seus dados pessoais, conforme a LGPD.</p>
  <form onSubmit={submit}>
   <label>Tipo de pedido<select value={kind} onChange={e=>setKind(e.target.value)}>{KINDS.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Detalhes (opcional)<textarea rows={3} maxLength={2000} value={message} onChange={e=>setMessage(e.target.value)}/></label>
   <button disabled={busy}>Enviar pedido</button>
   <p role="status">{status}</p>
  </form>
 </details>;
}
