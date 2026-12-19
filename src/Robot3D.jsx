import React,{useRef,useState} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {ContactShadows,Environment,Float,PresentationControls} from '@react-three/drei';
import * as THREE from 'three';

function TeacherModel({speaking,listening,action,skin,onGesture}){
 const root=useRef(),head=useRef(),jaw=useRef(),leftArm=useRef(),rightArm=useRef(),leftLeg=useRef(),rightLeg=useRef(),eyeL=useRef(),eyeR=useRef(),chestLight=useRef();
 const gesture=useRef(0),blink=useRef(0),blinkTimer=useRef(2);
 const palette=[
  {accent:'#55d9f4',shell:'#dce8f2',secondary:'#c5d5e2',joint:'#91a8ba',face:'#07111e',eye:'#8ef1ff'},
  {accent:'#3c9bff',shell:'#b8d8f4',secondary:'#91bce4',joint:'#5c8cb8',face:'#081a31',eye:'#a2dcff'},
  {accent:'#54ddb0',shell:'#c5eddf',secondary:'#96d5be',joint:'#65aa91',face:'#09291f',eye:'#a5ffe2'},
  {accent:'#b99aff',shell:'#d8c8f6',secondary:'#b6a0e5',joint:'#8670b6',face:'#211632',eye:'#e0cfff'},
  {accent:'#ff718b',shell:'#f3c5cd',secondary:'#e4a4b1',joint:'#b56c7b',face:'#35121d',eye:'#ffd0d9'},
  {accent:'#ffc65a',shell:'#f5e3b7',secondary:'#e4c98e',joint:'#b89b5b',face:'#332711',eye:'#ffe8a5'},
  {accent:'#ff9fc9',shell:'#f3d1e4',secondary:'#e7adc9',joint:'#b57999',face:'#34182a',eye:'#ffd9ec'},
  {accent:'#aab8c8',shell:'#aab4c0',secondary:'#7f8b9a',joint:'#5d6876',face:'#111820',eye:'#d8e7f5'}
 ][skin%8];
 const accent=palette.accent,shell=palette.shell,dark=palette.face;
 useFrame((state,dt)=>{
  const t=state.clock.elapsedTime;
  if(root.current){root.current.position.y=.04+Math.sin(t*1.15)*.045;root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,listening?-.18:Math.sin(t*.45)*.08,3,dt)}
  if(head.current){head.current.rotation.y=THREE.MathUtils.damp(head.current.rotation.y,listening?.22:Math.sin(t*.7)*.07,3,dt);head.current.rotation.x=THREE.MathUtils.damp(head.current.rotation.x,speaking?-.035:0,3,dt)}
  blinkTimer.current-=dt;if(blinkTimer.current<=0){blink.current=.16;blinkTimer.current=2.2+Math.random()*3.2}blink.current=Math.max(0,blink.current-dt);
  const eyeScale=blink.current>0?.12:1;if(eyeL.current)eyeL.current.scale.y=THREE.MathUtils.damp(eyeL.current.scale.y,eyeScale,30,dt);if(eyeR.current)eyeR.current.scale.y=THREE.MathUtils.damp(eyeR.current.scale.y,eyeScale,30,dt);
  if(jaw.current)jaw.current.scale.y=THREE.MathUtils.damp(jaw.current.scale.y,speaking?.65+.55*(.5+.5*Math.sin(t*13)):1,18,dt);
  const demo=action==='demo'||gesture.current>0;gesture.current=Math.max(0,gesture.current-dt);
  if(leftArm.current){leftArm.current.rotation.z=THREE.MathUtils.damp(leftArm.current.rotation.z,demo?-.95:Math.sin(t*.8)*.035,5,dt);leftArm.current.rotation.x=THREE.MathUtils.damp(leftArm.current.rotation.x,demo?-.25:0,5,dt)}
  if(rightArm.current){rightArm.current.rotation.z=THREE.MathUtils.damp(rightArm.current.rotation.z,demo?-.2:Math.sin(t*.8+.7)*.035,5,dt);rightArm.current.rotation.x=THREE.MathUtils.damp(rightArm.current.rotation.x,demo?-.6:0,5,dt)}
  if(leftLeg.current)leftLeg.current.rotation.x=THREE.MathUtils.damp(leftLeg.current.rotation.x,Math.sin(t*.9)*.025,4,dt);if(rightLeg.current)rightLeg.current.rotation.x=THREE.MathUtils.damp(rightLeg.current.rotation.x,Math.sin(t*.9+1)*.025,4,dt);
  if(chestLight.current)chestLight.current.material.emissiveIntensity=1.2+Math.sin(t*3)*.45;
 });
 return <group ref={root} position={[0,-.65,0]} onClick={()=>{gesture.current=2.8;onGesture?.()}} onPointerOver={()=>{document.body.style.cursor='pointer'}} onPointerOut={()=>{document.body.style.cursor='default'}}>
  <mesh position={[0,.18,0]} castShadow><capsuleGeometry args={[.43,.82,10,28]}/><meshPhysicalMaterial color={shell} metalness={.42} roughness={.2} clearcoat={1}/></mesh>\n  <mesh position={[0,-.34,.39]}><boxGeometry args={[.52,.38,.12]}/><meshPhysicalMaterial color={palette.secondary} metalness={.35} roughness={.25}/></mesh>\n  <mesh position={[0,-.38,.47]}><torusGeometry args={[.13,.018,12,40]}/><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={.7}/></mesh>
  <mesh position={[0,.05,.425]}><boxGeometry args={[.42,.42,.035]}/><meshPhysicalMaterial color={palette.joint} metalness={.65} roughness={.28}/></mesh>
  <mesh position={[0,.05,.45]}><boxGeometry args={[.34,.34,.025]}/><meshStandardMaterial color="#182d40" metalness={.5} roughness={.3}/></mesh>
  <mesh ref={chestLight} position={[0,-.29,.47]}><capsuleGeometry args={[.035,.18,5,10]}/><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.5}/></mesh>
  <mesh position={[0,.32,.48]}><torusGeometry args={[.11,.018,10,36]}/><meshStandardMaterial color={accent} metalness={.5} emissive={accent} emissiveIntensity={.25}/></mesh>
  <group position={[0,.64,0]}><mesh><cylinderGeometry args={[.12,.15,.28,24]}/><meshPhysicalMaterial color={palette.secondary} metalness={.8} roughness={.22}/></mesh></group>
  <group ref={head} position={[0,1.12,.02]}>
   <mesh castShadow><sphereGeometry args={[.53,48,32]}/><meshPhysicalMaterial color={shell} metalness={.72} roughness={.2} clearcoat={1}/></mesh>
   <mesh position={[0,-.015,.42]}><sphereGeometry args={[.405,48,32]}/><meshStandardMaterial color={dark} metalness={.35} roughness={.22}/></mesh>
   <mesh position={[0,-.015,.445]}><sphereGeometry args={[.365,48,32]}/><meshPhysicalMaterial color={dark} roughness={.14} clearcoat={1}/></mesh>
   <mesh position={[-.145,.19,.748]} rotation={[0,0,.12]}><capsuleGeometry args={[.018,.09,5,10]}/><meshStandardMaterial color="#9cc5dc" metalness={.2}/></mesh><mesh position={[.145,.19,.748]} rotation={[0,0,-.12]}><capsuleGeometry args={[.018,.09,5,10]}/><meshStandardMaterial color="#9cc5dc" metalness={.2}/></mesh>\n   <mesh ref={eyeL} position={[-.145,.075,.76]}><sphereGeometry args={[.075,24,20]}/><meshStandardMaterial color={palette.eye} emissive="#35d9ff" emissiveIntensity={3.4}/></mesh>
   <mesh ref={eyeR} position={[.145,.075,.76]}><sphereGeometry args={[.075,24,20]}/><meshStandardMaterial color={palette.eye} emissive={accent} emissiveIntensity={3.4}/></mesh>
   <group ref={jaw} position={[0,-.17,.755]}><mesh><capsuleGeometry args={[.035,.055,5,12]}/><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.8}/></mesh></group>
   <mesh position={[-.53,-.02,0]}><capsuleGeometry args={[.09,.19,6,12]}/><meshPhysicalMaterial color={palette.secondary} metalness={.8} roughness={.22}/></mesh>
   <mesh position={[.53,-.02,0]}><capsuleGeometry args={[.09,.19,6,12]}/><meshPhysicalMaterial color={palette.secondary} metalness={.8} roughness={.22}/></mesh>
   <mesh position={[0,.52,0]}><sphereGeometry args={[.13,24,16]}/><meshPhysicalMaterial color={palette.secondary} metalness={.8} roughness={.2}/></mesh>
   <mesh position={[-.18,.34,.38]} rotation={[0,0,-.35]}><capsuleGeometry args={[.025,.19,5,8]}/><meshStandardMaterial color="#fff" transparent opacity={.55}/></mesh>
  </group>
  <group position={[-.47,.38,0]}><mesh><sphereGeometry args={[.19,24,20]}/><meshPhysicalMaterial color={shell} metalness={.5} roughness={.22}/></mesh></group>\n  <group position={[.47,.38,0]}><mesh><sphereGeometry args={[.19,24,20]}/><meshPhysicalMaterial color={shell} metalness={.5} roughness={.22}/></mesh></group>\n  <group ref={leftArm} position={[-.52,.35,0]}><mesh position={[-.12,-.22,0]} rotation={[0,0,.25]} castShadow><capsuleGeometry args={[.115,.48,8,20]}/><meshPhysicalMaterial color={palette.secondary} metalness={.75} roughness={.24}/></mesh><mesh position={[-.2,-.48,.02]}><sphereGeometry args={[.12,20,16]}/><meshPhysicalMaterial color={palette.joint} metalness={.8}/></mesh><mesh position={[-.21,-.59,.05]}><capsuleGeometry args={[.09,.15,5,12]}/><meshPhysicalMaterial color={shell} metalness={.65}/></mesh></group>
  <group ref={rightArm} position={[.52,.35,0]}><mesh position={[.12,-.22,0]} rotation={[0,0,-.25]} castShadow><capsuleGeometry args={[.115,.48,8,20]}/><meshPhysicalMaterial color={palette.secondary} metalness={.75} roughness={.24}/></mesh><mesh position={[.2,-.48,.02]}><sphereGeometry args={[.12,20,16]}/><meshPhysicalMaterial color={palette.joint} metalness={.8}/></mesh><mesh position={[.21,-.59,.05]}><capsuleGeometry args={[.09,.15,5,12]}/><meshPhysicalMaterial color={shell} metalness={.65}/></mesh></group>
  <group ref={leftLeg} position={[-.22,-.42,0]}><mesh position={[0,-.28,0]} castShadow><capsuleGeometry args={[.105,.42,8,18]}/><meshPhysicalMaterial color={palette.secondary} metalness={.5} roughness={.25}/></mesh><mesh position={[0,-.53,.12]}><capsuleGeometry args={[.12,.2,6,16]}/><meshPhysicalMaterial color="#dce8f2" metalness={.4} roughness={.22}/></mesh></group>\n  <group ref={rightLeg} position={[.22,-.42,0]}><mesh position={[0,-.28,0]} castShadow><capsuleGeometry args={[.105,.42,8,18]}/><meshPhysicalMaterial color="#b9cad8" metalness={.5} roughness={.25}/></mesh><mesh position={[0,-.53,.12]}><capsuleGeometry args={[.12,.2,6,16]}/><meshPhysicalMaterial color="#dce8f2" metalness={.4} roughness={.22}/></mesh></group>\n  <mesh position={[0,-.34,0]}><cylinderGeometry args={[.34,.4,.16,32]}/><meshPhysicalMaterial color="#8298aa" metalness={.8} roughness={.25}/></mesh>
 </group>
}
export default function Robot3D({skin=0,speaking=false,listening=false,action='idle',onGesture}){
 return <div className="robot3d-shell"><Canvas shadows dpr={[1,1.8]} camera={{position:[0,.35,7],fov:34}} gl={{alpha:true,antialias:true}}><ambientLight intensity={1.1}/><directionalLight position={[3,5,4]} intensity={3.2} castShadow shadow-mapSize={[1024,1024]}/><pointLight position={[-3,1,2]} color="#6ccfff" intensity={2.2}/><pointLight position={[2,2,-2]} color="#b5a8ff" intensity={1.5}/><Environment preset="city"/><PresentationControls global={false} cursor={false} snap={false} speed={1.3} zoom={1} polar={[-.12,.15]} azimuth={[-.45,.45]}><TeacherModel skin={skin} speaking={speaking} listening={listening} action={action} onGesture={onGesture}/></PresentationControls><ContactShadows position={[0,-1.35,0]} opacity={.35} scale={3.2} blur={2.5} far={2.5}/></Canvas></div>
}