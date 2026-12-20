import React,{useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {ContactShadows,Environment,Float,PresentationControls} from '@react-three/drei';
import * as THREE from 'three';

const designs=[
 {name:'DAM Classic',accent:'#4fd8f5',shell:'#dce8f2',joint:'#8faabd',face:'#081726',eye:'#9ff3ff'},
 {name:'DAM Mini',accent:'#ffb86b',shell:'#f3dfc1',joint:'#c59a69',face:'#18202d',eye:'#ffe0a6'},
 {name:'DAM Holo',accent:'#71e9ff',shell:'#5bd9f4',joint:'#4a9db9',face:'#061b35',eye:'#b5f6ff'},
 {name:'DAM Professor',accent:'#dfba70',shell:'#d4dbe5',joint:'#6c7789',face:'#111b2c',eye:'#e7d4a3'},
 {name:'DAM Noor',accent:'#46d5ae',shell:'#ecf3ed',joint:'#a9c4b7',face:'#092b2b',eye:'#a8ffe6'},
 {name:'DAM Rover',accent:'#ff8d79',shell:'#c6d5e1',joint:'#728ca0',face:'#101f2d',eye:'#ffd1c8'}
];

function EyePair({color='#9ff3ff',y=0,z=.44,spread=.14,size=.065}){
 return <group position={[0,y,z]}>
  <mesh position={[-spread,0,0]}><sphereGeometry args={[size,20,16]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4}/></mesh>
  <mesh position={[spread,0,0]}><sphereGeometry args={[size,20,16]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4}/></mesh>
 </group>
}
function FaceScreen({palette,wide=false,mouthRef}){
 return <group>
  <mesh position={[0,0,.43]}><boxGeometry args={[wide?.75:.62,wide?.43:.52,.055]}/><meshPhysicalMaterial color={palette.face} roughness={.13} metalness={.25} clearcoat={1}/></mesh>
  <EyePair color={palette.eye} y={.045} z={.47} spread={wide?.19:.16} size={.06}/>
  <mesh ref={mouthRef} position={[0,-.14,.475]}><capsuleGeometry args={[.022,.07,4,10]}/><meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={1.8}/></mesh>
 </group>
}
function CharacterBody({variant,speaking,listening,action,onGesture,motionEnabled=true}){
 const root=useRef(),head=useRef(),armL=useRef(),armR=useRef(),ring=useRef(),screen=useRef(),mouth=useRef();
 const p=designs[variant]||designs[0];
 useFrame((state,dt)=>{
  if(!motionEnabled)return;
  const t=state.clock.elapsedTime, demo=action==='demo';
  if(root.current){root.current.position.y=variant===2?Math.sin(t*1.25)*.11:Math.sin(t*1.5)*.035;root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,listening?.14:Math.sin(t*.45)*.05,3,dt)}
  if(head.current){head.current.rotation.y=THREE.MathUtils.damp(head.current.rotation.y,listening?.22:Math.sin(t*.8)*.06,4,dt);head.current.rotation.x=THREE.MathUtils.damp(head.current.rotation.x,speaking?-.04:0,4,dt)}
  if(armL.current)armL.current.rotation.z=THREE.MathUtils.damp(armL.current.rotation.z,demo?-.82:Math.sin(t*.9)*.04,5,dt);
  if(armR.current)armR.current.rotation.z=THREE.MathUtils.damp(armR.current.rotation.z,demo?-.22:Math.sin(t*.9+.8)*.04,5,dt);
  if(ring.current)ring.current.rotation.y+=dt*(speaking?.8:.24);
  if(screen.current)screen.current.material.emissiveIntensity=speaking?2.1+.8*Math.sin(t*11):.55+.15*Math.sin(t*2);\n  if(mouth.current)mouth.current.scale.x=THREE.MathUtils.damp(mouth.current.scale.x,speaking ? .65+.8*(.5+.5*Math.sin(t*13)) : .72,18,dt);
 });
 const click={onClick:onGesture};
 if(variant===2)return <group ref={root} {...click}>
  <group ref={ring}><mesh rotation={[Math.PI/2,.3,0]}><torusGeometry args={[.92,.035,12,72]}/><meshStandardMaterial color={p.accent} emissive={p.accent} emissiveIntensity={1.2}/></mesh><mesh rotation={[.4,0,.7]}><torusGeometry args={[.72,.02,10,64]}/><meshStandardMaterial color="#b4a6ff" emissive="#7b7cff" emissiveIntensity={1}/></mesh></group>
  <Float speed={2} rotationIntensity={.12} floatIntensity={.25}><mesh ref={screen}><sphereGeometry args={[.58,40,32]}/><meshPhysicalMaterial color={p.shell} metalness={.25} roughness={.12} transparent opacity={.86} emissive={p.accent} emissiveIntensity={.7}/></mesh>
   <mesh position={[0,.02,.47]}><sphereGeometry args={[.37,32,24]}/><meshStandardMaterial color={p.face}/></mesh><EyePair color={p.eye} y={.09} z={.83} spread={.14} size={.06}/><mesh ref={mouth} position={[0,-.12,.84]}><torusGeometry args={[.06,.012,8,24]}/><meshStandardMaterial color={p.accent} emissive={p.accent}/></mesh>
  </Float>
  {[0,1,2,3].map((n)=><mesh key={n} position={[Math.cos(n*Math.PI/2)*1.1,Math.sin(n*Math.PI/2)*.65,0]}><sphereGeometry args={[.09,18,14]}/><meshStandardMaterial color={p.accent} emissive={p.accent} emissiveIntensity={1.4}/></mesh>)}
 </group>;
 if(variant===5)return <group ref={root} {...click}>
  <mesh position={[0,-.2,0]} castShadow><boxGeometry args={[1.3,.42,.85]}/><meshPhysicalMaterial color={p.shell} metalness={.55} roughness={.28}/></mesh>
  <mesh position={[0,-.02,.13]}><boxGeometry args={[.8,.18,.08]}/><meshStandardMaterial color={p.accent} emissive={p.accent} emissiveIntensity={.6}/></mesh>
  {[-1,1].map(side=>[-1,1].map(front=><group key={side+'-'+front} position={[side*.52,-.38,front*.3]} rotation={[Math.PI/2,0,0]}><mesh><cylinderGeometry args={[.16,.16,.12,24]}/><meshStandardMaterial color="#263746" metalness={.7}/></mesh><mesh position={[0,0,.07]}><torusGeometry args={[.09,.025,8,24]}/><meshStandardMaterial color={p.accent}/></mesh></group>))}
  <group ref={head} position={[0,.48,.12]}><mesh position={[0,.23,0]}><cylinderGeometry args={[.08,.1,.42,18]}/><meshStandardMaterial color={p.joint} metalness={.65}/></mesh><mesh position={[0,.6,0]}><boxGeometry args={[.85,.58,.28]}/><meshPhysicalMaterial color={p.shell} metalness={.5} roughness={.22}/></mesh><FaceScreen palette={p} wide mouthRef={mouth}/><mesh position={[0,.95,0]}><sphereGeometry args={[.09,18,14]}/><meshStandardMaterial color={p.accent} emissive={p.accent}/></mesh></group>
  <group ref={armL} position={[-.65,.02,0]}><mesh position={[-.15,-.1,0]} rotation={[0,0,.5]}><capsuleGeometry args={[.07,.38,6,12]}/><meshStandardMaterial color={p.joint}/></mesh><mesh position={[-.28,-.27,.04]}><sphereGeometry args={[.09,16,12]}/><meshStandardMaterial color={p.accent}/></mesh></group>
  <group ref={armR} position={[.65,.02,0]}><mesh position={[.15,-.1,0]} rotation={[0,0,-.5]}><capsuleGeometry args={[.07,.38,6,12]}/><meshStandardMaterial color={p.joint}/></mesh><mesh position={[.28,-.27,.04]}><sphereGeometry args={[.09,16,12]}/><meshStandardMaterial color={p.accent}/></mesh></group>
 </group>;
 return <group ref={root} {...click}>
  {variant===4&&<mesh position={[0,1.12,-.12]}><torusGeometry args={[.62,.045,12,48,Math.PI]}/><meshStandardMaterial color="#c6a65a" metalness={.75} roughness={.2}/></mesh>}
  {variant===1&&<mesh position={[0,1.08,0]}><sphereGeometry args={[.11,18,14]}/><meshStandardMaterial color={p.accent} emissive={p.accent} emissiveIntensity={1.3}/></mesh>}
  <group ref={head} position={[0,variant===1?.83:1.06,0]}>
   {variant===3?<mesh castShadow><boxGeometry args={[.9,.78,.66]}/><meshPhysicalMaterial color={p.shell} metalness={.52} roughness={.22}/></mesh>:<mesh castShadow><sphereGeometry args={[variant===1?.55:.48,40,30]}/><meshPhysicalMaterial color={p.shell} metalness={.42} roughness={.22} clearcoat={1}/></mesh>}
   {variant===1?<mesh position={[0,-.03,.45]}><sphereGeometry args={[.39,32,24]}/><meshStandardMaterial color={p.face}/></mesh>:<mesh position={[0,-.02,.4]}><boxGeometry args={[variant===3?.76:.72,.52,.06]}/><meshPhysicalMaterial color={p.face} roughness={.14}/></mesh>}
   <EyePair color={p.eye} y={.03} z={variant===1?.86:.44} spread={variant===1?.16:.17} size={variant===1?.07:.058}/>
   <mesh ref={mouth} position={[0,-.15,variant===1?.86:.455]}><capsuleGeometry args={[.022,.06,4,10]}/><meshStandardMaterial color={p.accent} emissive={p.accent} emissiveIntensity={speaking?2:1}/></mesh>
   {variant===1&&<><mesh position={[-.55,0,0]}><sphereGeometry args={[.13,18,14]}/><meshStandardMaterial color={p.accent}/></mesh><mesh position={[.55,0,0]}><sphereGeometry args={[.13,18,14]}/><meshStandardMaterial color={p.accent}/></mesh></>}
  </group>
  <mesh position={[0,.46,0]}><cylinderGeometry args={[.12,.15,.24,20]}/><meshStandardMaterial color={p.joint} metalness={.7}/></mesh>
  <mesh position={[0,-.02,0]} castShadow><capsuleGeometry args={[variant===3?.48:.38,variant===4?1.02:.72,8,22]}/><meshPhysicalMaterial color={p.shell} metalness={.42} roughness={.25} clearcoat={.7}/></mesh>
  {variant===3&&<mesh position={[0,-.12,.39]}><boxGeometry args={[.62,.48,.06]}/><meshPhysicalMaterial color="#243a52" metalness={.4}/></mesh>}
  {variant===4&&<><mesh position={[0,.02,.39]}><torusGeometry args={[.14,.025,10,32]}/><meshStandardMaterial color="#c6a65a" emissive="#c6a65a" emissiveIntensity={.5}/></mesh><mesh position={[0,-.3,.38]}><boxGeometry args={[.52,.22,.06]}/><meshStandardMaterial color="#16765f" metalness={.4}/></mesh></>}
  <mesh position={[0,-.23,.39]}><capsuleGeometry args={[.035,.15,5,12]}/><meshStandardMaterial color={p.accent} emissive={p.accent} emissiveIntensity={1.4}/></mesh>
  <group ref={armL} position={[-.47,.28,0]}><mesh position={[-.12,-.22,0]} rotation={[0,0,.25]}><capsuleGeometry args={[.09,variant===1?.27:.46,7,16]}/><meshPhysicalMaterial color={p.joint} metalness={.55}/></mesh><mesh position={[-.2,-.48,.02]}><sphereGeometry args={[.1,16,12]}/><meshStandardMaterial color={p.accent}/></mesh></group>
  <group ref={armR} position={[.47,.28,0]}><mesh position={[.12,-.22,0]} rotation={[0,0,-.25]}><capsuleGeometry args={[.09,variant===1?.27:.46,7,16]}/><meshPhysicalMaterial color={p.joint} metalness={.55}/></mesh><mesh position={[.2,-.48,.02]}><sphereGeometry args={[.1,16,12]}/><meshStandardMaterial color={p.accent}/></mesh></group>
  {variant===1?<><mesh position={[-.2,-.58,.04]}><sphereGeometry args={[.14,18,14]}/><meshStandardMaterial color="#526779"/></mesh><mesh position={[.2,-.58,.04]}><sphereGeometry args={[.14,18,14]}/><meshStandardMaterial color="#526779"/></mesh></>:<><mesh position={[-.2,-.58,0]}><capsuleGeometry args={[.1,.42,6,14]}/><meshPhysicalMaterial color={p.joint}/></mesh><mesh position={[.2,-.58,0]}><capsuleGeometry args={[.1,.42,6,14]}/><meshPhysicalMaterial color={p.joint}/></mesh></>}
 </group>;
}
export default function Robot3D({skin=0,variant=skin,speaking=false,listening=false,action='idle',onGesture,lowData=false,motionEnabled=true}){
 const safeVariant=Math.max(0,Math.min(5,Number(variant)||0));
 return <div className="robot3d-shell"><Canvas shadows={!lowData} dpr={lowData?[1,1]:[1,1.5]} camera={{position:[0,.2,6.3],fov:37}} gl={{alpha:true,antialias:true}}>
  <ambientLight intensity={1.25}/><directionalLight position={[3,5,4]} intensity={2.7} castShadow shadow-mapSize={[1024,1024]}/><pointLight position={[-3,1,2]} color="#6ccfff" intensity={1.8}/><Environment preset="city"/>
  <PresentationControls global={false} cursor={false} snap={false} speed={1.2} zoom={1} polar={[-.12,.15]} azimuth={[-.45,.45]}><CharacterBody variant={safeVariant} speaking={speaking} listening={listening} action={action} motionEnabled={motionEnabled} onGesture={()=>onGesture?.()}/></PresentationControls>
  <ContactShadows position={[0,-1.25,0]} opacity={.3} scale={3.4} blur={2.4} far={2.5}/>
 </Canvas></div>;
}