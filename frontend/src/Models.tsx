/** Procedural, modular beehive nests, and egg-shaped reserve micro-nests.
 * These are 3-D art assets for the scripted research visualization, not physical design drawings.
 */
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';

function HexCell({ x, y, z, lit }: { x: number; y: number; z: number; lit: boolean }) {
  return <group position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh><cylinderGeometry args={[.18,.18,.055,6]}/>
      <meshStandardMaterial color="#5d4529" metalness={.37} roughness={.42}/></mesh>
    <mesh position={[0,.045,0]}>
      <cylinderGeometry args={[.135,.135,.035,6]}/>
      <meshStandardMaterial color={lit?'#fed973':'#d49d48'}
        emissive={lit?'#dca73d':'#3a2614'} emissiveIntensity={lit?.8:.15}/></mesh>
  </group>;
}

export function HiveStructure({ level, tint, failed }: {
  level: number; tint: string; failed: boolean;
}) {
  const root = level === 0;
  const radius = root ? .94 : level === 1 ? 1.04 : .79;
  return <group>
    {/* Hexagonal physical platform and recognizable layered beehive body */}
    <mesh position={[0,.16,0]} receiveShadow castShadow>
      <cylinderGeometry args={[radius+.27,radius+.34,.31,6]}/>
      <meshStandardMaterial color="#3b4750" metalness={.65} roughness={.35}/>
    </mesh>
    {root ? <group>
      <mesh position={[0,.87,0]} castShadow>
        <cylinderGeometry args={[.68,.84,1.2,6]}/>
        <meshStandardMaterial color="#263b43" metalness={.61}/>
      </mesh>
      <mesh position={[0,1.5,0]} rotation={[.32,0,.1]}>
        <boxGeometry args={[2.3,.075,1.0]}/>
        <meshStandardMaterial color="#2d5f7d" emissive="#16446d" emissiveIntensity={.4}/>
      </mesh>
      {[-.8,-.26,.26,.8].map(z=><Line key={z} points={[[-1.05,1.56,z],[1.05,1.56,z]]} color="#78cad8" lineWidth={1}/>)}
      <mesh position={[0,1.89,0]}>
        <sphereGeometry args={[.16,12,10]}/>
        <meshStandardMaterial color="#92f9e1" emissive="#64e6c0" emissiveIntensity={1}/>
      </mesh>
    </group> : <group>
      <mesh position={[0,.64,0]} castShadow>
        <cylinderGeometry args={[radius*.9,radius, .82, 6]}/>
        <meshStandardMaterial color={failed?'#5a3339':'#bb8b42'} metalness={.27} roughness={.64}/>
      </mesh>
      <mesh position={[0,1.08,0]} castShadow>
        <cylinderGeometry args={[radius*.72,radius*.89,.20,6]}/>
        <meshStandardMaterial color="#f1c667" metalness={.34} roughness={.38}/>
      </mesh>
      <mesh position={[0,1.24,0]} castShadow>
        <cylinderGeometry args={[radius*.48,radius*.73,.21,6]}/>
        <meshStandardMaterial color="#ad7a38" metalness={.32}/>
      </mesh>
      <mesh position={[0,1.39,0]} castShadow>
        <cylinderGeometry args={[.13,radius*.47,.25,6]}/>
        <meshStandardMaterial color="#d8ad55" metalness={.4}/>
      </mesh>
      {Array.from({length:6},(_,i)=> <group key={i} rotation={[0,i*Math.PI/3,0]}>
        <mesh position={[0,.65,radius*.89]}>
          <boxGeometry args={[radius*.55,.55,.09]}/>
          <meshStandardMaterial color="#3a3031" metalness={.55}/>
        </mesh>
        <HexCell x={-.22} y={.7} z={radius*.95} lit={!failed} />
        <HexCell x={.22} y={.7} z={radius*.95} lit={!failed} />
      </group>)}
      <mesh position={[0,.53,radius+.04]}>
        <boxGeometry args={[.58,.38,.07]}/>
        <meshStandardMaterial color="#152936" emissive={tint} emissiveIntensity={failed?0:.36}/>
      </mesh>
      <mesh position={[0,1.63,0]}>
        <sphereGeometry args={[.14,14,12]}/>
        <meshStandardMaterial color={failed?'#ff4b69':tint} emissive={failed?'#ff4b69':tint}
          emissiveIntensity={1.5}/>
      </mesh>
      {level === 1 && <mesh position={[0,1.86,0]}>
        <coneGeometry args={[.15,.33,6]}/>
        <meshStandardMaterial color="#ffe38e" emissive="#ffce63" emissiveIntensity={.5}/>
      </mesh>}
    </group>}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.016,0]}>
      <ringGeometry args={[radius+0.38,radius+.46,48]}/>
      <meshBasicMaterial color={failed?'#fa6675':tint} side={THREE.DoubleSide}/>
    </mesh>
    <pointLight position={[0,1,0]} color={failed?'#ff5d77':tint}
      intensity={failed?.4:1.15} distance={4}/>
  </group>;
}

export function EggPod({ active }: { active: boolean }) {
  const pulse = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (pulse.current && active) pulse.current.rotation.y = clock.elapsedTime * .43;
  });
  return <group>
    <mesh position={[0,.1,0]}>
      <cylinderGeometry args={[.38,.43,.18,6]}/>
      <meshStandardMaterial color="#53515c" metalness={.6}/>
    </mesh>
    {/* True egg silhouette: broad base tapering toward a smaller top */}
    <mesh position={[0,.52,0]} scale={[.48,.78,.48]} castShadow>
      <sphereGeometry args={[.74,24,20]}/>
      <meshStandardMaterial color={active?'#f9d4a6':'#f1cd87'}
        metalness={.5} roughness={.28} emissive={active?'#8f49ba':'#4d3718'}
        emissiveIntensity={active?.45:.11}/>
    </mesh>
    <mesh position={[0,.28,0]} rotation={[Math.PI/2,0,0]}>
      <torusGeometry args={[.36,.045,9,36]}/>
      <meshStandardMaterial color="#60577a" metalness={.71}/>
    </mesh>
    <group ref={pulse}>
      {[0,Math.PI*2/3,Math.PI*4/3].map((angle,i)=><group key={i}
        rotation={[0,angle,0]}>
        <mesh position={[0,.56,.365]} rotation={[-.12,0,0]}>
          <boxGeometry args={[.055,.65,.068]}/>
          <meshStandardMaterial color={active?'#b98afd':'#c78e41'}
            emissive={active?'#9f64e8':'#4f3517'} emissiveIntensity={.55}/>
        </mesh>
        {active&&<mesh position={[0,1.12,.28]}>
          <sphereGeometry args={[.065,9,9]}/>
          <meshStandardMaterial color="#e5bcff" emissive="#ba89ff" emissiveIntensity={1.3}/>
        </mesh>}
      </group>)}
    </group>
    {active&&<>
      <mesh position={[0,1.25,0]}>
        <cylinderGeometry args={[.035,.035,.55,7]}/>
        <meshStandardMaterial color="#a892b8" metalness={.6}/>
      </mesh>
      <mesh position={[0,1.56,0]}>
        <icosahedronGeometry args={[.12,1]}/>
        <meshStandardMaterial color="#ecceff" emissive="#b785fe" emissiveIntensity={1.7}/>
      </mesh>
      <pointLight position={[0,.9,0]} color="#b77bfa" intensity={2.6} distance={3.6}/>
    </>}
  </group>;
}
