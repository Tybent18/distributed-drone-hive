import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { BeeDrone, roles, type BeeKind } from './BeeDrone';
import './fleet.css';

export function Fleet(){
  const dialog=useRef<HTMLDialogElement>(null);
  const [open,setOpen]=useState(false);
  const [kind,select]=useState<BeeKind>('queen');
  const [name,color,feature,description]=roles[kind];
  return <>
    <button className="inspect-fleet" onClick={()=>{dialog.current?.showModal();setOpen(true)}}>⬡ Inspect drones</button>
    <dialog className="fleet" ref={dialog} aria-labelledby="fleet-title" onClose={()=>setOpen(false)}>
      <div className="fleet-header">
        <div><small>DRONE HIVE / MODEL VIEWER</small><h2 id="fleet-title">{name}</h2></div>
        <button onClick={()=>dialog.current?.close()}>Close ×</button>
      </div>
      <div className="fleet-options">
        {(Object.keys(roles) as BeeKind[]).map(id=>
          <button key={id} aria-pressed={id===kind} onClick={()=>select(id)}
            style={kind===id?{background:roles[id][1],color:'#071728'}:{}}>{roles[id][0]}</button>)}
      </div>
      <div className="fleet-stage">
        {open&&<Canvas dpr={[1,2]} camera={{position:[3.85,3.45,3.7],fov:window.innerWidth<620?35:28}} gl={{alpha:true,antialias:true}}>
          <hemisphereLight args={['#d2ebff','#b59383',1.65]}/>
          <directionalLight position={[4,7,3]} intensity={2.5}/>
          <directionalLight position={[-4,2,-3]} color="#8bdcff" intensity={3}/>
          <BeeDrone kind={kind} inspect/>
          <OrbitControls enablePan={false} minDistance={2.4} maxDistance={10} enableDamping/>
        </Canvas>}
      </div>
      <div className="fleet-caption" aria-live="polite">
        <strong style={{color}}>{feature}</strong><span>{description}</span>
        <small>Drag to rotate · Pinch or scroll to zoom</small>
      </div>
    </dialog>
  </>;
}
