import { emptyGame, projectGame, type GameEvent, type GameRemote, type GameCompletion } from './gamification';
export type Completion = GameCompletion;
export type Records = Record<string, number>;
export type SyncStatus = 'syncing' | 'synced' | 'offline' | 'error';
export type Snapshot = { records: Records; points: number; status: SyncStatus; cacheSaved: boolean; message?: string; streak:number; best:number; history:GameCompletion[] };
export interface StorageLike { getItem(key:string):string|null; setItem(key:string,value:string):void }
export interface ProgressRepository {
  verified?:boolean;
  list(userId:string):Promise<Completion[]>;
  add(userId:string, rows:Completion[]):Promise<void>;
  applyGame?(userId:string,events:GameEvent[]):Promise<GameRemote>;
}
const safeXP=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<=100000;
function readJSON(storage:StorageLike,key:string):unknown {
  try { return JSON.parse(storage.getItem(key)||'null'); } catch { return null; }
}
function object(value:unknown):Record<string,unknown> { return value && typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{} }
export function readRecords(value:unknown,valid:Set<string>):Records {
  const result:Records={};
  for(const [k,v] of Object.entries(object(value)))if(valid.has(k)&&safeXP(v))result[k]=v;
  return result;
}
// Import old local completion IDs; old version stored only aggregate XP.
// Split the old total over its solved questions so the aggregate is preserved.
export function migrateLegacy(value:unknown,valid:Set<string>):Records {
  const legacy=object(value), keys=Object.keys(object(legacy.feitas)).filter(k=>valid.has(k)&&Boolean(object(legacy.feitas)[k])).sort();
  if(!keys.length)return {};
  const total=typeof legacy.pontos==='number'&&Number.isFinite(legacy.pontos)?Math.max(0,Math.min(Math.floor(legacy.pontos),keys.length*100000)):0;
  const base=Math.floor(total/keys.length),rest=total%keys.length;
  return Object.fromEntries(keys.map((k,i)=>[k,base+(i<rest?1:0)]));
}
// The legacy cache remains readable. Only confirmed/legacy records are stored in
// records; new offline awards are reconstructed from the durable event queue.
const nonnegative=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:0;
const validEvent=(v:unknown, valid:Set<string>):v is GameEvent=>{
 const e=object(v);
 return typeof e.id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(e.id)&&
  (e.kind==='reset'||(e.kind==='correct'&&typeof e.question_id==='string'&&valid.has(e.question_id)));
};
export class ProgressStore {
  private cacheKey:string; private records:Records; private status:SyncStatus='syncing';
  private cacheSaved=true; private message:string|undefined; private run:Promise<void>|null=null; private queued=false; private stopped=false;
  private listeners=new Set<()=>void>(); private snap:Snapshot;
  private game={...emptyGame,revision:0};
  private pending:GameEvent[]=[];private acknowledged=new Set<string>();
  private history:Record<string,GameCompletion>={};
  constructor(private userId:string,private storage:StorageLike,private repo:ProgressRepository,private valid:Set<string>,private online=()=>true) {
    this.cacheKey=(repo.verified?'trilha-progress-v3:':'trilha-progress-v2:')+userId;
    const existing=readJSON(storage,this.cacheKey);
    this.records=existing===null&&!repo.verified?migrateLegacy(readJSON(storage,'trilha:'+userId),valid):readRecords(object(existing).records,valid);
    this.readOtherTab();this.persist();this.snap=this.snapshot();
  }
  private snapshot():Snapshot {
    const projected=projectGame(this.records,this.game,this.pending);
    return {records:projected.records,points:Object.values(projected.records).reduce((a,b)=>a+b,0),
      streak:projected.streak,best:projected.best,history:Object.values(this.history).map(row=>({...row})),
      status:this.status,cacheSaved:this.cacheSaved,message:this.message};
  }
  getSnapshot=()=>this.snap;
  subscribe=(listener:()=>void)=>{this.listeners.add(listener);return ()=>{this.listeners.delete(listener)}};
  private emit(){this.snap=this.snapshot();for(const fn of this.listeners)fn()}
  private persist(){try{this.storage.setItem(this.cacheKey,JSON.stringify({records:this.records,game:this.game,pending:this.pending,acknowledged:[...this.acknowledged],history:this.history}));this.cacheSaved=true}catch{this.cacheSaved=false}}
  private readOtherTab(){
    const stored=object(readJSON(this.storage,this.cacheKey));
    const records=readRecords(stored.records,this.valid),game=object(stored.game);
    const revision=nonnegative(game.revision);
    if(revision>this.game.revision){
      this.game={revision,streak:nonnegative(game.streak),best:nonnegative(game.best)};
      this.records={...this.records,...records};
    }else this.records={...records,...this.records};
    for(const id of Array.isArray(stored.acknowledged)?stored.acknowledged:[])if(typeof id==='string')this.acknowledged.add(id);
    const events=Array.isArray(stored.pending)?stored.pending.filter(e=>validEvent(e,this.valid)):[];
    this.pending=[...new Map([...events,...this.pending].filter(e=>!this.acknowledged.has(e.id)).map(e=>[e.id,e])).values()];
    for(const row of Object.values(object(stored.history))){
      const r=object(row);
      if(typeof r.question_id==='string'&&this.valid.has(r.question_id)&&safeXP(r.xp)&&typeof r.completed_at==='string'&&Number.isFinite(Date.parse(r.completed_at))){
        this.history[r.question_id]??={question_id:r.question_id,xp:r.xp,completed_at:r.completed_at,bonus_xp:nonnegative(r.bonus_xp)};
      }
    }
  }
  // Compatibility for pre-v6 local records and older callers. New UI uses award.
  complete(id:string,xp:number):boolean {
    if(this.repo.verified||this.stopped||!this.valid.has(id)||!safeXP(xp))return false;
    this.readOtherTab();
    if(Object.hasOwn(this.snapshot().records,id)){this.emit();return false}
    this.records[id]=xp;this.persist();this.emit();void this.sync();return true;
  }
  award(id:string,answer?:string):boolean {
    if(this.stopped||!this.valid.has(id)||!this.repo.applyGame||(this.repo.verified&&(typeof answer!=='string'||answer.length>4096)))return false;
    this.readOtherTab();
    if(Object.hasOwn(this.snapshot().records,id)){this.emit();return false}
    this.pending.push({id:crypto.randomUUID(),kind:'correct',question_id:id,answer});
    this.persist();this.emit();void this.sync();return true;
  }
  resetStreak(){
    if(this.stopped||!this.repo.applyGame)return;
    this.readOtherTab();
    if(this.pending.at(-1)?.kind==='reset')return;
    this.pending.push({id:crypto.randomUUID(),kind:'reset'});
    this.persist();this.emit();void this.sync();
  }
  private mergeRemote(rows:Completion[]){
    for(const row of rows)if(this.valid.has(row.question_id)&&safeXP(row.xp)){
      this.records[row.question_id]=row.xp;
      if(row.completed_at&&Number.isFinite(Date.parse(row.completed_at)))this.history[row.question_id]={...row};
    }
  }
  sync=():Promise<void>=>{
    if(this.stopped)return Promise.resolve();
    if(this.run){this.queued=true;return this.run}
    this.run=this.syncLoop().finally(()=>{this.run=null;if(this.queued&&!this.stopped){this.queued=false;void this.sync()}});
    return this.run;
  }
  private async syncLoop(){
    this.queued=false;this.readOtherTab();
    if(!this.online()){this.status='offline';this.emit();return}
    this.status='syncing';this.message=undefined;this.emit();
    try {
      const remote=await this.repo.list(this.userId);if(this.stopped)return;
      this.readOtherTab();if(this.repo.verified)this.records={};this.mergeRemote(remote);
      const seen=new Set(remote.map(r=>r.question_id));
      const missing=Object.entries(this.records).filter(([id])=>!seen.has(id)).map(([question_id,xp])=>({question_id,xp}));
      this.persist();this.emit();
      if(!this.repo.verified&&missing.length){
        await this.repo.add(this.userId,missing);if(this.stopped)return;
        const after=await this.repo.list(this.userId);if(this.stopped)return;
        this.readOtherTab();this.mergeRemote(after);
      }
      if(this.repo.applyGame){
        // Even with no pending events, load the authoritative cross-device state.
        do {
          const batch=this.pending.slice(0,100);
          const result=await this.repo.applyGame(this.userId,batch);if(this.stopped)return;
          this.readOtherTab();
          if(this.repo.verified)this.records={};
          this.mergeRemote(result.rows);
          if(result.revision>=this.game.revision)this.game={revision:result.revision,streak:result.streak,best:result.best};
          for(const e of batch)this.acknowledged.add(e.id);
          this.pending=this.pending.filter(e=>!this.acknowledged.has(e.id));
          this.persist();this.emit();
        }while(this.pending.length);
      }
      this.persist();this.status='synced';this.emit();
    } catch(e) {
      if(this.stopped)return;
      this.status=this.online()?'error':'offline';this.message=e instanceof Error?e.message:String(e);
      this.persist();this.emit();
    }
  }
  dispose(){this.stopped=true;this.listeners.clear()}
}
