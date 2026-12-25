import { supabase } from './supabase';
import type { Completion, ProgressRepository } from './progress';
import type { GameRemote } from './gamification';
const table='trilha_question_completions';
export const progressRepository:ProgressRepository={
  async list(userId){
    const output:Completion[]=[];
    for(let from=0;;from+=500){
      const {data,error}=await supabase.from(table).select('question_id,xp,completed_at,bonus_xp').eq('user_id',userId).order('question_id').range(from,from+499);
      if(error)throw new Error(error.message);
      output.push(...(data as Completion[]));
      if(data.length<500)break;
    }
    return output;
  },
  async applyGame(userId,events){
    const {data,error}=await supabase.rpc('trilha_apply_game_events',{p_expected_user:userId,p_events:events});
    if(error)throw new Error(error.message);
    if(!data||!Array.isArray(data.rows)||!Number.isSafeInteger(data.revision))throw new Error('Resposta de progresso inválida');
    return data as GameRemote;
  },
  async add(userId,rows){
    if(!rows.length)return;
    const {error}=await supabase.from(table).upsert(rows.map(row=>({user_id:userId,...row})),{onConflict:'user_id,question_id',ignoreDuplicates:true});
    if(error)throw new Error(error.message);
  }
};

