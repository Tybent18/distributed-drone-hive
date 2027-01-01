import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const roles = {
  queen: ['Queen', '#ffca54', 'Crown array', 'Coordinates a single colony from its N1 hive.'],
  handler: ['Relay Handler', '#be94ff', 'Twin signal loops', 'Maintains communication between forward nests.'],
  retriever: ['Retriever', '#ff8051', 'Folding grippers', 'Carries reserve eggs and assists with assembly and repairs.'],
  worker: ['Worker', '#4ceaff', 'Survey optics', 'Surveys terrain and records mission data.'],
} as const;
export type BeeKind = keyof typeof roles;
type Point = [number,number,number];
const carbon='#162032', steel='#6c899c', ivory='#ecf6ff', gold='#ffb733';
const lamp=new T.MeshBasicMaterial({vertexColors:true});
const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.36});

// Bake the small fittings into shared, vertex-coloured meshes once per airframe.
// One opaque draw and one luminous draw per body, independent of part count.
function assembly(){
  const parts:T.BufferGeometry[]=[];
  function add(g:T.BufferGeometry, p:Point, color:string){
    const geo=g.index?g.toNonIndexed():g;
    geo.deleteAttribute('uv');
    geo.translate(...p);
    const c=new T.Color(color), count=geo.attributes.position.count;
    const colors=new Float32Array(count*3);
    for(let i=0;i<count;i++)c.toArray(colors,i*3);
    geo.setAttribute('color',new T.BufferAttribute(colors,3));
    parts.push(geo);
  }
  function pod(p:Point, size:Point, color:string){
    add(new T.SphereGeometry(1,16,10).scale(...size),p,color);
  }
  function rod(a:Point,b:Point,r:number,color:string,end=r){
    const start=new T.Vector3(...a), delta=new T.Vector3(...b).sub(start);
    const g=new T.CylinderGeometry(end,r,delta.length(),10);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize()));
    add(g,start.addScaledVector(delta,.5).toArray(),color);
  }
  return {add,pod,rod,finish:()=>mergeGeometries(parts)};
}

function airframe(kind:BeeKind){
  const hull=assembly(), light=assembly(), accent=roles[kind][1];
  const trim=kind==='worker'?gold:accent;
  const large=kind==='queen';
  // Tail to nose along +X. Each overlapping ring follows the taper of the abdomen.
  const length=large?1.2:1;
  hull.pod([-.63*length,0,0],[.65*length,.355,.36],carbon);
  for(const [x,a,b,w] of [[-1.25,.064,.235,.17],[-1.01,.29,.36,.18],[-.75,.38,.398,.19],[-.47,.37,.275,.19]]){
    hull.rod([x*length,0,0],[(x+w)*length,0,0],a,trim,b);
    hull.rod([x*length,0,0],[(x+.026)*length,0,0],a+.006,ivory,a+.02);
  }
  light.rod([-1.31*length,0,0],[-1.23*length,0,0],.025,accent,.084);
  hull.pod([.02,0,0],[.49,.408,.448],carbon);
  hull.pod([0,.17,0],[.435,.305,.415],trim);
  hull.pod([.59,.035,0],[.41,.383,.424],carbon);
  hull.pod([.565,.21,0],[.365,.245,.395],ivory);
  hull.pod([.664,.22,0],[.32,.253,.215],trim);
  for(const s of [-1,1]){
    // Recessed optical pods and a reflective catchlight on each lens.
    const eye:Point=[.84,.062,.273*s];
    hull.pod(eye,[.182,.231,.166],steel);
    hull.pod([.853,.064,.282*s],[.184,.217,.164],carbon);
    light.pod([.882,.065,.298*s],[.174,.179,.142],accent);
    light.pod([.98,.165,.378*s],[.038,.04,.032],'#ffffff');
    hull.rod([.67,.35,.16*s],[.81,.62,.29*s],.032,carbon,.022);
    hull.rod([.81,.62,.29*s],[1.02,.69,.365*s],.025,steel);
    light.pod([1.02,.69,.365*s],[.061,.045,.045],accent);
    // Concentric shoulder bearings, six articulated legs and rubber feet.
    const axle=(z:number):Point=>[.035,.072,z*s];
    hull.rod(axle(.34),axle(.475),.211,steel);
    hull.rod(axle(.475),axle(.495),.166,carbon);
    light.rod(axle(.495),axle(.504),.117,accent);
    hull.rod(axle(.505),axle(.515),.076,carbon);
    for(const i of [-1,0,1]){
      const knee:Point=[i*.54,-.36,.54*s], foot:Point=[i*.64-.09,-.736,.45*s];
      hull.rod([i*.32,-.17,.234*s],knee,.065,steel,.043);
      hull.pod(knee,[.079,.079,.079],trim);
      hull.rod(knee,foot,.054,carbon,.029);
      hull.pod(foot,[.113,.035,.059],steel);
    }
    if(kind==='handler'){
      const pos:Point=[-.25,.56,s*.224];
      hull.rod([-.14,.28,s*.192],pos,.052,steel);
      hull.add(new T.TorusGeometry(.268,.05,8,24),pos,carbon);
      light.add(new T.TorusGeometry(.264,.025,6,24),[-.25,.56,s*.27],accent);
      light.pod(pos,[.068,.068,.068],accent);
    }
    if(kind==='retriever'){
      const elbow:Point=[1.26,-.34,s*.445], wrist:Point=[1.45,-.58,s*.31];
      hull.rod([.42,-.195,s*.278],elbow,.104,trim,.076);
      hull.pod(elbow,[.115,.115,.115],carbon);
      hull.rod(elbow,wrist,.085,steel,.07);
      hull.rod(wrist,[1.41,-.614,s*.144],.075,trim,.049);
      light.pod([1.26,-.34,s*.548],[.058,.058,.024],accent);
    }
  }
  if(large){
    hull.rod([.295,.37,0],[.295,.521,0],.235,gold,.298);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3, p:Point=[.295+.285*Math.cos(a),.75+.13*(i%2),.285*Math.sin(a)];
      hull.rod([.295+.216*Math.cos(a),.486,.216*Math.sin(a)],p,.123,gold,.018);
      light.pod(p,[.048,.048,.048],ivory);
    }
  }
  if(kind==='worker'){
    hull.pod([.884,-.231,0],[.215,.209,.22],steel);
    hull.rod([.94,-.231,0],[1.136,-.231,0],.163,carbon);
    light.rod([1.136,-.231,0],[1.15,-.231,0],.121,accent);
    hull.pod([1.151,-.231,0],[.043,.084,.084],'#135471');
  }
  return {shell:hull.finish(),lights:light.finish()};
}

// Two swept wings on each shoulder with a structural spar and fine cells.
function wing(){
  const frame=assembly(), skins:T.BufferGeometry[]=[];
  for(const [sweep,span,chord] of [[-.38,1.35,.83],[-.96,.81,.55]]){
    const point=(u:number,v:number):Point=>[sweep*u+v*chord,.065*Math.sin(u*Math.PI),span*u];
    const outline=[[0,0],[.34,.35],[.77,.44],[.96,.29],[1,.04],[.91,-.25],[.55,-.41],[.17,-.29]];
    const vertices:number[]=[];
    const center=point(.51,0);
    outline.forEach(([u,v],i)=>{
      const [x,y]=outline[(i+1)%outline.length];
      const a=point(u,v),b=point(x,y);
      vertices.push(...center,...a,...b);
      frame.rod(a,b,i<3?.021:.012,i<3?steel:ivory);
      if([1,2,4,6,7].includes(i))frame.rod(center,a,.008,'#9ce4fd');
    });
    frame.rod(point(0,0),center,.016,ivory);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    skins.push(g);
  }
  return {ribs:frame.finish(),film:mergeGeometries(skins)};
}
const foil=wing();
const membrane=new T.MeshBasicMaterial({color:'#96e2ff',transparent:true,opacity:.46,
  side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
const fleet={queen:airframe('queen'),handler:airframe('handler'),worker:airframe('worker'),retriever:airframe('retriever')};

export function BeeDrone({x=0,z=0,index=0,kind,scale=1,inspect=false}:{
  x?:number;z?:number;index?:number;kind:BeeKind;scale?:number;inspect?:boolean;
}){
  const body=useRef<T.Group>(null),left=useRef<T.Group>(null),right=useRef<T.Group>(null);
  const model=fleet[kind];
  useFrame(({clock})=>{
    if(!body.current || !left.current || !right.current)return;
    const t=clock.elapsedTime, phase=t+index*1.73;
    if(!inspect){
      body.current.position.set(x+.34*Math.sin(t*.39+index*1.8),1.25+.14*Math.sin(t*2.5+index*1.3),z+.32*Math.cos(t*.43+index));
      body.current.rotation.set(.085*Math.cos(phase),.47*Math.sin(t*.44+index),.048*Math.sin(phase*2));
    }
    const stroke=inspect ? .12 : .23+.31*Math.sin(t*23+index);
    left.current.rotation.x=stroke;
    right.current.rotation.x=-stroke;
  });
  return <group ref={body} scale={scale} dispose={null}>
    <mesh geometry={model.shell} material={metal} castShadow/>
    <mesh geometry={model.lights} material={lamp}/>
    {[-1,1].map(s=><group key={s} ref={s<0?left:right} position={[-.058,.285,s*.29]}
      scale={[1,1,s*(kind==='queen'?1.12:1)]}>
      <mesh geometry={foil.ribs} material={metal}/>
      <mesh geometry={foil.film} material={membrane}/>
    </group>)}
  </group>;
}
