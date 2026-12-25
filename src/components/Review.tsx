import { useRef,useState } from 'react';
import { Q,T,questionKey } from '../data/catalog';
import { corrigir } from '../utils/validator';
import type { Records } from '../services/progress';

const questions=new Map(Object.entries(Q).flatMap(([tech,levels])=>levels.flatMap((items,level)=>items.map((question,index)=>[questionKey(tech,level,index),{tech,level,question}] as const))));
export const knownMistakes=(ids:string[])=>ids.filter(id=>questions.has(id));

export function Review({userId,ids,records,onCorrect,onFail,onResolved,onExit}:{userId:string;ids:string[];records:Records;onCorrect:(id:string,answer:string)=>void;onFail:(id:string)=>void;onResolved:(id:string)=>void;onExit:()=>void}){
 const [current,setCurrent]=useState<string>(()=>knownMistakes(ids)[0]??'');
 const [answer,setAnswer]=useState('');
 const [result,setResult]=useState<{ok:boolean;text:string}|null>(null);
 const [attempts,setAttempts]=useState(0);
 const revealed=useRef(new Set<string>());
 const pending=knownMistakes(ids);
 const id=questions.has(current)?current:pending[0]??'';
 const item=questions.get(id);
 const revealKey='trilha-revealed-v1:'+userId+':'+id;
 const next=()=>{
  const others=pending.filter(other=>other!==id);
  const position=pending.indexOf(id);
  setCurrent(others.length?others[position<0?0:position%others.length]:'');
  setAnswer('');setResult(null);setAttempts(0);
 };
 if(!item)return <section className="tt-dash-panel tt-review"><h2 id="tt-review-title" tabIndex={-1}>Revisão de erros</h2><p>Nada para revisar agora. As questões que você errar aparecem aqui.</p><button onClick={onExit}>Voltar ao início</button></section>;
 const solved=Object.hasOwn(records,id);
 const wasRevealed=()=>{if(revealed.current.has(id))return true;try{return localStorage.getItem(revealKey)==='1'}catch{return false}};
 const check=()=>{
  if(!answer.trim()){setResult({ok:false,text:'Digite uma resposta primeiro.'});return}
  const [ok,message]=corrigir(item.question,answer,attempts+1);
  setAttempts(ok?0:attempts+1);
  const seen=wasRevealed();
  setResult({ok,text:ok?message+(solved?' Questão já concluída; nenhum XP adicional.':seen?' Você consultou a resposta; nenhum XP desta vez.':''):message});
  setCurrent(id);
  if(!ok){onFail(id);return}
  if(!solved&&!seen)onCorrect(id,answer);
  if(!revealed.current.has(id))onResolved(id);
 };
 const reveal=()=>{
  revealed.current.add(id);
  try{localStorage.setItem(revealKey,'1')}catch{}
  setCurrent(id);setResult({ok:false,text:'Uma resposta válida:\n'+item.question[2]});onFail(id);
 };
 return <section className="tt-dash-panel tt-review">
  <header><h2 id="tt-review-title" tabIndex={-1}>Revisão de erros</h2><span>{pending.length} {pending.length===1?'questão pendente':'questões pendentes'}</span></header>
  <div className="card">
   <p>{T[item.tech].nome} · {item.level===0?'Iniciante':'Intermediário'}</p><h3>{item.question[0]}</h3>
   <textarea key={id} rows={3} maxLength={4096} aria-label="Sua resposta" placeholder="Digite sua resposta" spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" value={answer}
    onChange={event=>{setAnswer(event.target.value);setResult(null)}} onKeyDown={event=>{if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();result?.ok?next():check()}}}/>
   <div className="acoes"><button onClick={check}>Verificar</button><button onClick={next} disabled={!result?.ok&&pending.length<2}>Próxima</button><button onClick={reveal}>Ver resposta</button><button onClick={onExit}>Voltar ao início</button></div>
   <p className="fb" role="status" style={result?{borderColor:result.ok?'#16a34a':'#dc2626'}:undefined}>{result?.text}</p>
  </div>
 </section>;
}
