import { useCallback,useEffect,useState } from 'react';
import { supabase } from '../services/supabase';
import { levelInfo } from '../services/gamification';
import { PixelAvatar } from './PixelAvatar';

type Board='season'|'xp'|'answers';
type Row={place:number;nickname:string;avatar:string|null;total_xp:number;score:number;is_me:boolean};
const BOARDS:[Board,string,string][]=[['season','Temporada','XP na temporada'],['xp','Maior XP','XP total'],['answers','Mais acertos','Acertos']];

export function timeLeft(end:string,now=Date.now()){
 const hours=Math.max(0,Math.ceil((new Date(end).getTime()-now)/3600000));
 return hours<24?hours+' h':Math.floor(hours/24)+' d '+(hours%24)+' h';
}

function RankTable({rows,label,caption}:{rows:Row[];label:string;caption:string}){
 return <table className="tt-rank"><caption>{caption}</caption><thead><tr><th scope="col">#</th><th scope="col">Jogador</th><th scope="col">{label}</th></tr></thead><tbody>
  {rows.map(row=><tr key={row.place} className={row.is_me?'tt-rank-me':undefined}>
   <td>{row.place}º</td>
   <td><div className="tt-rank-player"><span className="tt-rank-avatar" aria-hidden="true"><PixelAvatar id={row.avatar??undefined} fallback={row.nickname.charAt(0).toUpperCase()}/></span><span><strong>{row.nickname}{row.is_me?' (você)':''}</strong><small>Nível {levelInfo(row.total_xp).level}</small></span></div></td>
   <td>{row.score}</td>
  </tr>)}
 </tbody></table>;
}

export function Ranking({userId,onExit}:{userId:string;onExit:()=>void}){
 const [board,setBoard]=useState<Board>('season'),[rows,setRows]=useState<Row[]|null>(null),[previous,setPrevious]=useState<Row[]>([]);
 const [joined,setJoined]=useState<boolean|null>(null),[ends,setEnds]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[version,setVersion]=useState(0);
 useEffect(()=>{
  let active=true;
  void Promise.all([
   supabase.from('trilha_ranking_optin').select('user_id').eq('user_id',userId).maybeSingle(),
   supabase.rpc('trilha_season_ends'),
   supabase.rpc('trilha_ranking',{p_board:'previous'})
  ]).then(([optin,season,last])=>{
   if(!active)return;
   if(!optin.error)setJoined(Boolean(optin.data));
   if(!season.error&&season.data)setEnds(String(season.data));
   if(!last.error&&Array.isArray(last.data))setPrevious(last.data as Row[]);
  });
  return()=>{active=false};
 },[userId,version]);
 useEffect(()=>{
  let active=true;setRows(null);
  void supabase.rpc('trilha_ranking',{p_board:board}).then(({data,error})=>{
   if(!active)return;
   if(error){setMessage('Não foi possível carregar o ranking.');setRows([])}else setRows(Array.isArray(data)?data as Row[]:[]);
  });
  return()=>{active=false};
 },[board,version]);
 const toggle=useCallback(async()=>{
  setBusy(true);setMessage('');
  const {error}=joined?await supabase.from('trilha_ranking_optin').delete().eq('user_id',userId):await supabase.from('trilha_ranking_optin').insert({user_id:userId});
  if(error)setMessage(joined?'Não foi possível sair. Tente novamente.':'Crie um apelido no seu perfil antes de participar.');
  else{setMessage(joined?'Você saiu do ranking.':'Você entrou no ranking.');setVersion(v=>v+1)}
  setBusy(false);
 },[joined,userId]);
 const label=BOARDS.find(item=>item[0]===board)![2];
 return <section className="tt-dash-panel tt-ranking">
  <h2 id="tt-ranking-title" tabIndex={-1}>Ranking Top 10</h2>
  <button onClick={onExit}>← Voltar ao início</button>
  <p>{joined?'Você está participando. Outros jogadores veem seu apelido, avatar, nível e pontuação.':'Participar é opcional. Só apelido, avatar, nível e pontuação aparecem, nunca seu nome ou e-mail.'}</p>
  <button disabled={busy||joined===null} onClick={()=>void toggle()}>{joined?'Sair do ranking':'Participar do ranking'}</button>
  <p role="status">{message}</p>
  <div className="tt-rank-tabs" role="group" aria-label="Tipo de ranking">{BOARDS.map(([id,title])=><button key={id} aria-pressed={board===id} onClick={()=>setBoard(id)}>{title}</button>)}</div>
  {board==='season'&&<p>Prêmios: 1º 200 · 2º 100 · 3º 50 moedas.{ends&&<> Termina em <strong>{timeLeft(ends)}</strong>.</>}</p>}
  {rows===null?<p>Carregando…</p>:rows.length===0?<p>Ninguém pontuou aqui ainda.</p>:<RankTable rows={rows} label={label} caption={BOARDS.find(item=>item[0]===board)![1]}/>}
  {board==='season'&&previous.length>0&&<RankTable rows={previous.filter(row=>row.place<=3||row.is_me)} label="XP" caption="Resultado da temporada anterior"/>}
 </section>;
}
