import { verifyEvents } from './core.ts';
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
const url=Deno.env.get('SUPABASE_URL')!;
const anon=Deno.env.get('SUPABASE_ANON_KEY')!;
const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply({error:'Método inválido'},405);
 const token=req.headers.get('Authorization');
 if(!token?.startsWith('Bearer '))return reply({error:'Autenticação necessária'},401);
 try{
  if(!url||!anon||!service)return reply({error:'Serviço indisponível'},503);
  const auth=await fetch(url+'/auth/v1/user',{headers:{apikey:anon,Authorization:token}});
  if(!auth.ok)return reply({error:'Autenticação necessária'},401);
  const user=await auth.json();
  if(typeof user.id!=='string')return reply({error:'Autenticação necessária'},401);
  const reader=req.body?.getReader();
  if(!reader)return reply({error:'Eventos inválidos'},400);
  const decoder=new TextDecoder();let size=0,body='';
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1700000){await reader.cancel();return reply({error:'Payload excedido'},413)}body+=decoder.decode(value,{stream:true});}
  body+=decoder.decode();
  let input;try{input=JSON.parse(body)}catch{return reply({error:'JSON inválido'},400)}
  if(!input||input.userId!==user.id)return reply({error:'Usuário inválido'},403);
  let events;try{events=verifyEvents(input.events)}catch{return reply({error:'Eventos inválidos'},400)}
  const rpc=await fetch(url+'/rest/v1/rpc/trilha_apply_verified_events',{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},body:JSON.stringify({p_user:user.id,p_events:events})});
  if(!rpc.ok)return reply({error:'Não foi possível sincronizar'},502);
  return reply(await rpc.json());
 }catch{return reply({error:'Não foi possível sincronizar'},503)}
});
