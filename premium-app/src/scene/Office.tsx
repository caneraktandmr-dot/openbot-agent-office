import { Suspense, useMemo } from 'react';
import * as THREE from 'three';
import { Extra, Prop } from './assets';

const H = Math.PI / 2;

function Floor() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 18]} />
        <meshStandardMaterial color="#bfc2c4" roughness={0.22} metalness={0.12} envMapIntensity={0.8} />
      </mesh>
      {[-8,-4,0,4,8].map((x) => [-4,0,4].map((z) => (
        <mesh key={`s${x}${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.002, z]} receiveShadow>
          <planeGeometry args={[3.96, 3.96]} />
          <meshStandardMaterial color={((x+z)%8===0)?'#cfd2d3':'#b8bbbd'} roughness={0.18} metalness={0.14} envMapIntensity={0.9} />
        </mesh>
      )))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[120, 90]} />
        <meshStandardMaterial color="#8f9a8d" roughness={1} />
      </mesh>
    </group>
  );
}

function Walls() {
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8f9397', roughness: 0.92, metalness: 0.03, envMapIntensity: 0.2 }), []);
  const trimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2b2d', roughness: 0.55, metalness: 0.2, envMapIntensity: 0.4 }), []);
  const ceilMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a3d41', roughness: 0.95, metalness: 0.1 }), []);
  const woodMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9a7352', roughness: 0.58, metalness: 0.04, envMapIntensity: 0.35 }), []);
  const W = 24, D = 18, Hh = 3.4;
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, Hh, 0]}><planeGeometry args={[W, D]} /><primitive object={ceilMat} attach="material" /></mesh>
      {[-9,-4.5,0,4.5,9].map((x) => [-4.5,0,4.5].map((z) => (
        <group key={`c${x}${z}`}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[x, Hh - 0.08, z]}><planeGeometry args={[3.2, 3.2]} /><meshStandardMaterial color="#2f3337" roughness={0.8} metalness={0.2} /></mesh>
          <mesh rotation={[Math.PI/2,0,0]} position={[x, Hh-0.081, z]}><planeGeometry args={[3.0,3.0]} /><meshStandardMaterial color="#34383c" roughness={0.9} metalness={0.12} /></mesh>
        </group>
      )))}

      <mesh position={[0, Hh/2, -D/2]} receiveShadow castShadow><boxGeometry args={[W, Hh, 0.22]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[0, Hh/2, D/2]} receiveShadow castShadow><boxGeometry args={[W, Hh, 0.22]} /><primitive object={wallMat} attach="material" /></mesh>

      {/* left wall with doorways to kitchen and lonca */}
      <mesh position={[-W/2, Hh/2, -6.5]} receiveShadow castShadow><boxGeometry args={[0.22, Hh, 5]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[-W/2, Hh/2, 1.5]} receiveShadow castShadow><boxGeometry args={[0.22, Hh, 3]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[-W/2, Hh/2, 7.5]} receiveShadow castShadow><boxGeometry args={[0.22, Hh, 3]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[-W/2, 2.9, -2]} receiveShadow castShadow><boxGeometry args={[0.22, 1.0, 4]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[-W/2, 2.9, 4.5]} receiveShadow castShadow><boxGeometry args={[0.22, 1.0, 3]} /><primitive object={wallMat} attach="material" /></mesh>

      {/* right wall with window and doorways to side rooms */}
      <mesh position={[W/2, Hh/2, -7.5]} receiveShadow castShadow><boxGeometry args={[0.22, Hh, 3]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[W/2, Hh/2, -1.5]} receiveShadow castShadow><boxGeometry args={[0.22, Hh, 3]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[W/2, Hh/2, 7.0]} receiveShadow castShadow><boxGeometry args={[0.22, Hh, 4]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[W/2, 2.9, -4.5]} receiveShadow castShadow><boxGeometry args={[0.22, 1.0, 3]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[W/2, 2.9, 2.5]} receiveShadow castShadow><boxGeometry args={[0.22, 1.0, 5]} /><primitive object={wallMat} attach="material" /></mesh>
      {/* window on right wall */}
      <mesh position={[W/2, 1.65, 5.0]}><boxGeometry args={[0.05, 2.3, 2.4]} /><meshPhysicalMaterial color="#cfe6f5" transparent opacity={0.18} roughness={0.04} metalness={0} transmission={0.85} thickness={0.08} ior={1.5} /></mesh>
      {[3.8,5.0,6.2].map((z, i) => (
        <mesh key={`wf${i}`} position={[W/2, 1.65, z]}><boxGeometry args={[0.14, 2.4, 0.1]} /><meshStandardMaterial color="#2a2a2a" roughness={0.28} metalness={0.72} envMapIntensity={1.1} /></mesh>
      ))}

      <mesh position={[0, 1.6, -D/2 + 0.13]} receiveShadow><boxGeometry args={[12, 2.8, 0.08]} /><primitive object={woodMat} attach="material" /></mesh>
      <mesh position={[0, 0.08, -D/2 + 0.13]} receiveShadow><boxGeometry args={[12.2, 0.16, 0.1]} /><meshStandardMaterial color="#6f533a" roughness={0.7} /></mesh>

      {[[-W/2+0.12,0.06,-6.5,0.02,0.12,5],[-W/2+0.12,0.06,1.5,0.02,0.12,3],[-W/2+0.12,0.06,7.5,0.02,0.12,3],[W/2-0.12,0.06,-7.5,0.02,0.12,3],[W/2-0.12,0.06,-1.5,0.02,0.12,3],[W/2-0.12,0.06,7.0,0.02,0.12,4],[0,0.06,-D/2+0.12,W-0.2,0.12,0.02],[0,0.06,D/2-0.12,W-0.2,0.12,0.02]].map((a,i)=>(
        <mesh key={`t${i}`} position={[a[0],a[1],a[2]]}><boxGeometry args={[a[3],a[4],a[5]]}/><primitive object={trimMat} attach="material" /></mesh>
      ))}

      {[-7,-2.5,2.5,7].map((x) => [-2.5,2.5].map((z) => (
        <group key={`pl${x}${z}`} position={[x, Hh, z]}>
          <mesh position={[0, -0.45, 0]}><cylinderGeometry args={[0.012,0.012,0.9,8]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh position={[0, -0.95, 0]} castShadow><cylinderGeometry args={[0.34,0.42,0.2,24]} /><meshStandardMaterial color="#1f1f1f" roughness={0.45} metalness={0.45} /></mesh>
          <mesh position={[0, -1.0, 0]}><cylinderGeometry args={[0.26,0.26,0.04,20]} /><meshStandardMaterial color="#fff6dd" emissive="#fff0cc" emissiveIntensity={0.8} /></mesh>
          <pointLight position={[0,-1.1,0]} intensity={10} distance={8} decay={2} color="#fff2dd" />
        </group>
      )))}
    </group>
  );
}

function RoomShell({ name, x, z, w, d, color, floorColor, doorSide='left' }: { name: string; x:number; z:number; w:number; d:number; color:string; floorColor:string; doorSide?:'left'|'right'|'front'|'back'; label:string }) {
  const h = 3.2;
  return (
    <group name={name}>
      <mesh rotation={[-Math.PI/2,0,0]} position={[x,0.001,z]} receiveShadow><planeGeometry args={[w,d]} /><meshStandardMaterial color={floorColor} roughness={0.35} metalness={0.06} /></mesh>
      <mesh rotation={[Math.PI/2,0,0]} position={[x,h,z]}><planeGeometry args={[w,d]} /><meshStandardMaterial color="#3f4347" roughness={0.95} /></mesh>
      {/* walls */}
      {doorSide!=='back' && <mesh position={[x,h/2,z-d/2]} castShadow receiveShadow><boxGeometry args={[w,h,0.18]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>}
      {doorSide==='back' && <>
        <mesh position={[x-w/4,h/2,z-d/2]} castShadow receiveShadow><boxGeometry args={[w/2,h,0.18]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
        <mesh position={[x+w/2-0.6,h/2,z-d/2]} castShadow receiveShadow><boxGeometry args={[1.2,h,0.18]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
        <mesh position={[x+w/4-0.3,2.8,z-d/2]} castShadow receiveShadow><boxGeometry args={[1.6,0.8,0.18]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
      </>}
      {doorSide!=='front' && <mesh position={[x,h/2,z+d/2]} castShadow receiveShadow><boxGeometry args={[w,h,0.18]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>}
      {doorSide==='front' && <>
        <mesh position={[x-w/4,h/2,z+d/2]} castShadow receiveShadow><boxGeometry args={[w/2,h,0.18]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
        <mesh position={[x+w/2-0.6,h/2,z+d/2]} castShadow receiveShadow><boxGeometry args={[1.2,h,0.18]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
        <mesh position={[x+w/4-0.3,2.8,z+d/2]} castShadow receiveShadow><boxGeometry args={[1.6,0.8,0.18]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
      </>}
      {doorSide!=='left' && <mesh position={[x-w/2,h/2,z]} castShadow receiveShadow><boxGeometry args={[0.18,h,d]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>}
      {doorSide==='left' && <>
        <mesh position={[x-w/2,h/2,z-d/4-0.8]} castShadow receiveShadow><boxGeometry args={[0.18,h,d/2-1.6]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
        <mesh position={[x-w/2,h/2,z+d/2-0.8]} castShadow receiveShadow><boxGeometry args={[0.18,h,1.6]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
        <mesh position={[x-w/2,2.8,z-d/4+1.0]} castShadow receiveShadow><boxGeometry args={[0.18,0.8,2.0]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
      </>}
      {doorSide!=='right' && <mesh position={[x+w/2,h/2,z]} castShadow receiveShadow><boxGeometry args={[0.18,h,d]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>}
      {doorSide==='right' && <>
        <mesh position={[x+w/2,h/2,z-d/4-0.8]} castShadow receiveShadow><boxGeometry args={[0.18,h,d/2-1.6]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
        <mesh position={[x+w/2,h/2,z+d/2-0.8]} castShadow receiveShadow><boxGeometry args={[0.18,h,1.6]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
        <mesh position={[x+w/2,2.8,z-d/4+1.0]} castShadow receiveShadow><boxGeometry args={[0.18,0.8,2.0]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
      </>}
      <pointLight position={[x,2.8,z]} intensity={10} distance={9} decay={2} color="#fff2dd" />
      {/* label marker on floor */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[x,0.02,z+d/2-0.35]}><planeGeometry args={[Math.min(w-0.6,3),0.22]} /><meshStandardMaterial color="#5a5e62" roughness={0.8} /></mesh>
    </group>
  );
}

function Workstation({ x, z, rot = 0 }: { x: number; z: number; rot?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow><boxGeometry args={[1.9, 0.06, 0.95]} /><meshStandardMaterial color="#d6bc8e" roughness={0.48} metalness={0.05} envMapIntensity={0.4} /></mesh>
      {[[-0.9,0.38,-0.42],[0.9,0.38,-0.42],[-0.9,0.38,0.42],[0.9,0.38,0.42]].map((p,i)=>(
        <mesh key={i} position={p as any} castShadow><boxGeometry args={[0.06,0.76,0.06]} /><meshStandardMaterial color="#2a2a2a" roughness={0.28} metalness={0.72} envMapIntensity={1.1} /></mesh>
      ))}
      {[[-0.9,0.72,0],[0.9,0.72,0]].map((p,i)=>(
        <mesh key={`b${i}`} position={p as any} castShadow><boxGeometry args={[0.05,0.05,0.84]} /><meshStandardMaterial color="#2a2a2a" roughness={0.28} metalness={0.72} envMapIntensity={1.1} /></mesh>
      ))}
      <mesh position={[0, 0.72, -0.42]} castShadow><boxGeometry args={[1.8,0.05,0.05]} /><meshStandardMaterial color="#2a2a2a" roughness={0.28} metalness={0.72} envMapIntensity={1.1} /></mesh>
      <mesh position={[0, 0.36, -0.4]} castShadow><boxGeometry args={[1.7,0.56,0.03]} /><meshStandardMaterial color="#3a3d40" roughness={0.42} metalness={0.45} envMapIntensity={0.6} /></mesh>
      <mesh position={[0.62, 0.34, 0]} castShadow receiveShadow><boxGeometry args={[0.45,0.62,0.75]} /><meshStandardMaterial color="#e1e1de" roughness={0.35} metalness={0.1} envMapIntensity={0.5} /></mesh>
      {[0.52,0.34,0.16].map((y,i)=>(
        <group key={i}>
          <mesh position={[0.62, y, 0.38]} castShadow><boxGeometry args={[0.38,0.14,0.02]} /><meshStandardMaterial color="#cfcfcc" roughness={0.4} /></mesh>
          <mesh position={[0.62, y, 0.4]} castShadow><boxGeometry args={[0.12,0.015,0.02]} /><meshStandardMaterial color="#888" metalness={0.7} roughness={0.2} /></mesh>
        </group>
      ))}
      <mesh position={[-0.15, 0.795, 0.08]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.9,0.35]} /><meshStandardMaterial color="#2b2b2b" roughness={0.9} /></mesh>
      <mesh position={[-0.15, 1.14, -0.2]} castShadow><boxGeometry args={[0.72,0.42,0.045]} /><meshStandardMaterial color="#141414" roughness={0.25} metalness={0.4} /></mesh>
      <mesh position={[-0.15, 1.14, -0.175]}><planeGeometry args={[0.66,0.36]} /><meshStandardMaterial color="#8bc7ea" emissive="#5aa8d4" emissiveIntensity={0.45} roughness={0.15} /></mesh>
      <mesh position={[-0.15, 0.9, -0.2]} castShadow><boxGeometry args={[0.07,0.22,0.07]} /><meshStandardMaterial color="#2a2a2a" metalness={0.3} roughness={0.4} /></mesh>
      <mesh position={[-0.15, 0.8, -0.16]} castShadow><boxGeometry args={[0.28,0.025,0.16]} /><meshStandardMaterial color="#2a2a2a" metalness={0.3} roughness={0.4} /></mesh>
      {/* second monitor */}
      <mesh position={[0.55, 1.12, -0.22]} rotation={[0,-0.25,0]} castShadow><boxGeometry args={[0.6,0.36,0.04]} /><meshStandardMaterial color="#141414" roughness={0.25} metalness={0.4} /></mesh>
      <mesh position={[0.55, 1.12, -0.198]} rotation={[0,-0.25,0]}><planeGeometry args={[0.54,0.3]} /><meshStandardMaterial color="#9fd0e8" emissive="#6ab0d8" emissiveIntensity={0.35} roughness={0.15} /></mesh>
      <mesh position={[0.55, 0.9, -0.22]} castShadow><boxGeometry args={[0.06,0.2,0.06]} /><meshStandardMaterial color="#2a2a2a" metalness={0.3} roughness={0.4} /></mesh>
      {/* pc tower */}
      <mesh position={[-0.72, 0.28, -0.05]} castShadow receiveShadow><boxGeometry args={[0.22,0.5,0.48]} /><meshStandardMaterial color="#2b2d30" roughness={0.45} metalness={0.35} /></mesh>
      <mesh position={[-0.72, 0.36, 0.195]}><planeGeometry args={[0.12,0.22]} /><meshStandardMaterial color="#1a1a1a" emissive="#4aa3ff" emissiveIntensity={0.15} /></mesh>
      <mesh position={[-0.18, 0.805, 0.1]} castShadow><boxGeometry args={[0.46,0.025,0.15]} /><meshStandardMaterial color="#2d2d2d" roughness={0.75} /></mesh>
      <mesh position={[0.18, 0.805, 0.12]} castShadow><boxGeometry args={[0.065,0.03,0.1]} /><meshStandardMaterial color="#2d2d2d" roughness={0.75} /></mesh>
      <Extra file="coffee_mug" position={[0.35, 0.79, -0.28]} scale={1.1} />
      <Extra file="pen_cup" position={[-0.45, 0.79, -0.28]} scale={1.1} />
      <Extra file="paper_stack" position={[0.72, 0.79, 0.1]} scale={1.0} />
      <group position={[0, 0, 0.95]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0.48, 0]} castShadow><boxGeometry args={[0.52,0.08,0.5]} /><meshStandardMaterial color="#1e1f21" roughness={0.78} metalness={0.06} /></mesh>
        <mesh position={[0, 0.88, -0.22]} castShadow><boxGeometry args={[0.48,0.72,0.08]} /><meshStandardMaterial color="#2f3133" roughness={0.82} metalness={0.08} /></mesh>
        <mesh position={[0, 0.96, -0.18]} castShadow><boxGeometry args={[0.42,0.52,0.04]} /><meshStandardMaterial color="#4a4d50" roughness={0.92} metalness={0.04} /></mesh>
        {[-0.28,0.28].map((sx,i)=>(
          <group key={i}>
            <mesh position={[sx,0.62,-0.02]} castShadow><boxGeometry args={[0.05,0.22,0.05]} /><meshStandardMaterial color="#6f7377" metalness={0.78} roughness={0.24} envMapIntensity={1.0} /></mesh>
            <mesh position={[sx,0.72,0.05]} castShadow><boxGeometry args={[0.07,0.04,0.28]} /><meshStandardMaterial color="#222" roughness={0.8} /></mesh>
          </group>
        ))}
        <mesh position={[0, 0.27, 0]} castShadow><cylinderGeometry args={[0.045,0.05,0.42,12]} /><meshStandardMaterial color="#7a7d80" metalness={0.82} roughness={0.22} envMapIntensity={1.0} /></mesh>
        {[0,72,144,216,288].map((a,i)=>{ const r=a*Math.PI/180; return (
          <group key={i}>
            <mesh position={[Math.cos(r)*0.22,0.06,Math.sin(r)*0.22]} rotation={[0,-r,0]} castShadow><boxGeometry args={[0.06,0.03,0.42]} /><meshStandardMaterial color="#7a7d80" metalness={0.82} roughness={0.22} envMapIntensity={1.0} /></mesh>
            <mesh position={[Math.cos(r)*0.38,0.035,Math.sin(r)*0.38]} castShadow><sphereGeometry args={[0.04,10,10]} /><meshStandardMaterial color="#222" roughness={0.8} /></mesh>
          </group>
        ); })}
      </group>
    </group>
  );
}

function MeetingArea() {
  return (
    <group position={[-6.2, 0, 4.8]}>
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow><boxGeometry args={[3.2, 0.08, 1.4]} /><meshStandardMaterial color="#cda277" roughness={0.46} metalness={0.05} envMapIntensity={0.45} /></mesh>
      {[[-1.4,0.38,-0.58],[1.4,0.38,-0.58],[-1.4,0.38,0.58],[1.4,0.38,0.58]].map((p,i)=>(
        <mesh key={i} position={p as any} castShadow><boxGeometry args={[0.08,0.76,0.08]} /><meshStandardMaterial color="#2a2a2a" roughness={0.28} metalness={0.72} envMapIntensity={1.1} /></mesh>
      ))}
      <mesh position={[0,0.38,0]} castShadow><boxGeometry args={[2.7,0.06,0.08]} /><meshStandardMaterial color="#2a2a2a" roughness={0.28} metalness={0.72} envMapIntensity={1.1} /></mesh>
      {[-1.0,0,1.0].flatMap((x)=>[[-1.05,0],[1.05,Math.PI]].map(([zz,rr],j)=>(
        <group key={`${x}-${j}`} position={[x,0,zz as number]} rotation={[0,rr as number,0]}>
          <mesh position={[0,0.46,0]} castShadow><boxGeometry args={[0.5,0.07,0.48]} /><meshStandardMaterial color="#1e1f21" roughness={0.78} metalness={0.06} /></mesh>
          <mesh position={[0,0.82,-0.2]} castShadow><boxGeometry args={[0.44,0.62,0.07]} /><meshStandardMaterial color="#333" roughness={0.9} /></mesh>
          {[-0.24,0.24].map((sx,k)=>(<mesh key={k} position={[sx,0.64,0.02]} castShadow><boxGeometry args={[0.05,0.04,0.26]} /><meshStandardMaterial color="#222" roughness={0.8} /></mesh>))}
          <mesh position={[0,0.24,0]} castShadow><cylinderGeometry args={[0.04,0.045,0.36,10]} /><meshStandardMaterial color="#7a7d80" metalness={0.82} roughness={0.22} envMapIntensity={1.0} /></mesh>
        </group>
      )))}
      <Extra file="whiteboard" position={[-2.4, 0, -1.8]} rot={0} scale={1.4} />
      <Extra file="office_plant" position={[2.3, 0, 1.0]} scale={1.3} />
    </group>
  );
}

function Workstations() {
  const items: { x: number; z: number; rot: number }[] = [];
  const xs = [-4.5, -1.5, 1.5, 4.5];
  [{ z: -3.8, rot: 0 }, { z: -0.8, rot: Math.PI }].forEach((r) => xs.forEach((x) => items.push({ x, z: r.z, rot: r.rot })));
  return <group>{items.map((it, i) => <Workstation key={i} x={it.x} z={it.z} rot={it.rot} />)}</group>;
}

function KitchenRoom() {
  return (
    <group>
      <RoomShell name="mutfak" x={-16.5} z={-3} w={9} d={10} color="#d7dbde" floorColor="#d8ddda" doorSide="right" label="Mutfak" />
      <mesh position={[-16.5, 0.95, -7.2]} castShadow receiveShadow><boxGeometry args={[6.5, 1.9, 0.75]} /><meshStandardMaterial color="#ededeb" roughness={0.38} metalness={0.06} envMapIntensity={0.4} /></mesh>
      <mesh position={[-16.5, 0.98, -6.75]} castShadow><boxGeometry args={[6.7, 0.07, 1.0]} /><meshStandardMaterial color="#ddddd8" roughness={0.18} metalness={0.08} envMapIntensity={0.7} /></mesh>
      {[-18.8,-17.3,-15.8,-14.3].map((x,i)=>(
        <group key={i}>
          <mesh position={[x,0.45,-6.78]} castShadow><boxGeometry args={[1.2,0.78,0.04]} /><meshStandardMaterial color="#e2e2df" roughness={0.45} /></mesh>
          <mesh position={[x,0.45,-6.74]} castShadow><boxGeometry args={[0.16,0.02,0.02]} /><meshStandardMaterial color="#999" metalness={0.7} roughness={0.2} /></mesh>
        </group>
      ))}
      <mesh position={[-16.5, 2.25, -7.45]} castShadow><boxGeometry args={[5.2,0.95,0.38]} /><meshStandardMaterial color="#efefec" roughness={0.45} /></mesh>
      <Prop name="Fridge_02" position={[-13.1, 0, -6.8]} rot={0} scale={1.1} />
      <Extra file="water_cooler" position={[-19.6, 0, -6.7]} scale={1.1} />
      <Extra file="coffee_mug" position={[-16.8, 1.03, -6.6]} scale={1.5} />
      <Extra file="coffee_mug" position={[-16.2, 1.03, -6.6]} scale={1.5} />
      <Extra file="office_plant" position={[-19.5, 0, -0.2]} scale={1.2} />
      <Extra file="g3d_meeting-table" position={[-16.5, 0, -1.5]} rot={0} scale={0.85} />
      <Extra file="g3d_conference-chair" position={[-17.5, 0, -1.5]} rot={H} scale={1} />
      <Extra file="g3d_conference-chair" position={[-15.5, 0, -1.5]} rot={-H} scale={1} />
    </group>
  );
}

function SecurityRoom() {
  return (
    <group>
      <RoomShell name="guvenlik" x={16.5} z={-5.5} w={9} d={7} color="#d3d8dc" floorColor="#cfd6da" doorSide="left" label="Guvenlik" />
      <Extra file="g3d_school-locker" position={[14.4, 0, -8.0]} rot={0} scale={1.1} />
      <Extra file="g3d_school-locker" position={[15.5, 0, -8.0]} rot={0} scale={1.1} />
      <Extra file="g3d_school-locker" position={[16.6, 0, -8.0]} rot={0} scale={1.1} />
      <mesh position={[16.8, 0.76, -4.2]} castShadow receiveShadow><boxGeometry args={[2.8,0.06,1.1]} /><meshStandardMaterial color="#d3b487" roughness={0.48} metalness={0.05} envMapIntensity={0.4} /></mesh>
      {[ [15.6,0.38,-4.65],[18.0,0.38,-4.65],[15.6,0.38,-3.75],[18.0,0.38,-3.75]].map((p,i)=>(
        <mesh key={i} position={p as any} castShadow><boxGeometry args={[0.06,0.76,0.06]} /><meshStandardMaterial color="#2a2a2a" roughness={0.28} metalness={0.72} envMapIntensity={1.1} /></mesh>
      ))}
      <mesh position={[16.2, 1.16, -4.35]} castShadow><boxGeometry args={[0.72,0.42,0.045]} /><meshStandardMaterial color="#141414" roughness={0.25} metalness={0.4} /></mesh>
      <mesh position={[16.2, 1.16, -4.325]}><planeGeometry args={[0.66,0.36]} /><meshStandardMaterial color="#8ed0a8" emissive="#59a86d" emissiveIntensity={0.35} /></mesh>
      <mesh position={[17.1, 1.16, -4.35]} castShadow><boxGeometry args={[0.72,0.42,0.045]} /><meshStandardMaterial color="#141414" roughness={0.25} metalness={0.4} /></mesh>
      <mesh position={[17.1, 1.16, -4.325]}><planeGeometry args={[0.66,0.36]} /><meshStandardMaterial color="#8ec7ea" emissive="#5aa8d4" emissiveIntensity={0.35} /></mesh>
      <Extra file="office_chair" position={[16.7, 0, -3.2]} rot={Math.PI} scale={1.1} />
      <Extra file="trash_bin" position={[14.1, 0, -3.2]} scale={1.0} />
      <mesh position={[16.5, 2.0, -8.85]} castShadow><boxGeometry args={[3.2,1.2,0.08]} /><meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.3} /></mesh>
      <mesh position={[16.5, 2.0, -8.8]}><planeGeometry args={[3.0,1.0]} /><meshStandardMaterial color="#1f5f4a" emissive="#2f8f6a" emissiveIntensity={0.35} /></mesh>
      <Extra file="wall_clock" position={[13.2, 2.2, -8.8]} scale={1.2} />
    </group>
  );
}

function LoungeRoom() {
  return (
    <group>
      <RoomShell name="lounge" x={16.8} z={5.8} w={9.5} d={6.5} color="#d8d3cb" floorColor="#d6d0c8" doorSide="left" label="Lounge" />
      <mesh rotation={[-Math.PI/2,0,0]} position={[16.8,0.012,5.8]} receiveShadow><planeGeometry args={[5.5,3.8]} /><meshStandardMaterial color="#8a9096" roughness={0.98} metalness={0.02} /></mesh>
      <Extra file="g3d_sofa" position={[16.8, 0, 7.2]} rot={Math.PI} scale={1.3} />
      <Extra file="g3d_chesterfield-sofa" position={[14.2, 0, 5.5]} rot={H} scale={0.95} />
      <Extra file="g3d_coffee-table" position={[16.8, 0, 5.6]} rot={0} scale={1.25} />
      <Extra file="g3d_monstera-plant" position={[19.8, 0, 7.8]} scale={1.3} />
      <Extra file="g3d_monstera-plant" position={[19.8, 0, 3.8]} scale={1.2} />
      <Extra file="coffee_mug" position={[16.6, 0.45, 5.6]} scale={1.3} />
      <mesh position={[18.8, 1.4, 5.8]} castShadow><boxGeometry args={[0.08,1.2,1.8]} /><meshStandardMaterial color="#2a2a2a" roughness={0.5} /></mesh>
      <mesh position={[18.75, 1.45, 5.8]}><planeGeometry args={[0.01,0.9,]} /><meshStandardMaterial color="#111" /></mesh>
      <mesh position={[18.74, 1.45, 5.8]} rotation={[0,-H,0]}><planeGeometry args={[1.5,0.85]} /><meshStandardMaterial color="#6fa7c8" emissive="#4f8fb3" emissiveIntensity={0.25} /></mesh>
      <Extra file="paper_stack" position={[16.9, 0.45, 5.3]} scale={1.0} />
    </group>
  );
}

function GameRoom() {
  return (
    <group>
      <RoomShell name="oyun" x={16.5} z={0.2} w={9} d={4.8} color="#d4d8dd" floorColor="#d0d6da" doorSide="left" label="Oyun Odasi" />
      <Extra file="g3d_meeting-table" position={[16.5, 0, 0.2]} rot={H} scale={0.95} />
      <Extra file="g3d_conference-chair" position={[15.4, 0, 0.2]} rot={H} scale={1.05} />
      <Extra file="g3d_conference-chair" position={[17.6, 0, 0.2]} rot={-H} scale={1.05} />
      <Extra file="g3d_conference-chair" position={[16.5, 0, -0.8]} rot={0} scale={1.05} />
      <Extra file="g3d_conference-chair" position={[16.5, 0, 1.2]} rot={Math.PI} scale={1.05} />
      <Extra file="office_plant" position={[19.8, 0, 1.5]} scale={1.1} />
      <Extra file="g3d_corner-sofa" position={[14.0, 0, 1.6]} rot={Math.PI} scale={0.9} />
    </group>
  );
}

function LoncaRoom() {
  return (
    <group>
      <RoomShell name="lonca" x={-16.5} z={5.5} w={9} d={7} color="#ddd8cf" floorColor="#d7d1c8" doorSide="right" label="Lonca" />
      <Extra file="g3d_meeting-table" position={[-16.5, 0, 5.5]} rot={0} scale={1.0} />
      <Extra file="g3d_conference-chair" position={[-17.8, 0, 5.5]} rot={H} scale={1.05} />
      <Extra file="g3d_conference-chair" position={[-15.2, 0, 5.5]} rot={-H} scale={1.05} />
      <Extra file="g3d_conference-chair" position={[-16.5, 0, 4.4]} rot={0} scale={1.05} />
      <Extra file="g3d_conference-chair" position={[-16.5, 0, 6.6]} rot={Math.PI} scale={1.05} />
      <Extra file="g3d_corner-sofa" position={[-19.2, 0, 7.6]} rot={Math.PI} scale={0.9} />
      <Extra file="g3d_coffee-table" position={[-18.8, 0, 6.2]} rot={0} scale={0.9} />
      <Extra file="g3d_monstera-plant" position={[-13.8, 0, 8.0]} scale={1.2} />
      <Extra file="whiteboard" position={[-19.8, 0, 4.2]} rot={H} scale={1.2} />
      <mesh position={[-16.5, 0.76, 2.8]} castShadow receiveShadow><boxGeometry args={[2.4,0.06,0.8]} /><meshStandardMaterial color="#d3b487" roughness={0.48} metalness={0.05} envMapIntensity={0.4} /></mesh>
      {[[-17.4,0.38,2.45],[-15.6,0.38,2.45],[-17.4,0.38,3.15],[-15.6,0.38,3.15]].map((p,i)=>(
        <mesh key={i} position={p as any} castShadow><boxGeometry args={[0.06,0.76,0.06]} /><meshStandardMaterial color="#2a2a2a" roughness={0.28} metalness={0.72} envMapIntensity={1.1} /></mesh>
      ))}
      <Extra file="office_plant" position={[-13.8, 0, 3.2]} scale={1.1} />
    </group>
  );
}

function EntranceArea() {
  return (
    <group position={[-8.0, 0, 7.8]}>
      <mesh position={[0, 1.25, 1.05]} castShadow><boxGeometry args={[2.6, 2.5, 0.12]} /><meshStandardMaterial color="#3a3a3a" roughness={0.45} metalness={0.35} /></mesh>
      <mesh position={[0, 1.25, 1.12]}><boxGeometry args={[2.2, 2.2, 0.04]} /><meshStandardMaterial color="#5a4635" roughness={0.65} /></mesh>
      <mesh position={[0.75, 1.15, 1.16]}><boxGeometry args={[0.08,0.35,0.05]} /><meshStandardMaterial color="#b8b8b8" metalness={0.85} roughness={0.2} /></mesh>
      <Extra file="office_plant" position={[2.1, 0, -0.3]} scale={1.4} />
      <Extra file="office_plant" position={[-2.1, 0, -0.3]} scale={1.4} />
      <Extra file="g3d_reception-desk" position={[0, 0, -1.8]} rot={Math.PI} scale={1} />
    </group>
  );
}

export function Office() {
  return (
    <Suspense fallback={null}>
      <group>
        <Floor />
        <Walls />
        <Workstations />
        <MeetingArea />
        <EntranceArea />
        <KitchenRoom />
        <SecurityRoom />
        <LoungeRoom />
        <GameRoom />
        <LoncaRoom />
        <Extra file="g3d_monstera-plant" position={[-11.2, 0, 1.5]} scale={1.35} />
        <Extra file="office_plant" position={[10.8, 0, 7.8]} scale={1.2} />
        <Extra file="trash_bin" position={[-10.8, 0, -7.5]} scale={1.1} />
      </group>
    </Suspense>
  );
}
