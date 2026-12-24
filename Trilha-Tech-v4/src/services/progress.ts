export type Completion = { question_id: string; xp: number };
export type Records = Record<string, number>;
export type SyncStatus = 'syncing' | 'synced' | 'offline' | 'error';
export type Snapshot = { records: Records; points: number; status: SyncStatus; cacheSaved: boolean; message?: string };
export interface StorageLike { getItem(key:string):string|null; setItem(key:string,value:string):void }
export interface ProgressRepository {
  list(userId:string):Promise<Completion[]>;
  add(userId:string, rows:Completion[]):Promise<void>;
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
export class ProgressStore {
  private cacheKey:string; private records:Records; private status:SyncStatus='syncing';
  private cacheSaved=true; private message:string|undefined; private run:Promise<void>|null=null; private queued=false; private stopped=false;
  private listeners=new Set<()=>void>(); private snap:Snapshot;
  constructor(private userId:string,private storage:StorageLike,private repo:ProgressRepository,private valid:Set<string>,private online=()=>true) {
    this.cacheKey='trilha-progress-v2:'+userId;
    const existing=readJSON(storage,this.cacheKey);
    this.records=existing===null?migrateLegacy(readJSON(storage,'trilha:'+userId),valid):readRecords(object(existing).records,valid);
    this.persist(); this.snap=this.snapshot();
  }
  private snapshot():Snapshot {return {records:{...this.records},points:Object.values(this.records).reduce((a,b)=>a+b,0),status:this.status,cacheSaved:this.cacheSaved,message:this.message}}
  getSnapshot=()=>this.snap;
  subscribe=(listener:()=>void)=>{this.listeners.add(listener);return ()=>{this.listeners.delete(listener)}};
  private emit(){this.snap=this.snapshot();for(const fn of this.listeners)fn()}
  private persist(){try{this.storage.setItem(this.cacheKey,JSON.stringify({records:this.records}));this.cacheSaved=true}catch{this.cacheSaved=false}}
  private readOtherTab(){const stored=readRecords(object(readJSON(this.storage,this.cacheKey)).records,this.valid);this.records={...stored,...this.records}}
  complete(id:string,xp:number):boolean {
    if(this.stopped||!this.valid.has(id)||!safeXP(xp))return false;
    this.readOtherTab();
    if(Object.hasOwn(this.records,id)){this.emit();return false}
    this.records[id]=xp;this.persist();this.emit();void this.sync();return true;
  }
  private mergeRemote(rows:Completion[]){for(const row of rows){if(this.valid.has(row.question_id)&&safeXP(row.xp))this.records[row.question_id]=row.xp}}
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
      this.readOtherTab();this.mergeRemote(remote);
      const seen=new Set(remote.map(r=>r.question_id));
      const missing=Object.entries(this.records).filter(([id])=>!seen.has(id)).map(([question_id,xp])=>({question_id,xp}));
      this.persist();this.emit();
      if(missing.length){
        await this.repo.add(this.userId,missing);if(this.stopped)return;
        const after=await this.repo.list(this.userId);if(this.stopped)return;
        this.readOtherTab();this.mergeRemote(after);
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
