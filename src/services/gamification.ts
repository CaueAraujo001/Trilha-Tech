export type GameState = { streak:number; best:number };
export type GameEvent = { id:string; kind:'correct'|'reset'; question_id?:string; answer?:string };
export type GameCompletion = { question_id:string; xp:number; completed_at?:string; bonus_xp?:number };
export type GameRemote = { rows:GameCompletion[]; streak:number; best:number; revision:number };
export const emptyGame:GameState={streak:0,best:0};
export const levels=[
 {title:'Iniciante',xp:0},{title:'Aprendiz',xp:100},{title:'Explorador',xp:250},
 {title:'Programador Júnior',xp:450},{title:'Desenvolvedor',xp:700},{title:'Especialista',xp:1000},
 {title:'Engenheiro de Código',xp:1350},{title:'Arquiteto Digital',xp:1750},
 {title:'Mestre do Código',xp:2200},{title:'Lenda Tech',xp:2500}
];
export function levelInfo(points:number){
 const index=levels.reduce((n,l,i)=>points>=l.xp?i:n,0);
 const current=levels[index],next=levels[index+1];
 return {level:index+1,title:current.title,threshold:current.xp,next:next?.xp??null,
  progress:next?Math.max(0,Math.min(100,Math.round((points-current.xp)/(next.xp-current.xp)*100))):100,
  remaining:next?Math.max(0,next.xp-points):0};
}
export const bonusFor=(streak:number):number=>((({3:5,5:10,10:25,15:40,20:60}) as Record<number,number>)[streak]||0);
export const baseFor=(id:string):number=>/^[a-z]+1\d+$/.test(id)?20:10;
export function projectGame(records:Record<string,number>,game:GameState,events:GameEvent[]){
 const result={...records};let {streak,best}=game;
 for(const event of events){
  if(event.kind==='reset'){streak=0;continue}
  const id=event.question_id;
  if(!id||Object.hasOwn(result,id))continue;
  streak++;best=Math.max(best,streak);result[id]=baseFor(id)+bonusFor(streak);
 }
 return {records:result,streak,best};
}
// Release v6.0: this immutable baseline must never be expanded or renumbered.
// New collections can define their own badge IDs and question manifests.
// Keep these original question IDs valid when expanding the catalog.
const v6Technologies=[
 ['sql','SQL','🗄️'],['git','Git','🦊'],['python','Python','🐍'],
 ['js','JavaScript','🟨'],['docker','Docker','🐳'],
 ['ansible','Ansible','⚙️'],['terraform','Terraform','☁️']
] as const;
const v6Manifest=v6Technologies.map(([id,name,icon])=>({
 id,name,icon,
 questionIds:[...Array.from({length:13},(_,index)=>id+'0'+index),
              ...Array.from({length:12},(_,index)=>id+'1'+index)]
}));
export function achievements(records:Readonly<Record<string,number>>,points:number,best:number){
 const done=Object.keys(records).length;
 const completed=(id:string)=>Object.hasOwn(records,id);
 const allOriginal=v6Manifest.every(t=>t.questionIds.every(completed));
 const count=[
  ['first','🌱','Primeiro passo',1],['ten','⚡','Aquecimento',10],
  ['twentyfive','🎯','Determinação',25],['fifty','🚀','Em ascensão',50],
  ['hundred','💎','Persistência',100]
 ] as const;
 const streak=[
  ['streak5','🔥','Embalado',5],['streak10','⚔️','Imparável',10],['streak20','🏆','Invencível',20]
 ] as const;
 const badges:{id:string;icon:string;title:string;description:string;unlocked:boolean}[]=[
  ...count.map(([id,icon,title,n])=>({id,icon,title,description:'Resolver '+n+(n===1?' questão':' questões'),unlocked:done>=n})),
  {id:'all',icon:'👑',title:'Domínio total',description:'Resolver as 175 questões originais da v6.0',unlocked:allOriginal},
  ...streak.map(([id,icon,title,n])=>({id,icon,title,description:n+' acertos consecutivos',unlocked:best>=n})),
  {id:'explorer',icon:'🌐',title:'Explorador Tech',description:'Resolver uma questão original de cada uma das sete tecnologias da v6.0',unlocked:v6Manifest.every(t=>t.questionIds.some(completed))},
  ...v6Manifest.map(t=>({id:'master-'+t.id,icon:t.icon,title:'Mestre '+t.name,description:'Concluir as 25 questões originais de '+t.name,unlocked:t.questionIds.every(completed)})),
  ...([['level3','🥉','Primeira evolução',3],['level5','🥈','Código avançado',5],['level10','🥇','Lenda Tech',10]] as const).map(([id,icon,title,n])=>({id,icon,title,description:'Alcançar nível '+n,unlocked:levelInfo(points).level>=n}))
 ];
 return badges;
}
