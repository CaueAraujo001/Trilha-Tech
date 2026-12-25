import { useEffect,useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './services/supabase';
import { AuthPage } from './pages/AuthPage';
import { StudyPage } from './pages/StudyPage';
import { LegalPage,legalDoc } from './pages/LegalPage';
import { useHoliday } from './components/Holiday';
export default function App(){
 const [session,setSession]=useState<Session|null>(null),[initial,setInitial]=useState(true),[recovering,setRecovering]=useState(false);
 const holiday=useHoliday();
 useEffect(()=>{
   const {data:{subscription}}=supabase.auth.onAuthStateChange((event,next)=>{
     if(event==='PASSWORD_RECOVERY')setRecovering(true);
     if(event==='SIGNED_OUT')setRecovering(false);
     setSession(next);setInitial(false);
   });
   return()=>subscription.unsubscribe();
 },[]);
 const doc=legalDoc(location.search);
 if(doc)return <LegalPage doc={doc}/>;
 return session&&!recovering?<StudyPage key={session.user.id} user={session.user} holiday={holiday}/>:<AuthPage key={recovering?'recovery':'auth'} recovering={recovering} loading={initial} holiday={holiday} onRecoveryDone={()=>setRecovering(false)}/>;
}
