import React,{useEffect,useState} from 'react';
import Robot3D from './Robot3D.jsx';
import {supabase} from './CloudAuth.jsx';

export default function RobotAvatar(props){
 const [revision,setRevision]=useState(0);
 const [loaded,setLoaded]=useState(false);
 useEffect(()=>{
  const refresh=()=>{setLoaded(false);setRevision(v=>v+1)};
  window.addEventListener('dam-robot-updated',refresh);
  return()=>window.removeEventListener('dam-robot-updated',refresh);
 },[]);
 const baseUrl=supabase?.storage.from('dam-assets').getPublicUrl('dam-robot.png')?.data?.publicUrl||'';
 const imageUrl=baseUrl?baseUrl+(baseUrl.includes('?')?'&':'?')+'v='+revision:'';
 return <div className="dam-avatar">
  {imageUrl&&<img className={'dam-avatar-image '+(loaded?'loaded':'')} src={imageUrl} alt="DAM AI teacher" onLoad={()=>setLoaded(true)} onError={()=>setLoaded(false)}/>}
  {!loaded&&<Robot3D {...props}/>}
 </div>;
}
