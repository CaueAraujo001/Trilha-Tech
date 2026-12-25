import { lazy,Suspense,useEffect,useRef,useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import { useProgress } from '../hooks/useProgress';
import { Q,T,questionIds,questionKey } from '../data/catalog';
import { Brand } from '../components/Brand';
import { HolidayBanner } from '../components/Holiday';
import { Practice,type PracticeCache } from '../components/Practice';
import { Dashboard, dashboardAchievements } from '../components/Profile';
import { Review,knownMistakes } from '../components/Review';
import { useMistakes } from '../hooks/useMistakes';
import { LegalLinks } from './LegalPage';
import { PrivacyRequest } from '../components/PrivacyRequest';
import { PlayerCard } from '../components/PlayerCard';
import { Ranking } from '../components/Ranking';
import { Store } from '../components/Store';
import { useStore } from '../hooks/useStore';
import { levelInfo } from '../services/gamification';
import '../styles/profile.css';

const StudyLessons=lazy(()=>import('../components/StudyLessons').then(module=>({default:module.StudyLessons})));

const currentTech=()=>{const id=location.hash.slice(1);return Object.hasOwn(T,id)?id:'sql'};
const initialTheme=()=>{try{const theme=localStorage.getItem('trilha-tema');if(theme==='light'||theme==='dark')return theme}catch{}return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'};
export function StudyPage({user,holiday}:{user:User;holiday:boolean}){
 const [tech,setTech]=useState(currentTech),[level,setLevel]=useState(0),[mode,setMode]=useState(0);
 const [theme,setTheme]=useState(initialTheme),[logoutError,setLogoutError]=useState(''),[leaving,setLeaving]=useState(false);
 const [view,setView]=useState<'dashboard'|'choose'|'study'|'review'|'store'|'ranking'>('dashboard');
 const [notice,setNotice]=useState<{title:string;detail:string;levelUp:boolean}|null>(null);
 const baseline=useRef<{level:number;badges:Set<string>}|null>(null);
 const goDashboard=()=>{setView('dashboard');requestAnimationFrame(()=>document.getElementById('tt-dashboard-title')?.focus())};
 const choose=()=>{setView('choose');requestAnimationFrame(()=>document.getElementById('tt-choose-title')?.focus())};
 const openTechnology=(id:string)=>{location.hash=id;setTech(id);setLevel(0);setMode(0);setView('study');requestAnimationFrame(()=>document.getElementById('tt-study-title')?.focus())};
 const {store:mistakes,ids:mistakeIds}=useMistakes(user.id);
 const review=()=>{setView('review');requestAnimationFrame(()=>document.getElementById('tt-review-title')?.focus())};
 const fail=(id?:string)=>{store.resetStreak();if(id)void mistakes.add(id)};
 const resolved=(id:string)=>void mistakes.resolve(id);
 const toReview=knownMistakes(mistakeIds).length;
 const lessonCache=useRef<Map<string,number>>(new Map());
 const cache=useRef<PracticeCache>(new Map());const {store,snapshot}=useProgress(user.id);
 const {records,points,status,cacheSaved,streak}=snapshot;
 const shop=useStore(user.id,points,status==='synced');
 const skin=shop.equipped.theme;
 useEffect(()=>{if(!skin)return;document.documentElement.dataset.skin=skin;return()=>{delete document.documentElement.dataset.skin}},[skin]);
 const openRanking=()=>{setView('ranking');requestAnimationFrame(()=>document.getElementById('tt-ranking-title')?.focus())};
 const openStore=()=>{setView('store');requestAnimationFrame(()=>document.getElementById('tt-store-title')?.focus())};
 const total=questionIds.size,done=Object.keys(records).length,t=T[tech];
 useEffect(()=>{const onHash=()=>setTech(currentTech());window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[]);
 useEffect(()=>{document.body.style.setProperty('--cor',t.cor)},[t.cor]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('trilha-tema',theme)}catch{}},[theme]);
 useEffect(()=>{
  if(status!=='synced'||!baseline.current)return;
  const before=baseline.current;baseline.current=null;
  const info=levelInfo(points);
  const fresh=dashboardAchievements(snapshot).filter(b=>b.unlocked&&!before.badges.has(b.id));
  if(info.level>before.level||fresh.length){
   setNotice({title:info.level>before.level?`Nível ${info.level} alcançado!`:(fresh.length===1?'Conquista desbloqueada!':'Conquistas desbloqueadas!'),
    detail:[info.level>before.level?info.title:'',...fresh.map(b=>b.icon+' '+b.title)].filter(Boolean).join(' · '),levelUp:info.level>before.level});
  }
 },[status,points,snapshot]);
 useEffect(()=>{if(!notice)return;const timer=window.setTimeout(()=>setNotice(null),8500);return()=>window.clearTimeout(timer)},[notice]);
 const onCorrect=(id:string,answer:string)=>{
  const previous=store.getSnapshot();
  if(!baseline.current)baseline.current={level:levelInfo(previous.points).level,badges:new Set(dashboardAchievements(previous).filter(b=>b.unlocked).map(b=>b.id))};
  if(!store.award(id,answer)&&previous.status==='synced')baseline.current=null;
 };
 const logOut=async()=>{setLeaving(true);setLogoutError('');try{const {error}=await supabase.auth.signOut();if(error)throw error}catch(err){setLogoutError(err instanceof Error?err.message:'Não foi possível sair.');setLeaving(false)}};
 const statusText=!cacheSaved&&status!=='synced'?'Armazenamento local indisponível — mantenha a página aberta até sincronizar.':{syncing:'Sincronizando progresso…',synced:'Progresso salvo na nuvem',offline:'Sem conexão — progresso salvo neste dispositivo',error:'Não foi possível sincronizar. Progresso salvo neste dispositivo.'}[status];
 return <main id="study-app">
  <header className="topbar"><Brand subtitle/><div className="account"><span id="account-name">{typeof user.user_metadata?.name==='string'&&user.user_metadata.name.trim()?user.user_metadata.name:user.email}</span><button disabled={leaving} onClick={logOut}>Sair</button><button id="theme" aria-label="Alternar tema" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?'☀ Tema claro':'☾ Tema escuro'}</button>{view!=='dashboard'&&<button onClick={goDashboard}>← Início</button>}</div></header>
  {logoutError&&<p className="logout-error" role="alert">{logoutError}</p>}
  {holiday&&<HolidayBanner/>}
  <div className="sync-strip" data-status={status}><span role="status">{statusText}</span>{status!=='syncing'&&status!=='synced'&&<button onClick={()=>void store.sync()}>Tentar novamente</button>}</div>
  {notice&&<div className={'tt-game-notice'+(notice.levelUp?' tt-level-up':'')} role="status"><span className="tt-notice-icon" aria-hidden="true">{notice.levelUp?'🏆':'🏅'}</span><div><strong>{notice.title}</strong><p>{notice.detail}</p></div><button aria-label="Fechar notificação" onClick={()=>setNotice(null)}>×</button></div>}
  {view==='dashboard'&&<><PlayerCard userId={user.id} points={points} coins={shop.coins} avatar={shop.equipped.avatar} banner={shop.equipped.banner} onStore={openStore} onRanking={openRanking}/><section className="tt-dash-panel tt-review-call"><div><h3>Revisão de erros</h3><p>{toReview?toReview+(toReview===1?' questão para refazer.':' questões para refazer.'):'Nada para revisar por enquanto.'}</p></div><button disabled={!toReview} onClick={review}>Revisar agora →</button></section><Dashboard user={user} snapshot={snapshot} onStart={choose}/><PrivacyRequest/>
  </>}
  {view==='ranking'&&<Ranking userId={user.id} onExit={goDashboard}/>}
  {view==='store'&&<Store store={shop} onExit={goDashboard}/>}
  {view==='review'&&<Review userId={user.id} ids={mistakeIds} records={records} onCorrect={onCorrect} onFail={fail} onResolved={resolved} onExit={goDashboard}/>}
  {view==='choose'&&<section className="tt-dash-panel tt-choose"><header><h2 id="tt-choose-title" tabIndex={-1}>Escolha sua tecnologia</h2><span>7 tecnologias</span></header><div className="tt-choose-grid">{Object.entries(T).map(([id,item])=>{const count=Q[id].reduce((sum,qs,l)=>sum+qs.filter((_,i)=>Object.hasOwn(records,questionKey(id,l,i))).length,0);return <button key={id} onClick={()=>openTechnology(id)}><span className="tt-dash-dot" style={{background:item.cor}} aria-hidden="true"/><strong>{item.nome}</strong><p>{item.sobre}</p><progress aria-label={'Progresso em '+item.nome} value={count} max={Q[id].flat().length}/><small>{count}/{Q[id].flat().length} questões · Estudar →</small></button>})}</div></section>}
  {view==='study'&&<div className="workspace">
   <aside className="sidebar"><h2>Tecnologias</h2><nav aria-label="Tecnologias">{Object.entries(T).map(([id,item])=><button key={id} aria-pressed={id===tech} onClick={()=>{location.hash=id;setTech(id)}}><span className="dot" style={{background:item.cor}}/>{item.nome}<span className="tech-count">{Q[id].reduce((sum,questions,l)=>sum+questions.filter((_,i)=>Object.hasOwn(records,questionKey(id,l,i))).length,0)}/{Q[id].flat().length}</span></button>)}</nav>
   <div className="sidebar-footer"><span>Seu progresso</span><strong>{Math.round(done/total*100)}%</strong><progress aria-label="Progresso geral" max={total} value={done}/>{done} de {total} questões</div></aside>
   <div className="content"><div className="controls"><div className="niveis" aria-label="Nível">{['Iniciante','Intermediário'].map((label,i)=><button key={label} aria-pressed={level===i} onClick={()=>setLevel(i)}>{label}</button>)}</div><div className="niveis" aria-label="Modo">{['Praticar','Estudar'].map((label,i)=><button key={label} aria-pressed={mode===i} onClick={()=>setMode(i)}>{label}</button>)}</div></div>
   <section id="conteudo"><h2 id="tt-study-title" tabIndex={-1}>{t.nome}</h2><p>{t.sobre}</p>{mode===1?<Suspense fallback={<p role="status">Carregando aulas…</p>}><StudyLessons key={tech+level} tech={tech} level={level} cache={lessonCache.current} records={records} onPractice={()=>setMode(0)}/></Suspense>:<Practice userId={user.id} key={tech+level} tech={tech} level={level} cache={cache.current} records={records} points={points} streak={streak} onCorrect={onCorrect} onFail={fail} onResolved={resolved}/>}</section>
   </div>
  </div>}
  <LegalLinks/>
 </main>
}


