import React,{useEffect,useMemo,useState} from 'react';
import {ShieldCheck,UploadCloud,LogOut,X,Image as ImageIcon} from 'lucide-react';
import {cloudConfigured,supabase,useCloudAuth} from './CloudAuth.jsx';
import './admin-portal.css';

const ADMIN_EMAIL=String(import.meta.env.VITE_ADMIN_EMAIL||'').trim().toLowerCase();

export default function AdminPortal({open,onClose}){
 const cloud=useCloudAuth();
 const [password,setPassword]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [file,setFile]=useState(null);
 const [preview,setPreview]=useState('');
 const [savedUrl,setSavedUrl]=useState('');
 const userEmail=String(cloud.session?.user?.email||'').trim().toLowerCase();
 const isAdmin=Boolean(ADMIN_EMAIL&&userEmail===ADMIN_EMAIL);

 useEffect(()=>{
  if(!file){setPreview('');return}
  const url=URL.createObjectURL(file);setPreview(url);
  return()=>URL.revokeObjectURL(url);
 },[file]);

 const currentUrl=useMemo(()=>{
  if(!supabase)return '';
  const {data}=supabase.storage.from('dam-assets').getPublicUrl('dam-robot.png');
  return data?.publicUrl||'';
 },[]);

 async function signIn(e){
  e.preventDefault();setBusy(true);setError('');setNotice('');
  try{
   if(!cloudConfigured||!supabase)throw new Error('The Supabase project is not connected.');
   if(!ADMIN_EMAIL)throw new Error('The default admin email has not been configured on the frontend deployment.');
   const {error}=await supabase.auth.signInWithPassword({email:ADMIN_EMAIL,password});
   if(error)throw error;
   setPassword('');
   setNotice('Signed in. Checking administrator access…');
  }catch(err){setError(err.message||'Admin sign-in failed.')}
  finally{setBusy(false)}
 }

 async function uploadAvatar(e){
  e.preventDefault();setError('');setNotice('');
  if(!isAdmin){setError('This account is not authorised to change the DAM avatar.');return}
  if(!file){setError('Choose a robot image first.');return}
  if(!['image/png','image/webp','image/jpeg'].includes(file.type)){setError('Use a PNG, WebP or JPEG image. A transparent PNG is recommended.');return}
  if(file.size>8*1024*1024){setError('The image must be 8 MB or smaller.');return}
  setBusy(true);
  try{
   const {error}=await supabase.storage.from('dam-assets').upload('dam-robot.png',file,{upsert:true,contentType:file.type,cacheControl:'0'});
   if(error)throw error;
   setSavedUrl(currentUrl+(currentUrl.includes('?')?'&':'?')+'v='+Date.now());
   window.dispatchEvent(new Event('dam-robot-updated'));
   setNotice('Robot image saved. It will now replace the built-in robot throughout the classroom.');
   setFile(null);
  }catch(err){setError(err.message||'Could not upload the robot image. Check that the DAM avatar storage SQL has been run in Supabase.')}
  finally{setBusy(false)}
 }

 if(!open)return null;
 return <div className="overlay admin-overlay" onClick={onClose}>
  <section className="admin-portal" onClick={e=>e.stopPropagation()}>
   <header className="admin-portal-head">
    <div className="admin-portal-title"><span><ShieldCheck size={19}/></span><div><b>DAM Admin Portal</b><small>Private classroom controls</small></div></div>
    <button className="icon-btn" onClick={onClose} aria-label="Close admin portal"><X size={18}/></button>
   </header>
   {!ADMIN_EMAIL?<div className="admin-portal-message error">Admin access is not configured. Set VITE_ADMIN_EMAIL on the DAM frontend service in Render.</div>
   :!cloudConfigured?<div className="admin-portal-message error">Supabase is not connected. The admin portal needs Supabase Authentication and Storage.</div>
   :!cloud.session?<form className="admin-login" onSubmit={signIn}>
    <div className="admin-lock-icon"><ShieldCheck size={27}/></div>
    <h2>Administrator sign in</h2>
    <p>This sign-in is only for the designated DAM administrator. Learners do not need an account to use the classroom.</p>
    <label>Admin Gmail<input value={ADMIN_EMAIL} readOnly type="email"/></label>
    <label>Admin password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required placeholder="Your admin password"/></label>
    <button className="admin-primary" disabled={busy}>{busy?'Checking…':'Sign in to Admin Portal'}</button>
    <small>The admin user must first be created in Supabase Authentication by the project owner.</small>
   </form>
   :!isAdmin?<div className="admin-login">
    <div className="admin-portal-message error">Access denied. The signed-in email is not the configured administrator.</div>
    <p>Signed in as {userEmail}</p>
    <button className="admin-secondary" onClick={cloud.signOut}><LogOut size={15}/> Sign out</button>
   </div>
   :<div className="admin-portal-body">
    <div className="admin-verified"><ShieldCheck size={16}/> Administrator verified <span>{ADMIN_EMAIL}</span><button onClick={cloud.signOut}><LogOut size={14}/> Sign out</button></div>
    <div className="admin-section-heading"><div><h2>Robot avatar</h2><p>Upload one image to replace the built-in 3D robots across the student registration screen and classroom.</p></div></div>
    <div className="admin-avatar-preview">
     {preview?<img src={preview} alt="Selected DAM robot preview"/>:savedUrl?<img src={savedUrl} alt="Uploaded DAM robot"/>:currentUrl?<img src={currentUrl} alt="Current DAM robot" onError={e=>{e.currentTarget.style.display='none'}}/>:<div className="admin-avatar-empty"><ImageIcon size={32}/><span>No custom robot image uploaded yet</span></div>}
    </div>
    <form onSubmit={uploadAvatar} className="admin-upload-form">
     <label className="admin-file-picker"><UploadCloud size={17}/><span>{file?file.name:'Choose robot image'}</span><input type="file" accept="image/png,image/webp,image/jpeg" onChange={e=>{setFile(e.target.files?.[0]||null);setError('');setNotice('')}}/></label>
     <small>Recommended: PNG with a transparent background. Maximum 8 MB. Only this uploaded avatar will be shown once saved.</small>
     <button className="admin-primary" disabled={busy||!file}>{busy?'Uploading…':'Save robot image'}</button>
    </form>
    {error&&<div className="admin-portal-message error">{error}</div>}
    {notice&&<div className="admin-portal-message success">{notice}</div>}
   </div>}
   {error&&!cloud.session&&<div className="admin-portal-message error">{error}</div>}
   {notice&&!cloud.session&&<div className="admin-portal-message success">{notice}</div>}
  </section>
 </div>;
}
