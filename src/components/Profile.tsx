import type { User } from '@supabase/supabase-js';
import { Q, T, questionKey } from '../data/catalog';
import type { Snapshot } from '../services/progress';
import { achievements, levelInfo } from '../services/gamification';

const format = new Intl.NumberFormat('pt-BR');
const percent = (done: number, total: number) => total ? Math.round(done / total * 100) : 0;

export function profileStats(records: Snapshot['records']) {
  const technologies = Object.entries(T).map(([id, item]) => {
    const levels = Q[id].map((questions, level) => ({
      total: questions.length,
      done: questions.filter((_, index) => Object.hasOwn(records, questionKey(id, level, index))).length,
    }));
    const total = levels.reduce((sum, level) => sum + level.total, 0);
    const done = levels.reduce((sum, level) => sum + level.done, 0);
    return { id, name: item.nome, color: item.cor, levels, total, done, percent: percent(done, total) };
  });
  const done = technologies.reduce((sum, tech) => sum + tech.done, 0);
  const total = technologies.reduce((sum, tech) => sum + tech.total, 0);
  const practiced = technologies.filter(tech => tech.done > 0);
  const mostPracticed = practiced.filter(tech => tech.done === Math.max(...practiced.map(item => item.done)));
  const bestProgress = practiced.filter(tech => practiced.every(item => tech.done * item.total >= item.done * tech.total));
  return { technologies, done, total, percent: percent(done, total), practiced, mostPracticed, bestProgress };
}


export function dashboardAchievements(snapshot:Snapshot){
 const stats=profileStats(snapshot.records);
 return achievements(stats.done,snapshot.points,snapshot.best,stats.technologies);
}

export function activityHistory(snapshot:Snapshot){
 const groups=new Map<string,{date:string;done:number;xp:number;bonus:number;last:number}>();
 const dateFormat=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric'});
 for(const row of snapshot.history){
  if(!row.completed_at||!Object.hasOwn(snapshot.records,row.question_id))continue;
  const time=Date.parse(row.completed_at);if(!Number.isFinite(time))continue;
  const date=dateFormat.format(new Date(time));
  const item=groups.get(date)||{date,done:0,xp:0,bonus:0,last:time};
  item.done++;item.xp+=row.xp;item.bonus+=row.bonus_xp||0;item.last=Math.max(item.last,time);
  groups.set(date,item);
 }
 return [...groups.values()].sort((a,b)=>b.last-a.last).slice(0,7);
}

export function Dashboard({user,snapshot,onStart}:{user:User;snapshot:Snapshot;onStart:()=>void}){
 const name=typeof user.user_metadata?.name==='string'?user.user_metadata.name.trim():'';
 const identity=name||user.email?.split('@')[0]||'Estudante';
 const initials=identity.split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase();
 const stats=profileStats(snapshot.records),level=levelInfo(snapshot.points);
 const badges=dashboardAchievements(snapshot),unlocked=badges.filter(b=>b.unlocked).length;
 const history=activityHistory(snapshot);
 const most=stats.mostPracticed.map(t=>t.name).join(', ');
 return <section className="tt-dash" aria-labelledby="tt-dashboard-title">
  <section className="tt-dash-hero">
   <div className="tt-dash-profile">
    <div className="tt-dash-avatar" aria-hidden="true">{initials}</div>
    <div className="tt-dash-identity"><h2 id="tt-dashboard-title" tabIndex={-1}>Bem-vindo, {identity}!</h2><p>{user.email||'E-mail não informado'}</p><strong>Nível {level.level} · {level.title}</strong></div>
   </div>
   <div className="tt-dash-xp">
    <div className="tt-dash-xp-label"><span>Experiência acumulada</span><strong>{format.format(snapshot.points)} XP{level.next!==null?' / '+format.format(level.next)+' XP':''}</strong></div>
    <progress aria-label="Experiência até o próximo nível" max={100} value={level.progress}/>
    <p>{level.next===null?'Nível máximo alcançado!':`Faltam ${format.format(level.remaining)} XP para o nível ${level.level+1}.`}</p>
   </div>
   <div className="tt-dash-start"><button className="tt-bora" onClick={onStart}><span aria-hidden="true">&lt;/&gt;</span> BORA ESTUDAR <span aria-hidden="true">→</span></button></div>
  </section>
  <div className="tt-dash-metrics">
   <article><span>Questões concluídas</span><strong>{stats.done}<small> / {stats.total}</small></strong><progress aria-label="Progresso geral" value={stats.done} max={stats.total||1}/><p>{stats.percent}% de conclusão geral</p></article>
   <article><span>Sequência de acertos</span><strong>🔥 {snapshot.streak}</strong><p>Recorde: {snapshot.best} acertos</p></article>
   <article><span>Conquistas</span><strong>{unlocked}<small> / {badges.length}</small></strong><p>Medalhas desbloqueadas</p></article>
   <article><span>Mais praticada{stats.mostPracticed.length>1?'s':''}</span><strong className="tt-dash-most">{most||'Ainda sem atividade'}</strong><p>{stats.mostPracticed[0]?`${stats.mostPracticed[0].done} questões por tecnologia`:'Comece pela sua primeira questão.'}</p></article>
  </div>
  <section className="tt-dash-panel" aria-labelledby="tt-dash-tech-title">
   <header><h3 id="tt-dash-tech-title">Seu progresso nas tecnologias</h3><span>{stats.practiced.length} de {stats.technologies.length} iniciadas</span></header>
   <div className="tt-dash-tech-list">{stats.technologies.map(tech=><article key={tech.id} className="tt-dash-tech">
    <div><span className="tt-dash-dot" style={{background:tech.color}} aria-hidden="true"/><strong>{tech.name}</strong><span>{tech.done}/{tech.total} · {tech.percent}%</span></div>
    <progress aria-label={'Progresso em '+tech.name} max={tech.total||1} value={tech.done}/>
    <p>{tech.levels.map((l,i)=><span key={i}>{i===0?'Iniciante':'Intermediário'} {l.done}/{l.total}</span>)}</p>
   </article>)}</div>
  </section>
  <section className="tt-dash-panel" aria-labelledby="tt-dash-badges-title">
   <header><h3 id="tt-dash-badges-title">Conquistas</h3><span>{unlocked}/{badges.length} desbloqueadas</span></header>
   <div className="tt-dash-badges">{badges.map(b=><article key={b.id} className={b.unlocked?'tt-badge unlocked':'tt-badge'}><span className="tt-badge-icon" aria-hidden="true">{b.icon}</span><div><strong>{b.title}</strong><p>{b.description}</p><small>{b.unlocked?'Desbloqueada':'Bloqueada'}</small></div></article>)}</div>
  </section>
  <section className="tt-dash-panel" aria-labelledby="tt-dash-history-title">
   <header><h3 id="tt-dash-history-title">Histórico de evolução</h3><span>Últimos dias registrados</span></header>
   {history.length?<div className="tt-dash-history-wrap"><table className="tt-dash-history"><thead><tr><th scope="col">Data</th><th scope="col">Questões</th><th scope="col">XP</th><th scope="col">Bônus</th></tr></thead><tbody>{history.map(item=><tr key={item.date}><th scope="row">{item.date}</th><td>{item.done}</td><td>+{format.format(item.xp)}</td><td>+{format.format(item.bonus)}</td></tr>)}</tbody></table></div>:<p>O histórico aparecerá quando houver conclusões registradas na nuvem.</p>}
  </section>
 </section>;
}

// Compatibility while GitHub files are being replaced one by one.
export function Profile({user,snapshot,onBack}:{user:User;snapshot:Snapshot;onBack:()=>void;onPractice:(tech:string)=>void}){
 return <Dashboard user={user} snapshot={snapshot} onStart={onBack}/>;
}
