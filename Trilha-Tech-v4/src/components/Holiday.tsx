import { useEffect, useState, useMemo, type CSSProperties } from 'react';
import sleigh from '../assets/sleigh.webp';
const start=Date.parse('2026-12-01T00:00:00-03:00'),end=Date.parse('2026-12-26T00:00:00-03:00');
export const isHoliday=(now=Date.now())=>now>=start&&now<end;
export function useHoliday(){
  const [active,setActive]=useState(isHoliday);
  useEffect(()=>{const update=()=>setActive(isHoliday());const timer=window.setInterval(update,30000);document.addEventListener('visibilitychange',update);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',update)}},[]);
  return active;
}
export function Lights({study=false}:{study?:boolean}){
 const bulbs=[[4,9],[13,17],[23,23],[33,28],[43,31],[53,31],[63,28],[73,23],[83,17],[94,9]];
 return <div className={'holiday-lights'+(study?' study-lights':'')} aria-hidden="true">{bulbs.map(([x,y],j)=><i key={j} style={{'--x':x+'%','--y':(study?Math.min(y,15):y)+'px','--c':['#ffd792','#b0dbff','#eaf5ff'][j%3]} as CSSProperties}/>)}</div>
}
export function Snow({study=false}:{study?:boolean}){
 const flakes=useMemo(()=>Array.from({length:study?28:48},(_,j)=>({text:j%3===0?'❄':'•',style:{'--x':Math.random()*100+'%','--size':(study?5+Math.random()*8:8+Math.random()*13)+'px','--opacity':.35+Math.random()*.55,'--duration':(study?5+Math.random()*6:9+Math.random()*12)+'s','--delay':-Math.random()*21+'s','--drift':(Math.random()*100-50)+'px','--still':Math.random()*100+'%'} as CSSProperties})),[study]);
 return <div id={study?'study-snow':'christmas-scene'} className={study?'study-snow':undefined} aria-hidden="true">{flakes.map((f,i)=><span key={i} className="snowflake" style={f.style}>{f.text}</span>)}</div>
}
export function Sleigh({study=false}:{study?:boolean}){
 return <div className={'sleigh-scene '+(study?'study-flight':'login-flight')} aria-hidden="true"><div className="rainbow-trail"/><div className="rainbow-sparkles"><span>✦</span><span>✧</span><span>✦</span><span>✧</span></div><img className="holiday-sleigh" src={sleigh} alt="" decoding="async"/></div>
}
export function HolidayGreeting({mobile=false}:{mobile?:boolean}){
 return <div className={'auth-xmas'+(mobile?' auth-xmas-mobile':'')} id={mobile?'auth-xmas-mobile':'auth-xmas'}><span className="star" aria-hidden="true">✦</span><strong>Feliz Natal e bons estudos!</strong><Sleigh/></div>
}
export function HolidayBanner(){
 return <section className="study-holiday" id="study-holiday" aria-label="Mensagem de Natal"><Lights study/><Snow study/><div className="study-holiday-copy"><strong>Feliz Natal!</strong><p>Que este fim de ano traga novas conquistas e muito aprendizado.</p></div><Sleigh study/></section>
}
