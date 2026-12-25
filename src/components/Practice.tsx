import { useRef, useState } from 'react';
import { Q,questionKey } from '../data/catalog';
import { corrigir } from '../utils/validator';
import type { Records } from '../services/progress';
type Answer={v:string;msg:string;color:string;ok?:boolean;seen?:boolean;attempts?:number};
export type PracticeState={order:number[];pos:number;answers:Record<number,Answer>};
export type PracticeCache=Map<string,PracticeState>;
function shuffle(n:number){
 const a=Array.from({length:n},(_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
const start=(n:number):PracticeState=>({order:shuffle(n),pos:0,answers:{}});
const blank:Answer={v:'',msg:'',color:''};
export function Practice({userId,tech,level,cache,records,points,streak,onCorrect,onFail,onResolved}:{userId:string;tech:string;level:number;cache:PracticeCache;records:Records;points:number;streak:number;onCorrect:(id:string,answer:string)=>void;onFail:(id?:string)=>void;onResolved:(id:string)=>void}){
 const group=tech+level,qs=Q[tech][level];
 const [state,setState]=useState(()=>cache.get(group)||start(qs.length));
 const [feedback,setFeedback]=useState<{id:string;kind:'correct'|'incorrect';celebrate:boolean;serial:number}|null>(null);
 const serial=useRef(0);
 const editor=useRef<HTMLTextAreaElement>(null);
 const index=state.order[state.pos],ex=qs[index],id=questionKey(tech,level,index),answer=state.answers[index]||blank;
 const solved=Object.hasOwn(records,id);
 const revealKey='trilha-revealed-v1:'+userId+':'+id;
 const revealed=useRef(new Set<string>());
 const wasRevealed=()=>{
  if(revealed.current.has(revealKey)||answer.seen)return true;
  try{return localStorage.getItem(revealKey)==='1'}catch{return false}
 };
 const markRevealed=()=>{
  revealed.current.add(revealKey);
  try{localStorage.setItem(revealKey,'1')}catch{}
 };
 const active=feedback?.id===id?feedback:null;
 const n=qs.filter((_,i)=>Object.hasOwn(records,questionKey(tech,level,i))).length;
 const save=(next:PracticeState)=>{cache.set(group,next);setState(next)};
 const update=(next:Answer)=>save({...state,answers:{...state.answers,[index]:next}});
 const move=(direction:number)=>{setFeedback(null);save({...state,pos:(state.pos+direction+qs.length)%qs.length});editor.current?.focus()};
 const check=()=>{
  const attempts=(answer.attempts||0)+(answer.v.trim()?1:0);
  const [ok,msg]=corrigir(ex,answer.v,attempts);
  const seen=wasRevealed();
  const celebrate=ok&&!solved&&!seen&&!answer.ok;
  setFeedback(answer.v.trim()?{id,kind:ok?'correct':'incorrect',celebrate,serial:++serial.current}:null);
  update({...answer,seen,attempts:ok?0:attempts,ok,msg:ok?msg+(solved?' Esta questão já foi concluída; nenhum XP adicional.':seen?' Resposta consultada antes do acerto; nenhum XP nesta tentativa.':'')+' Enter vai para a próxima.':msg,color:ok?'#16a34a':'#dc2626'});
  if(ok&&!solved&&!seen)onCorrect(id,answer.v);else if(!ok&&answer.v.trim())onFail(id);
  if(ok&&!revealed.current.has(revealKey))onResolved(id);
  editor.current?.focus();
 };
 return <>
  <p id="placar"><progress max={qs.length} value={n}/>{n} de {qs.length} resolvidas. ⭐ {points} XP. 🔥 Sequência: {streak}{n===qs.length?'. 🏆 Nível concluído!':''}</p>
  <div className="card tt-practice-card">
   {active&&<div key={active.serial} className={'tt-feedback-effect tt-'+active.kind} aria-hidden="true">{active.celebrate&&Array.from({length:32},(_,i)=><i key={i} style={{left:`${(i*37)%100}%`,background:['#22c55e','#38bdf8','#facc15','#a78bfa','#fb7185'][i%5],animationDelay:`${(i%7)*35}ms`,transform:`rotate(${i*37}deg)`}}/>)}</div>}
   <p>Questão {state.pos+1} de {qs.length}{solved?', já resolvida ✅':''}</p><h3>{ex[0]}</h3>
   <textarea maxLength={4096} ref={editor} rows={2} aria-label="Sua resposta" placeholder="Digite aqui. Enter verifica." spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" value={answer.v} onChange={e=>{setFeedback(null);update({...answer,v:e.target.value,ok:false})}} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();answer.ok?move(1):check()}}}/>
   <div className="acoes"><button id="ver" onClick={check}>Verificar</button><button onClick={()=>move(1)}>Próxima</button><button onClick={()=>move(-1)}>Anterior</button><button onClick={()=>{setFeedback(null);markRevealed();update({...answer,seen:true,msg:'Uma resposta válida:\n'+ex[2],color:'',ok:false});onFail(solved?undefined:id)}}>Ver resposta</button><button onClick={()=>{setFeedback(null);save({...start(qs.length),answers:Object.fromEntries(Object.entries(state.answers).filter(([,a])=>a.seen).map(([i])=>[i,{...blank,seen:true}]))})}}>Embaralhar</button></div>
   <p className="fb" role="status" style={{borderColor:answer.color||undefined}}>{active&&<strong key={active.serial} className={'tt-feedback-label tt-label-'+active.kind}><span aria-hidden="true">{active.kind==='correct'?'✓':'↻'}</span>{active.kind==='correct'?'Excelente! Você acertou!':'Quase lá! Tente novamente.'}</strong>}{answer.msg}</p><p className="hint">Enter: verificar ou avançar · Shift + Enter: nova linha</p>
  </div>
 </>
}
