import { supabase } from './supabase';
import type { Completion, ProgressRepository } from './progress';
const table='trilha_question_completions';
export const progressRepository:ProgressRepository={
  async list(userId){
    const output:Completion[]=[];
    for(let from=0;;from+=500){
      const {data,error}=await supabase.from(table).select('question_id,xp').eq('user_id',userId).order('question_id').range(from,from+499);
      if(error)throw new Error(error.message);
      output.push(...(data as Completion[]));
      if(data.length<500)break;
    }
    return output;
  },
  async add(userId,rows){
    if(!rows.length)return;
    const {error}=await supabase.from(table).upsert(rows.map(row=>({user_id:userId,...row})),{onConflict:'user_id,question_id',ignoreDuplicates:true});
    if(error)throw new Error(error.message);
  }
};
