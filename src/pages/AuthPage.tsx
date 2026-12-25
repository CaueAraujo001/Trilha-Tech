import { LegalLinks } from './LegalPage';
import { useState, type FormEvent } from 'react';
import { supabase } from '../services/supabase';
import { Brand } from '../components/Brand';
import { Lights, Snow, HolidayGreeting } from '../components/Holiday';
type Mode='login'|'signup'|'forgot'|'reset';
// O provedor devolve cancelamentos e falhas como parâmetros na URL de retorno.
const oauthError=()=>new URLSearchParams(location.search).has('error')||new URLSearchParams(location.hash.slice(1)).has('error')?'Não foi possível concluir o acesso. Tente novamente.':'';
const wording={
 login:['Bem-vindo de volta','Entre para continuar seus estudos.','Entrar'],
 signup:['Crie sua conta','Comece sua jornada de aprendizado.','Cadastrar'],
 forgot:['Recupere sua senha','Enviaremos um link para seu e-mail.','Enviar link'],
 reset:['Defina uma nova senha','Escolha uma nova senha para sua conta.','Salvar senha'],
};
export function AuthPage({recovering,loading,holiday,onRecoveryDone}:{recovering:boolean;loading:boolean;holiday:boolean;onRecoveryDone:()=>void}){
 const [selected,setSelected]=useState<Mode>('login');
 const mode:Mode=recovering?'reset':selected;
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState('');
 const [show,setShow]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState(()=>oauthError());
 const switchMode=(next:Mode)=>{setSelected(next);setShow(false);setPassword('');setStatus('')};
 const submit=async(e:FormEvent)=>{e.preventDefault();if(busy||loading)return;setBusy(true);setStatus('Aguarde…');
 try{
  const redirect=location.origin+location.pathname;
  if(mode==='signup'){
    const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{name:name.trim()},emailRedirectTo:redirect}});
    if(error)throw error;setStatus(data.session?'':'Confira seu e-mail para confirmar o cadastro.');
  }else if(mode==='forgot'){
    const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:redirect});if(error)throw error;setStatus('Se houver uma conta para esse e-mail, você receberá um link.');
  }else if(mode==='reset'){
    const {error}=await supabase.auth.updateUser({password});if(error)throw error;setStatus('Senha atualizada.');onRecoveryDone();
  }else{
    const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;setStatus('');
  }
 }catch(err){setStatus(err instanceof Error?err.message:'Falha na conexão. Tente novamente.')}
 finally{setBusy(false);setPassword('');setShow(false)}
 };
 const google=async()=>{if(busy||loading)return;setBusy(true);setStatus('Abrindo o Google…');
  try{const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)throw error}
  catch(err){setStatus(err instanceof Error?err.message:'Falha na conexão. Tente novamente.');setBusy(false)}
 };
 return <section id="auth-shell" className="auth-shell" aria-label="Acesso ao NextCode">
  {holiday&&<Snow/>}
  <aside className="auth-art"><div className="blue-fire" aria-hidden="true">{[0,1,2,3].map(i=><span className="fire-ribbon" key={i}/>)}</div>
   {holiday&&<Lights/>}<Brand/><div className="auth-art-copy"><h2>Aprenda tecnologia<br/>na prática.</h2><p className="slogan">Learn. Code. Evolve.</p><p>Estude, resolva exercícios e acompanhe sua evolução.</p></div>{holiday&&<HolidayGreeting/>}
  </aside>
  <div className="auth-side"><div className="auth-panel"><Brand mobile/><h2 id="auth-title">{wording[mode][0]}</h2><p id="auth-sub">{wording[mode][1]}</p>
   <form id="auth-form" onSubmit={submit}>
    {mode==='signup'&&<label>Nome<input autoComplete="name" placeholder="Seu nome" value={name} onChange={e=>setName(e.target.value)} required/></label>}
    {mode!=='reset'&&<label>E-mail<input type="email" autoComplete="email" placeholder="voce@email.com" value={email} onChange={e=>setEmail(e.target.value)} required/></label>}
    {mode!=='forgot'&&<div><label htmlFor="auth-password">Senha</label><div className="auth-password-field"><input id="auth-password" type={show?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} placeholder="Sua senha" value={password} onChange={e=>setPassword(e.target.value)} required minLength={6}/><button type="button" aria-label={show?'Ocultar senha':'Mostrar senha'} aria-pressed={show} onClick={()=>setShow(!show)}>{show?'Ocultar':'Mostrar'}</button></div></div>}
    {mode==='login'&&<div className="auth-forgot-row"><button className="link" type="button" onClick={()=>switchMode('forgot')}>Esqueci minha senha</button></div>}
    <button className="primary" disabled={loading||busy}>{busy?'Aguarde…':wording[mode][2]}</button>
   </form>
   {(mode==='login'||mode==='signup')&&<button className="auth-google" type="button" disabled={loading||busy} onClick={google}><img src="https://developers.google.com/static/identity/images/g-logo.png" alt="" width={20} height={20}/>Continuar com Google</button>}
   {(mode==='login'||mode==='signup')&&<p className="auth-consent">Ao criar uma conta ou continuar com o Google, você concorda com os <a href="?pagina=termos" target="_blank" rel="noopener">Termos de uso</a> e declara ter lido a <a href="?pagina=privacidade" target="_blank" rel="noopener">Política de privacidade</a>.</p>}
   <p id="auth-status" role="status">{loading?'Conectando…':status}</p>
   {mode!=='reset'&&<div className="auth-alternate">{mode==='login'?'Ainda não tem conta?':mode==='signup'?'Já tem uma conta?':''}<button className="link" type="button" onClick={()=>switchMode(mode==='login'?'signup':'login')}>{mode==='login'?'Criar conta':'Voltar ao login'}</button></div>}
   {holiday&&<HolidayGreeting mobile/>}
   <LegalLinks/>
  </div></div>
 </section>
}
