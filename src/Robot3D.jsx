import React,{useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {ContactShadows,Environment,PresentationControls} from '@react-three/drei';
import * as THREE from 'three';

// Twelve articulated humanoid androids. The shared visual language is ceramic
// white/silver armour over a dark mechanical endoskeleton, with individual
// silhouettes, helmets, proportions and restrained identification accents.
const designs=[
 {name:'DAM Sentinel',shell:'#e6ebef',joint:'#252c34',accent:'#65c9e8',frame:'#111a22',head:'helmet',headW:.38,headH:.42,chestW:.69,shoulder:.53,arm:.96,leg:1.00,thigh:1.0,armor:'rounded',detail:'lens'},
 {name:'DAM Striker',shell:'#e1e5e9',joint:'#202832',accent:'#d45d58',frame:'#111820',head:'blade',headW:.34,headH:.46,chestW:.58,shoulder:.47,arm:.91,leg:1.04,thigh:.88,armor:'angular',detail:'fin'},
 {name:'DAM Atlas',shell:'#d8dfe5',joint:'#222a32',accent:'#8cb5d3',frame:'#101820',head:'block',headW:.43,headH:.40,chestW:.79,shoulder:.60,arm:1.08,leg:1.02,thigh:1.22,armor:'heavy',detail:'bolts'},
 {name:'DAM Nova',shell:'#edf1f3',joint:'#29323a',accent:'#65d7d0',frame:'#121c24',head:'oval',headW:.36,headH:.45,chestW:.59,shoulder:.46,arm:.87,leg:1.08,thigh:.88,armor:'smooth',detail:'halo'},
 {name:'DAM Scholar',shell:'#e8e7e1',joint:'#272c31',accent:'#c6a66b',frame:'#13191e',head:'visor',headW:.38,headH:.43,chestW:.68,shoulder:.52,arm:.96,leg:1.00,thigh:1.0,armor:'formal',detail:'crest'},
 {name:'DAM Explorer',shell:'#dce4e9',joint:'#202b33',accent:'#8cc4a6',frame:'#111a21',head:'scout',headW:.37,headH:.43,chestW:.64,shoulder:.51,arm:.96,leg:1.04,thigh:1.0,armor:'utility',detail:'antenna'},
 {name:'DAM Guardian',shell:'#e4e9ed',joint:'#202a33',accent:'#74a9de',frame:'#101820',head:'guard',headW:.40,headH:.40,chestW:.73,shoulder:.59,arm:1.08,leg:1.02,thigh:1.12,armor:'shield',detail:'shoulder'},
 {name:'DAM Sprinter',shell:'#f0f2f2',joint:'#202931',accent:'#8dd2e7',frame:'#111920',head:'narrow',headW:.32,headH:.43,chestW:.55,shoulder:.43,arm:.85,leg:1.17,thigh:.82,armor:'stream',detail:'racing'},
 {name:'DAM Medic',shell:'#edf0ec',joint:'#28312d',accent:'#65c99b',frame:'#131d1a',head:'round',headW:.39,headH:.41,chestW:.67,shoulder:.51,arm:.94,leg:1.00,thigh:1.0,armor:'soft',detail:'medical'},
 {name:'DAM Engineer',shell:'#bfc8cf',joint:'#171e24',accent:'#ed9a54',frame:'#0d151b',head:'industrial',headW:.39,headH:.40,chestW:.70,shoulder:.55,arm:1.02,leg:1.02,thigh:1.08,armor:'mechanical',detail:'toolpack'},
 {name:'DAM Zenith',shell:'#dfe2e7',joint:'#171d25',accent:'#c8b47a',frame:'#0b1119',head:'premium',headW:.36,headH:.44,chestW:.63,shoulder:.49,arm:.92,leg:1.03,thigh:.94,armor:'premium',detail:'gold'},
 {name:'DAM Pioneer',shell:'#d9d8ce',joint:'#252a2c',accent:'#d0a34e',frame:'#14191b',head:'rugged',headW:.40,headH:.42,chestW:.72,shoulder:.56,arm:1.02,leg:1.03,thigh:1.12,armor:'rugged',detail:'backpack'}
];

function Plate({position,scale,color,geometry='box',rotation=[0,0,0],metalness=.58,roughness=.3}){
 const shape=geometry==='sphere'?<sphereGeometry args={[1,28,20]}/>:geometry==='cylinder'?<cylinderGeometry args={[.5,.5,1,24]}/>:<boxGeometry args={[1,1,1]}/>;
 return <mesh position={position} scale={scale} rotation={rotation} castShadow receiveShadow>{shape}<meshPhysicalMaterial color={color} metalness={metalness} roughness={roughness} clearcoat={.65} clearcoatRoughness={.2}/></mesh>;
}
function Joint({position,size=.105,color='#252c34'}){
 return <mesh position={position} castShadow><sphereGeometry args={[size,20,16]}/><meshStandardMaterial color={color} metalness={.82} roughness={.28}/></mesh>;
}
function EyeSensor({position,accent,size=.055,refProp}){
 return <mesh ref={refProp} position={position}><sphereGeometry args={[size,20,16]}/><meshPhysicalMaterial color="#111923" metalness={.75} roughness={.14} emissive={accent} emissiveIntensity={.7}/></mesh>;
}
function AndroidArm({side,design,armRef}){
 const p=design, s=side;
 return <group ref={armRef} position={[s*p.shoulder,.77,0]} scale={[p.arm,p.arm,p.arm]}>
  <Joint position={[0,0,0]} size={.15} color={p.joint}/>
  <mesh position={[s*.075,-.22,0]} rotation={[0,0,-s*.12]} castShadow><capsuleGeometry args={[.105,.30,7,14]}/><meshStandardMaterial color={p.joint} metalness={.8} roughness={.3}/></mesh>
  <Plate position={[s*.075,-.22,.105]} scale={[.22,.31,.13]} color={p.shell} geometry={p.armor==='angular'?'box':'sphere'} rotation={[0,0,-s*.12]}/>
  <Joint position={[s*.11,-.43,.01]} size={.115} color={p.joint}/>
  <mesh position={[s*.13,-.63,0]} rotation={[0,0,s*.06]} castShadow><capsuleGeometry args={[.09,.31,7,14]}/><meshStandardMaterial color={p.joint} metalness={.82} roughness={.28}/></mesh>
  <Plate position={[s*.13,-.63,.105]} scale={[.19,.34,.12]} color={p.shell} geometry={p.armor==='angular'?'box':'sphere'} rotation={[0,0,s*.06]}/>
  <Joint position={[s*.14,-.83,0]} size={.075} color={p.joint}/>
  <Plate position={[s*.14,-.94,.055]} scale={[.15,.20,.12]} color={p.shell} geometry="box"/>
  {[-1,0,1].map((n)=><mesh key={n} position={[s*.14+n*.065,-1.075,.09]} rotation={[0,0,s*n*.07]}><capsuleGeometry args={[.022,.115,4,8]}/><meshStandardMaterial color={p.joint} metalness={.8}/></mesh>)}
  <mesh position={[s*.25,-.97,.045]} rotation={[0,0,-s*.55]}><capsuleGeometry args={[.023,.10,4,8]}/><meshStandardMaterial color={p.joint} metalness={.8}/></mesh>
 </group>
}
function AndroidLeg({side,design}){
 const p=design,s=side, thigh=.19*p.thigh;
 return <group position={[s*.20,-.11,0]} scale={[1,p.leg,1]}>
  <mesh position={[0,-.26,0]} castShadow><capsuleGeometry args={[thigh,.36,7,14]}/><meshStandardMaterial color={p.joint} metalness={.82} roughness={.3}/></mesh>
  <Plate position={[0,-.27,.105]} scale={[thigh*1.55,.40,.13]} color={p.shell} geometry={p.armor==='angular'?'box':'sphere'}/>
  <Joint position={[0,-.51,.01]} size={.12} color={p.joint}/>
  <mesh position={[0,-.77,0]} castShadow><capsuleGeometry args={[.105,.42,7,14]}/><meshStandardMaterial color={p.joint} metalness={.84} roughness={.28}/></mesh>
  <Plate position={[0,-.78,.105]} scale={[.23,.48,.14]} color={p.shell} geometry={p.armor==='angular'?'box':'sphere'}/>
  <Plate position={[0,-1.04,.055]} scale={[.13,.12,.13]} color={p.joint} geometry="cylinder"/>
  <Plate position={[0,-1.16,.13]} scale={[.26,.14,.39]} color={p.shell} geometry={p.armor==='rugged'?'box':'sphere'}/>
  <Plate position={[0,-1.225,.36]} scale={[.25,.035,.05]} color={p.accent}/>
 </group>
}
function Head({design,headRef,visorRef,sensorRef}){
 const p=design, headShape=p.head;
 return <group ref={headRef} position={[0,1.34,0]}>
  <Joint position={[0,-.22,0]} size={.15} color={p.joint}/>
  <mesh position={[0,.02,0]} castShadow>
   {headShape==='block'||headShape==='industrial'?<boxGeometry args={[p.headW*2,p.headH*1.45,.38]}/>:<sphereGeometry args={[.5,32,24]}/>}
   <meshPhysicalMaterial color={p.shell} metalness={.68} roughness={.25} clearcoat={1}/>
  </mesh>
  {headShape==='blade'&&<Plate position={[0,.22,.02]} scale={[.25,.18,.28]} color={p.shell} geometry="box" rotation={[0,0,.12]}/>}
  {headShape==='scout'&&<Plate position={[0,.25,-.03]} scale={[.38,.10,.23]} color={p.joint} geometry="box"/>}
  {headShape==='guard'&&<Plate position={[0,.15,.04]} scale={[.42,.16,.25]} color={p.shell} geometry="box"/>}
  {headShape==='premium'&&<Plate position={[0,.24,-.02]} scale={[.32,.08,.2]} color={p.accent} geometry="box"/>}
  {headShape==='rugged'&&<Plate position={[0,.25,0]} scale={[.46,.09,.34]} color={p.joint} geometry="box"/>}
  <Plate position={[0,-.015,.245]} scale={[p.headW*1.48,.19,.075]} color="#080f16" geometry="box" metalness={.82} roughness={.16}/>
  <Plate position={[-.105,-.005,.292]} scale={[.075,.075,.025]} color="#202a33" geometry="sphere" metalness={.9} roughness={.12}/>
  <EyeSensor position={[-.105,-.005,.321]} accent={p.accent} size={.037}/>
  <EyeSensor position={[.105,-.005,.321]} accent={p.accent} size={.037} refProp={sensorRef}/>
  <Plate position={[-p.headW*.83,.035,.12]} scale={[.115,.115,.115]} color={p.joint} geometry="cylinder" rotation={[0,0,Math.PI/2]}/>
  <Plate position={[-p.headW*.83,.035,.19]} scale={[.068,.068,.035]} color="#090f15" geometry="sphere" metalness={.94} roughness={.1}/>
  <mesh ref={visorRef} position={[0,-.17,.25]}><boxGeometry args={[.20,.025,.025]}/><meshStandardMaterial color={p.accent} emissive={p.accent} emissiveIntensity={.4}/></mesh>
  {(headShape==='scout'||headShape==='industrial')&&<><Joint position={[.20,.28,-.02]} size={.055} color={p.joint}/><mesh position={[.20,.42,-.02]}><cylinderGeometry args={[.018,.025,.24,10]}/><meshStandardMaterial color={p.joint} metalness={.85}/></mesh></>}
  {headShape==='premium'&&<Plate position={[0,.29,.0]} scale={[.12,.025,.24]} color={p.accent} geometry="box"/>}
  {p.detail==='crest'&&<Plate position={[0,.33,-.04]} scale={[.07,.18,.09]} color={p.accent} geometry="box"/>}
 </group>
}
function CharacterBody({variant,speaking,listening,action,onGesture,motionEnabled=true}){
 const root=useRef(),head=useRef(),armL=useRef(),armR=useRef(),visor=useRef(),sensor=useRef();
 const p=designs[variant]||designs[0];
 useFrame((state,dt)=>{
  if(!motionEnabled)return;
  const t=state.clock.elapsedTime,demo=action==='demo';
  if(root.current){root.current.position.y=Math.sin(t*1.4)*.018;root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,listening?.10:Math.sin(t*.35)*.025,3,dt)}
  if(head.current){head.current.rotation.y=THREE.MathUtils.damp(head.current.rotation.y,listening?.20:Math.sin(t*.7)*.045,4,dt);head.current.rotation.x=THREE.MathUtils.damp(head.current.rotation.x,speaking?-.045:0,4,dt)}
  if(armL.current)armL.current.rotation.z=THREE.MathUtils.damp(armL.current.rotation.z,demo?-.62:Math.sin(t*.8)*.025,4,dt);
  if(armR.current)armR.current.rotation.z=THREE.MathUtils.damp(armR.current.rotation.z,demo?.25:Math.sin(t*.8+.8)*.025,4,dt);
  if(visor.current)visor.current.material.emissiveIntensity=speaking?1.4+.9*Math.sin(t*10):.35+.12*Math.sin(t*2);
  if(sensor.current)sensor.current.scale.setScalar(speaking?1+.18*(.5+.5*Math.sin(t*12)):1);
 });
 return <group ref={root} onClick={()=>onGesture?.()}>
  <Plate position={[0,.75,0]} scale={[p.shoulder*1.35,.16,.28]} color={p.joint} geometry="box"/>
  <mesh position={[0,.38,0]} castShadow><capsuleGeometry args={[.31,.57,8,18]}/><meshStandardMaterial color={p.frame} metalness={.72} roughness={.36}/></mesh>
  <Plate position={[0,.43,.18]} scale={[p.chestW,.66,.19]} color={p.shell} geometry={p.armor==='angular'||p.armor==='mechanical'?'box':'sphere'}/>
  <Plate position={[0,.70,.235]} scale={[p.chestW*.72,.17,.08]} color={p.shell} geometry="box"/>
  <Plate position={[0,.14,.19]} scale={[p.chestW*.63,.18,.08]} color={p.joint} geometry="box"/>
  <Plate position={[0,.46,.285]} scale={[.12,.12,.035]} color={p.accent} geometry="cylinder"/>
  <Plate position={[-p.chestW*.26,.52,.285]} scale={[.045,.22,.022]} color={p.joint} geometry="box"/>
  <Plate position={[p.chestW*.26,.52,.285]} scale={[.045,.22,.022]} color={p.joint} geometry="box"/>
  {p.detail==='medical'&&<><Plate position={[0,.49,.33]} scale={[.055,.22,.025]} color={p.accent}/><Plate position={[0,.49,.33]} scale={[.22,.055,.025]} color={p.accent}/></>}
  {p.detail==='toolpack'&&<><Plate position={[0,.24,-.30]} scale={[.48,.48,.22]} color={p.joint} geometry="box"/><Plate position={[-.30,.58,-.13]} scale={[.12,.32,.12]} color={p.accent}/></>}
  {p.detail==='bolts'&&[-1,1].map(s=><Joint key={s} position={[s*p.chestW*.40,.62,.285]} size={.035} color={p.accent}/>)}
  {p.detail==='gold'&&<Plate position={[0,.16,.30]} scale={[.34,.04,.025]} color={p.accent}/>}
  {p.detail==='racing'&&<><Plate position={[0,.78,.12]} scale={[.08,.12,.08]} color={p.accent}/><Plate position={[0,.20,.25]} scale={[.34,.035,.025]} color={p.accent}/></>}
  {p.detail==='halo'&&<Plate position={[0,.03,-.18]} scale={[.26,.025,.04]} color={p.accent} geometry="cylinder"/>}
  {[-1,1].map(s=><group key={s}>
   <Joint position={[s*p.shoulder,.76,0]} size={.15} color={p.joint}/>
   <Plate position={[s*p.shoulder,.76,.02]} scale={[.25,.27,.29]} color={p.shell} geometry={p.armor==='angular'?'box':'sphere'}/>
  </group>)}
  <AndroidArm side={-1} design={p} armRef={armL}/><AndroidArm side={1} design={p} armRef={armR}/>
  <Plate position={[0,-.10,0]} scale={[.38,.22,.27]} color={p.joint} geometry="box"/>
  <Plate position={[0,-.10,.13]} scale={[.40,.20,.15]} color={p.shell} geometry={p.armor==='angular'?'box':'sphere'}/>
  <AndroidLeg side={-1} design={p}/><AndroidLeg side={1} design={p}/>
  <Head design={p} headRef={head} visorRef={visor} sensorRef={sensor}/>
  {p.detail==='antenna'&&<Plate position={[0,1.82,-.02]} scale={[.035,.20,.035]} color={p.accent} geometry="cylinder"/>}
  {p.detail==='shoulder'&&[-1,1].map(s=><Plate key={s} position={[s*.70,.93,-.02]} scale={[.12,.35,.13]} color={p.accent} geometry="box"/> )}
 </group>;
}
export default function Robot3D({skin=0,variant=skin,speaking=false,listening=false,action='idle',onGesture,lowData=false,motionEnabled=true}){
 const safeVariant=Math.max(0,Math.min(designs.length-1,Number(variant)||0));
 return <div className="robot3d-shell"><Canvas shadows={!lowData} dpr={lowData?[1,1]:[1,1.5]} camera={{position:[0,.22,6.2],fov:36}} gl={{alpha:true,antialias:true}}>
  <ambientLight intensity={1.1}/><directionalLight position={[3,5,4]} intensity={2.6} castShadow shadow-mapSize={[1024,1024]}/><pointLight position={[-3,1,2]} color="#9bbbd0" intensity={1.1}/><Environment preset="city"/>
  <PresentationControls global={false} cursor={false} snap={false} speed={1.1} zoom={1} polar={[-.10,.10]} azimuth={[-.32,.32]}><CharacterBody variant={safeVariant} speaking={speaking} listening={listening} action={action} motionEnabled={motionEnabled} onGesture={()=>onGesture?.()}/></PresentationControls>
  <ContactShadows position={[0,-1.38,0]} opacity={.32} scale={3.4} blur={2.5} far={2.5}/>
 </Canvas></div>;
}
