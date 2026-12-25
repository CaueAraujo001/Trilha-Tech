import { lazy,Suspense,useEffect,useRef,useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import { useProgress } from '../hooks/useProgress';
import { Q,T,questionIds,questionKey } from '../data/catalog';
import { Brand } from '../components/Brand';
import { HolidayBanner } from '../components/Holiday';
import { Practice,type PracticeCache } from '../components/Practice';
import { Profile } from '../components/Profile';
import '../styles/profile.css';

const StudyLessons=lazy(()=>import('../components/StudyLessons').then(module=>({default:module.StudyLessons})));

const currentTech=()=>{const id=location.hash.slice(1);return Object.hasOwn(T,id)?id:'sql'};
const initialTheme=()=>{try{const theme=localStorage.getItem('trilha-tema');if(theme==='light'||theme==='dark')return theme}catch{}return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'};
export function StudyPage({user,holiday}:{user:User;holiday:boolean}){
 const [tech,setTech]=useState(currentTech),[level,setLevel]=useState(0),[mode,setMode]=useState(0);
 const [streak,setStreak]=useState(0),[theme,setTheme]=useState(initialTheme),[logoutError,setLogoutError]=useState(''),[leaving,setLeaving]=useState(false);
 const [profileOpen,setProfileOpen]=useState(false);
 const profileButton=useRef<HTMLButtonElement>(null);
 const openProfile=()=>{setProfileOpen(true)};
 const closeProfile=()=>{setProfileOpen(false);requestAnimationFrame(()=>profileButton.current?.focus())};
 const lessonCache=useRef<Map<string,number>>(new Map());
 const cache=useRef<PracticeCache>(new Map());const {store,snapshot}=useProgress(user.id);
 const {records,points,status,cacheSaved}=snapshot;
 const total=questionIds.size,done=Object.keys(records).length,t=T[tech];
 useEffect(()=>{const onHash=()=>setTech(currentTech());window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[]);
 useEffect(()=>{document.body.style.setProperty('--cor',t.cor)},[t.cor]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('trilha-tema',theme)}catch{}},[theme]);
 useEffect(()=>{if(profileOpen)document.getElementById('tt-profile-title')?.focus()},[profileOpen]);
 const onCorrect=(id:string)=>{const next=streak+1;if(store.complete(id,8+2*next))setStreak(next)};
 const logOut=async()=>{setLeaving(true);setLogoutError('');try{const {error}=await supabase.auth.signOut();if(error)throw error}catch(err){setLogoutError(err instanceof Error?err.message:'Não foi possível sair.');setLeaving(false)}};
 const statusText=!cacheSaved&&status!=='synced'?'Armazenamento local indisponível — mantenha a página aberta até sincronizar.':{syncing:'Sincronizando progresso…',synced:'Progresso salvo na nuvem',offline:'Sem conexão — progresso salvo neste dispositivo',error:'Não foi possível sincronizar. Progresso salvo neste dispositivo.'}[status];
 return <main id="study-app">
  <header className="topbar"><Brand subtitle/><div className="account"><span id="account-name">{typeof user.user_metadata?.name==='string'&&user.user_metadata.name.trim()?user.user_metadata.name:user.email}</span><button disabled={leaving} onClick={logOut}>Sair</button><button id="theme" aria-label="Alternar tema" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?'☀ Tema claro':'☾ Tema escuro'}</button><button ref={profileButton} className="tt-profile-button" aria-pressed={profileOpen} onClick={profileOpen?closeProfile:openProfile}>{profileOpen?'Voltar aos estudos':'Meu perfil'}</button></div></header>
  {logoutError&&<p className="logout-error" role="alert">{logoutError}</p>}
  {holiday&&<HolidayBanner/>}
  <div className="sync-strip" data-status={status}><span role="status">{statusText}</span>{status!=='syncing'&&status!=='synced'&&<button onClick={()=>void store.sync()}>Tentar novamente</button>}</div>
  {profileOpen&&<Profile user={user} snapshot={snapshot} onBack={closeProfile} onPractice={id=>{location.hash=id;setTech(id);setLevel(0);setMode(0);closeProfile()}}/>}
  <div className="workspace" hidden={profileOpen}>
   <aside className="sidebar"><h2>Tecnologias</h2><nav aria-label="Tecnologias">{Object.entries(T).map(([id,item])=><button key={id} aria-pressed={id===tech} onClick={()=>{location.hash=id;setTech(id)}}><span className="dot" style={{background:item.cor}}/>{item.nome}<span className="tech-count">{Q[id].reduce((sum,questions,l)=>sum+questions.filter((_,i)=>Object.hasOwn(records,questionKey(id,l,i))).length,0)}/{Q[id].flat().length}</span></button>)}</nav>
   <div className="sidebar-footer"><span>Seu progresso</span><strong>{Math.round(done/total*100)}%</strong><progress aria-label="Progresso geral" max={total} value={done}/>{done} de {total} questões</div></aside>
   <div className="content"><div className="controls"><div className="niveis" aria-label="Nível">{['Iniciante','Intermediário'].map((label,i)=><button key={label} aria-pressed={level===i} onClick={()=>setLevel(i)}>{label}</button>)}</div><div className="niveis" aria-label="Modo">{['Praticar','Estudar'].map((label,i)=><button key={label} aria-pressed={mode===i} onClick={()=>setMode(i)}>{label}</button>)}</div></div>
   <section id="conteudo"><h2>{t.nome}</h2><p>{t.sobre}</p>{mode===1?<Suspense fallback={<p role="status">Carregando aulas…</p>}><StudyLessons key={tech+level} tech={tech} level={level} cache={lessonCache.current} onPractice={()=>setMode(0)}/></Suspense>:<Practice key={tech+level} tech={tech} level={level} cache={cache.current} records={records} points={points} streak={streak} onCorrect={onCorrect} onFail={()=>setStreak(0)}/>}</section>
   </div>
  </div>
 </main>
}

