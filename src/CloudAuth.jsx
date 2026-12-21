import React,{createContext,useCallback,useContext,useEffect,useMemo,useState} from 'react';
import {createClient} from '@supabase/supabase-js';
import './cloud-auth.css';

const supabaseUrl=import.meta.env.VITE_SUPABASE_URL||'';
const supabaseKey=import.meta.env.VITE_SUPABASE_ANON_KEY||import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||'';
export const cloudConfigured=Boolean(supabaseUrl&&supabaseKey);
export const supabase=cloudConfigured?createClient(supabaseUrl,supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
const CloudContext=createContext(null);

function AuthScreen({configured,onLocalMode}){
 const [mode,setMode]=useState('signin'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
 async function submit(e){
  e.preventDefault();setBusy(true);setMessage('');setError('');
  try{
   if(mode==='signup'){
    if(password.length<8)throw new Error('Use a password with at least 8 characters.');
    const {data,error}=await supabase.auth.signUp({email:email.trim().toLowerCase(),password,options:{emailRedirectTo:window.location.origin}});
    if(error)throw error;
    if(data.session)setMessage('Your account is ready. Opening your classroom…');
    else setMessage('Supabase accepted the signup, but this does not confirm that an email was delivered. Check your spam folder. If no message arrives, configure custom SMTP in Supabase, then use Resend confirmation email.');
   }else{
    const {error}=await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password});
    if(error)throw error;
   }
  }catch(e){setError(e.message||'Authentication failed. Please try again.')}
  finally{setBusy(false)}
 }
 async function resendConfirmation(){
  setBusy(true);setMessage('');setError('');
  try{
   if(!email.trim())throw new Error('Enter the email address used to create the account.');
   const {error}=await supabase.auth.resend({type:'signup',email:email.trim().toLowerCase(),options:{emailRedirectTo:window.location.origin}});
   if(error)throw error;
   setMessage('Supabase accepted the confirmation resend request. Check your inbox and spam folder. If it still does not arrive, check that custom SMTP is configured and the sender domain is verified.');
  }catch(e){setError(e.message||'Could not resend the confirmation email.')}
  finally{setBusy(false)}
 }
 async function resetPassword(){
  setBusy(true);setMessage('');setError('');
  try{
   if(!email.trim())throw new Error('Enter your email address first.');
   const {error}=await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(),{redirectTo:window.location.origin});
   if(error)throw error;
   setMessage('Password reset instructions have been requested. Email delivery depends on your Supabase SMTP configuration.');
  }catch(e){setError(e.message||'Could not request a reset email.')}
  finally{setBusy(false)}
 }
 return <main className="cloud-auth-screen"><section className="cloud-auth-card">
  <div className="cloud-auth-brand"><span>D</span><div><b>DAM AI CLASSROOM</b><small>YOUR LEARNING ACCOUNT</small></div></div>
  {!configured?<><div className="cloud-auth-icon">☁</div><h1>Connect DAM to its cloud</h1><p className="cloud-auth-lead">Secure student accounts and cross-device saving are prepared, but the Supabase project keys have not been connected to this deployment yet.</p><ol className="cloud-auth-steps"><li>Create a free Supabase project.</li><li>Run the SQL setup file from the project repository: <b>supabase/schema.sql</b>.</li><li>Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the DAM frontend's Render environment.</li><li>Redeploy the frontend.</li></ol><p className="cloud-auth-safety">Only use the public anon/publishable key here. Never put the service-role key in a browser app.</p><button className="cloud-auth-primary" onClick={onLocalMode}>Continue on this device for now</button></>:<>
   <div className="cloud-auth-tabs"><button className={mode==='signin'?'active':''} onClick={()=>{setMode('signin');setMessage('');setError('')}}>Sign in</button><button className={mode==='signup'?'active':''} onClick={()=>{setMode('signup');setMessage('');setError('')}}>Create account</button></div>
   <h1>{mode==='signin'?'Welcome back':'Create your learner account'}</h1><p className="cloud-auth-lead">Your classroom, notes and learning progress will be linked to this account.</p>
   <form onSubmit={submit}><label>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" autoComplete={mode==='signin'?'current-password':'new-password'} minLength="8" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label><button className="cloud-auth-primary" disabled={busy}>{busy?'Please wait…':mode==='signin'?'Sign in to DAM':'Create secure account'}</button></form>
   {mode==='signin'&&<button className="cloud-auth-link" onClick={resetPassword} disabled={busy}>Forgot your password?</button>}
   {message&&<p className="cloud-auth-message">{message}</p>}{mode==='signup'&&message&&<button className="cloud-auth-link" onClick={resendConfirmation} disabled={busy}>{busy?'Sending…':'Resend confirmation email'}</button>}{error&&<p className="cloud-auth-error">{error}</p>}
   <p className="cloud-auth-safety">Your password is managed by Supabase Authentication. DAM does not store or log your password.</p>
   <button className="cloud-auth-guest" onClick={onLocalMode}>Use this device without cloud sync</button>
  </>}
 </section></main>
}

export function CloudAuthProvider({children}){
 const [session,setSession]=useState(null),[authLoading,setAuthLoading]=useState(true),[localMode,setLocalMode]=useState(false);
 const [cloudReady,setCloudReady]=useState(false),[cloudProfile,setCloudProfile]=useState(null),[cloudData,setCloudData]=useState(null),[cloudError,setCloudError]=useState('');
 useEffect(()=>{
  if(!supabase){setAuthLoading(false);return}
  let alive=true;
  supabase.auth.getSession().then(({data,error})=>{if(!alive)return;if(error)setCloudError(error.message);setSession(data?.session||null);setAuthLoading(false)});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{setSession(next);setLocalMode(false);setCloudReady(false);setCloudProfile(null);setCloudData(null);setCloudError('')});
  return()=>{alive=false;subscription.unsubscribe()};
 },[]);
 useEffect(()=>{
  if(!session||!supabase){setCloudReady(false);setCloudProfile(null);setCloudData(null);return}
  let alive=true;setCloudReady(false);setCloudError('');
  (async()=>{
   const [profileResult,dataResult]=await Promise.all([
    supabase.from('learner_profiles').select('*').eq('user_id',session.user.id).maybeSingle(),
    supabase.from('learner_sync').select('data,updated_at').eq('user_id',session.user.id).maybeSingle()
   ]);
   if(!alive)return;
   const errors=[profileResult.error,dataResult.error].filter(Boolean);
   if(errors.length)setCloudError(errors.map(e=>e.message).join(' · '));
   setCloudProfile(profileResult.data||null);setCloudData(dataResult.data||null);setCloudReady(true);
  })();
  return()=>{alive=false};
 },[session?.user?.id]);
 const saveProfile=useCallback(async(profile)=>{
  if(!supabase||!session)return {error:new Error('No signed-in cloud account.')};
  const row={user_id:session.user.id,email:session.user.email||profile.email||null,first_name:profile.firstName||'',last_name:profile.lastName||'',age:profile.age?Number(profile.age):null,phone:profile.phone||'',country:profile.country||'',state:profile.state||'',city:profile.city||'',address:profile.address||'',course:profile.course||'',language:profile.language||'en',level:profile.level||'Beginner',updated_at:new Date().toISOString()};
  const {data,error}=await supabase.from('learner_profiles').upsert(row,{onConflict:'user_id'}).select().single();
  if(error)setCloudError(error.message);else setCloudProfile(data);
  return {data,error};
 },[session?.user?.id,session?.user?.email]);
 const saveLearnerData=useCallback(async(data)=>{
  if(!supabase||!session)return {error:new Error('No signed-in cloud account.')};
  const {data:row,error}=await supabase.from('learner_sync').upsert({user_id:session.user.id,data,updated_at:new Date().toISOString()},{onConflict:'user_id'}).select('data,updated_at').single();
  if(error)setCloudError(error.message);else{setCloudData(row);setCloudError('')}
  return {data:row,error};
 },[session?.user?.id]);
 const signOut=useCallback(async()=>{if(supabase)await supabase.auth.signOut();setLocalMode(false)},[]);
 const exitLocalMode=useCallback(()=>setLocalMode(false),[]);
 const value=useMemo(()=>({session,authLoading,localMode,cloudConfigured,cloudReady,cloudProfile,cloudData,cloudError,saveProfile,saveLearnerData,signOut,exitLocalMode}),[session,authLoading,localMode,cloudReady,cloudProfile,cloudData,cloudError,saveProfile,saveLearnerData,signOut,exitLocalMode]);
 if(authLoading)return <main className="cloud-auth-screen"><div className="cloud-auth-loading">Preparing your secure classroom…</div></main>;
 if(!session&&!localMode)return <AuthScreen configured={cloudConfigured} onLocalMode={()=>setLocalMode(true)}/>;
 if(session&&!cloudReady)return <main className="cloud-auth-screen"><div className="cloud-auth-loading">Loading your saved classroom…</div></main>;
 return <CloudContext.Provider value={value}>{children}</CloudContext.Provider>;
}
export function useCloudAuth(){const value=useContext(CloudContext);if(!value)throw new Error('useCloudAuth must be used inside CloudAuthProvider');return value;}
