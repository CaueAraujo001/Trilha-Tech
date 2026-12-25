import { Q, questionKey } from './catalog.ts';
import { corrigir } from './validator.ts';
const questions=new Map(Object.entries(Q).flatMap(([tech,levels])=>levels.flatMap((items,l)=>items.map((q,i)=>[questionKey(tech,l,i),q] as const))));
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function verifyEvents(input:unknown){
 if(!Array.isArray(input)||input.length>100)throw new Error('Eventos inválidos');
 return input.map((event:unknown)=>{
  if(!event||typeof event!=='object')throw new Error('Evento inválido');
  const e=event as Record<string,unknown>;
  if(typeof e.id!=='string'||!uuid.test(e.id))throw new Error('Evento inválido');
  if(e.kind==='reset')return {id:e.id,kind:'reset' as const};
  if(e.kind!=='correct'||typeof e.question_id!=='string'||!questions.has(e.question_id))throw new Error('Questão inválida');
  // Rejeição de resposta equivale a erro e nunca gera XP. Mantém a fila idempotente.
  if(typeof e.answer!=='string'||e.answer.length>4096||!corrigir(questions.get(e.question_id)!,e.answer)[0])return {id:e.id,kind:'reset' as const};
  return {id:e.id,kind:'correct' as const,question_id:e.question_id};
 });
}
