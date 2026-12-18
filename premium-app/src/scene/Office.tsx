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
      {[-8,-4,0,4,8].map((x) => [-4,0,4].map((z) => (
        <mesh key={`sg${x}${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[x+0.6, 0.003, z-0.4]} receiveShadow>
          <planeGeometry args={[1.8, 0.06]} />
          <meshStandardMaterial color="#aeb2b5" roughness={0.35} metalness={0.05} transparent opacity={0.35} />
        </mesh>
      )))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[90, 70]} />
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
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, Hh, 0]}>
        <planeGeometry args={[W, D]} />
        <primitive object={ceilMat} attach="material" />
      </mesh>
      {[-9,-4.5,0,4.5,9].map((x) => [-4.5,0,4.5].map((z) => (
        <mesh key={`c${x}${z}`} rotation={[Math.PI / 2, 0, 0]} position={[x, Hh - 0.08, z]}>
          <planeGeometry args={[3.2, 3.2]} />
          <meshStandardMaterial color="#2f3337" roughness={0.8} metalness={0.2} />
        </mesh>
      )))}
      {[-9,-4.5,0,4.5,9].map((x) => [-4.5,0,4.5].map((z) => (
        <mesh key={`cf${x}${z}`} rotation={[Math.PI/2,0,0]} position={[x, Hh-0.081, z]}>
          <planeGeometry args={[3.0,3.0]} />
          <meshStandardMaterial color="#34383c" roughness={0.9} metalness={0.12} />
        </mesh>
      )))}

      <mesh position={[0, Hh/2, -D/2]} receiveShadow castShadow><boxGeometry args={[W, Hh, 0.22]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[0, Hh/2, D/2]} receiveShadow castShadow><boxGeometry args={[W, Hh, 0.22]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[-W/2, Hh/2, 0]} receiveShadow castShadow><boxGeometry args={[0.22, Hh, D]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[W/2, Hh/2, -5]} receiveShadow castShadow><boxGeometry args={[0.22, Hh, 8]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[W/2, Hh/2, 6]} receiveShadow castShadow><boxGeometry args={[0.22, Hh, 6]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[W/2, 3.05, 1]} receiveShadow castShadow><boxGeometry args={[0.22, 0.7, 4]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[W/2, 0.25, 1]} receiveShadow castShadow><boxGeometry args={[0.22, 0.5, 4]} /><primitive object={wallMat} attach="material" /></mesh>
      <mesh position={[W/2, 1.65, 1]}><boxGeometry args={[0.05, 2.3, 3.8]} /><meshStandardMaterial color="#b7d4ea" transparent opacity={0.22} roughness={0.05} metalness={0.1} /></mesh>
      {[-0.9, 1, 2.9].map((z, i) => (
        <mesh key={`wf${i}`} position={[W/2, 1.65, z]}><boxGeometry args={[0.14, 2.4, 0.1]} /><meshStandardMaterial color="#2a2a2a" roughness={0.28} metalness={0.72} envMapIntensity={1.1} /></mesh>
      ))}

      <mesh position={[0, 1.6, -D/2 + 0.13]} receiveShadow><boxGeometry args={[12, 2.8, 0.08]} /><primitive object={woodMat} attach="material" /></mesh>
      <mesh position={[0, 0.08, -D/2 + 0.13]} receiveShadow><boxGeometry args={[12.2, 0.16, 0.1]} /><meshStandardMaterial color="#6f533a" roughness={0.7} /></mesh>

      {[[-W/2+0.12,0.06,0,0.02,0.12,D-0.2],[W/2-0.12,0.06,-5,0.02,0.12,8],[W/2-0.12,0.06,6,0.02,0.12,6],[0,0.06,-D/2+0.12,W-0.2,0.12,0.02],[0,0.06,D/2-0.12,W-0.2,0.12,0.02]].map((a,i)=>(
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

function Workstation({ x, z, rot = 0 }: { x: number; z: number; rot?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      {/* desktop */}
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow><boxGeometry args={[1.9, 0.06, 0.95]} /><meshStandardMaterial color="#d6bc8e" roughness={0.48} metalness={0.05} envMapIntensity={0.4} /></mesh>
      {/* metal frame */}
      {[[-0.9,0.38,-0.42],[0.9,0.38,-0.42],[-0.9,0.38,0.42],[0.9,0.38,0.42]].map((p,i)=>(
        <mesh key={i} position={p as any} castShadow><boxGeometry args={[0.06,0.76,0.06]} /><meshStandardMaterial color="#2a2a2a" roughness={0.35} metalness={0.65} /></mesh>
      ))}
      {[[-0.9,0.72,0],[0.9,0.72,0]].map((p,i)=>(
        <mesh key={`b${i}`} position={p as any} castShadow><boxGeometry args={[0.05,0.05,0.84]} /><meshStandardMaterial color="#2a2a2a" roughness={0.35} metalness={0.65} /></mesh>
      ))}
      <mesh position={[0, 0.72, -0.42]} castShadow><boxGeometry args={[1.8,0.05,0.05]} /><meshStandardMaterial color="#2a2a2a" roughness={0.35} metalness={0.65} /></mesh>
      {/* modesty panel */}
      <mesh position={[0, 0.36, -0.4]} castShadow><boxGeometry args={[1.7,0.56,0.03]} /><meshStandardMaterial color="#3a3a3a" roughness={0.55} metalness={0.25} /></mesh>
      {/* drawer unit */}
      <mesh position={[0.62, 0.34, 0]} castShadow receiveShadow><boxGeometry args={[0.45,0.62,0.75]} /><meshStandardMaterial color="#e1e1de" roughness={0.35} metalness={0.1} envMapIntensity={0.5} /></mesh>
      {[0.52,0.34,0.16].map((y,i)=>(
        <group key={i}>
          <mesh position={[0.62, y, 0.38]} castShadow><boxGeometry args={[0.38,0.14,0.02]} /><meshStandardMaterial color="#cfcfcc" roughness={0.4} /></mesh>
          <mesh position={[0.62, y, 0.4]} castShadow><boxGeometry args={[0.12,0.015,0.02]} /><meshStandardMaterial color="#888" metalness={0.7} roughness={0.2} /></mesh>
        </group>
      ))}
      {/* desk mat */}
      <mesh position={[-0.15, 0.795, 0.08]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.9,0.35]} /><meshStandardMaterial color="#2b2b2b" roughness={0.9} /></mesh>
      {/* monitor */}
      <mesh position={[-0.15, 1.14, -0.2]} castShadow><boxGeometry args={[0.72,0.42,0.045]} /><meshStandardMaterial color="#141414" roughness={0.25} metalness={0.4} /></mesh>
      <mesh position={[-0.15, 1.14, -0.175]}><planeGeometry args={[0.66,0.36]} /><meshStandardMaterial color="#8bc7ea" emissive="#5aa8d4" emissiveIntensity={0.45} roughness={0.15} /></mesh>
      <mesh position={[-0.15, 0.9, -0.2]} castShadow><boxGeometry args={[0.07,0.22,0.07]} /><meshStandardMaterial color="#2a2a2a" metalness={0.3} roughness={0.4} /></mesh>
      <mesh position={[-0.15, 0.8, -0.16]} castShadow><boxGeometry args={[0.28,0.025,0.16]} /><meshStandardMaterial color="#2a2a2a" metalness={0.3} roughness={0.4} /></mesh>
      {/* keyboard / mouse */}
      <mesh position={[-0.18, 0.805, 0.1]} castShadow><boxGeometry args={[0.46,0.025,0.15]} /><meshStandardMaterial color="#2d2d2d" roughness={0.75} /></mesh>
      <mesh position={[0.18, 0.805, 0.12]} castShadow><boxGeometry args={[0.065,0.03,0.1]} /><meshStandardMaterial color="#2d2d2d" roughness={0.75} /></mesh>
      {/* small items */}
      <Extra file="coffee_mug" position={[0.55, 0.79, -0.15]} scale={1.2} />
      <Extra file="pen_cup" position={[-0.72, 0.79, -0.22]} scale={1.1} />
      {/* chair */}
      <group position={[0, 0, 0.95]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0.48, 0]} castShadow><boxGeometry args={[0.52,0.08,0.5]} /><meshStandardMaterial color="#1e1f21" roughness={0.78} metalness={0.06} /></mesh>
        <mesh position={[0, 0.88, -0.22]} castShadow><boxGeometry args={[0.48,0.72,0.08]} /><meshStandardMaterial color="#2f3133" roughness={0.82} metalness={0.08} /></mesh>
        <mesh position={[0, 0.96, -0.18]} castShadow><boxGeometry args={[0.42,0.52,0.04]} /><meshStandardMaterial color="#4a4d50" roughness={0.92} metalness={0.04} /></mesh>
        {/* arms */}
        {[-0.28,0.28].map((sx,i)=>(
          <group key={i}>
            <mesh position={[sx,0.62,-0.02]} castShadow><boxGeometry args={[0.05,0.22,0.05]} /><meshStandardMaterial color="#555" metalness={0.5} roughness={0.35} /></mesh>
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
    <group position={[-7.2, 0, 4.8]}>
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow><boxGeometry args={[3.2, 0.08, 1.4]} /><meshStandardMaterial color="#cda277" roughness={0.46} metalness={0.05} envMapIntensity={0.45} /></mesh>
      {[[-1.4,0.38,-0.58],[1.4,0.38,-0.58],[-1.4,0.38,0.58],[1.4,0.38,0.58]].map((p,i)=>(
        <mesh key={i} position={p as any} castShadow><boxGeometry args={[0.08,0.76,0.08]} /><meshStandardMaterial color="#2a2a2a" roughness={0.35} metalness={0.6} /></mesh>
      ))}
      <mesh position={[0,0.38,0]} castShadow><boxGeometry args={[2.7,0.06,0.08]} /><meshStandardMaterial color="#2a2a2a" roughness={0.35} metalness={0.6} /></mesh>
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

function KitchenArea() {
  return (
    <group position={[-9.2, 0, -5.8]}>
      <mesh position={[0, 0.95, -2.0]} castShadow receiveShadow><boxGeometry args={[5.0, 1.9, 0.7]} /><meshStandardMaterial color="#ededeb" roughness={0.38} metalness={0.06} envMapIntensity={0.4} /></mesh>
      <mesh position={[0, 0.97, -1.6]} castShadow><boxGeometry args={[5.2, 0.07, 0.95]} /><meshStandardMaterial color="#ddddd8" roughness={0.18} metalness={0.08} envMapIntensity={0.7} /></mesh>
      {[-1.8,-0.6,0.6,1.8].map((x,i)=>(
        <group key={i}>
          <mesh position={[x,0.45,-1.62]} castShadow><boxGeometry args={[1.0,0.75,0.04]} /><meshStandardMaterial color="#e2e2df" roughness={0.45} /></mesh>
          <mesh position={[x,0.45,-1.58]} castShadow><boxGeometry args={[0.14,0.02,0.02]} /><meshStandardMaterial color="#999" metalness={0.7} roughness={0.2} /></mesh>
        </group>
      ))}
      <mesh position={[0, 2.2, -2.2]} castShadow><boxGeometry args={[4.2,0.9,0.35]} /><meshStandardMaterial color="#efefec" roughness={0.45} /></mesh>
      <Extra file="water_cooler" position={[2.2, 0, -1.7]} scale={1.1} />
      <Extra file="coffee_mug" position={[-0.6, 1.02, -1.45]} scale={1.5} />
      <Extra file="coffee_mug" position={[-0.1, 1.02, -1.45]} scale={1.5} />
      <Extra file="office_plant" position={[-2.8, 0, -1.2]} scale={1.2} />
      <Prop name="Fridge_02" position={[2.9, 0, -1.5]} rot={-H} scale={1} />
    </group>
  );
}

function LoungeArea() {
  return (
    <group position={[7.2, 0, 5.2]}>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.012,0.3]} receiveShadow><planeGeometry args={[4.8,3.2]} /><meshStandardMaterial color="#8a9096" roughness={0.98} metalness={0.02} /></mesh>
      <Extra file="g3d_sofa" position={[0, 0, 0.9]} rot={Math.PI} scale={1.25} />
      <Extra file="g3d_coffee-table" position={[0, 0, -0.5]} rot={0} scale={1.2} />
      <Extra file="g3d_chesterfield-sofa" position={[-2.2, 0, -0.2]} rot={H} scale={0.9} />
      <Extra file="g3d_monstera-plant" position={[2.4, 0, 1.2]} scale={1.25} />
      <Extra file="g3d_monstera-plant" position={[-2.6, 0, 1.2]} scale={1.25} />
      <Extra file="coffee_mug" position={[-0.2, 0.45, -0.5]} scale={1.3} />
    </group>
  );
}

function SecurityArea() {
  return (
    <group position={[9.0, 0, -5.8]}>
      <Extra file="g3d_school-locker" position={[0.2, 0, -1.8]} rot={0} scale={1.1} />
      <Extra file="g3d_school-locker" position={[1.35, 0, -1.8]} rot={0} scale={1.1} />
      <Extra file="g3d_school-locker" position={[-0.95, 0, -1.8]} rot={0} scale={1.1} />
      <mesh position={[-0.2, 0.76, 1.0]} castShadow receiveShadow><boxGeometry args={[2.2,0.06,1.0]} /><meshStandardMaterial color="#d3b487" roughness={0.48} metalness={0.05} envMapIntensity={0.4} /></mesh>
      {[[-1.0,0.38,0.6],[1.0,0.38,0.6],[-1.0,0.38,1.4],[1.0,0.38,1.4]].map((p,i)=>(
        <mesh key={i} position={p as any} castShadow><boxGeometry args={[0.06,0.76,0.06]} /><meshStandardMaterial color="#2a2a2a" roughness={0.35} metalness={0.6} /></mesh>
      ))}
      <mesh position={[-0.55, 1.16, 0.85]} castShadow><boxGeometry args={[0.72,0.42,0.045]} /><meshStandardMaterial color="#141414" roughness={0.25} metalness={0.4} /></mesh>
      <mesh position={[-0.55, 1.16, 0.875]}><planeGeometry args={[0.66,0.36]} /><meshStandardMaterial color="#8ed0a8" emissive="#59a86d" emissiveIntensity={0.35} /></mesh>
      <mesh position={[0.35, 1.16, 0.85]} castShadow><boxGeometry args={[0.72,0.42,0.045]} /><meshStandardMaterial color="#141414" roughness={0.25} metalness={0.4} /></mesh>
      <mesh position={[0.35, 1.16, 0.875]}><planeGeometry args={[0.66,0.36]} /><meshStandardMaterial color="#8ec7ea" emissive="#5aa8d4" emissiveIntensity={0.35} /></mesh>
      <Extra file="office_chair" position={[-0.2, 0, 1.9]} rot={Math.PI} scale={1.1} />
    </group>
  );
}

function GameArea() {
  return (
    <group position={[2.8, 0, 5.4]}>
      <Extra file="g3d_meeting-table" position={[0, 0, 0]} rot={H} scale={0.95} />
      <Extra file="g3d_conference-chair" position={[-1.0, 0, 0]} rot={H} scale={1.05} />
      <Extra file="g3d_conference-chair" position={[1.0, 0, 0]} rot={-H} scale={1.05} />
      <Extra file="g3d_conference-chair" position={[0, 0, -0.9]} rot={0} scale={1.05} />
      <Extra file="g3d_conference-chair" position={[0, 0, 0.9]} rot={Math.PI} scale={1.05} />
      <Extra file="office_plant" position={[2.0, 0, -0.8]} scale={1.1} />
    </group>
  );
}

function EntranceArea() {
  return (
    <group position={[-9.2, 0, 7.8]}>
      <mesh position={[0, 1.25, 1.05]} castShadow><boxGeometry args={[2.6, 2.5, 0.12]} /><meshStandardMaterial color="#3a3a3a" roughness={0.45} metalness={0.35} /></mesh>
      <mesh position={[0, 1.25, 1.12]}><boxGeometry args={[2.2, 2.2, 0.04]} /><meshStandardMaterial color="#5a4635" roughness={0.65} /></mesh>
      <mesh position={[0.75, 1.15, 1.16]}><boxGeometry args={[0.08,0.35,0.05]} /><meshStandardMaterial color="#b8b8b8" metalness={0.85} roughness={0.2} /></mesh>
      <Extra file="office_plant" position={[2.1, 0, -0.3]} scale={1.4} />
      <Extra file="office_plant" position={[-2.1, 0, -0.3]} scale={1.4} />
      <Extra file="g3d_reception-desk" position={[0, 0, -1.8]} rot={Math.PI} scale={1} />
    </group>
  );
}

function Workstations() {
  const items: { x: number; z: number; rot: number }[] = [];
  const xs = [-5.2, -1.8, 1.6, 5.0];
  [{ z: -3.8, rot: 0 }, { z: -0.8, rot: Math.PI }].forEach((r) => xs.forEach((x) => items.push({ x, z: r.z, rot: r.rot })));
  return <group>{items.map((it, i) => <Workstation key={i} x={it.x} z={it.z} rot={it.rot} />)}</group>;
}

function RoomLabels() {
  const zones = [
    { name: 'giris', x: -9.2, z: 6.8, w: 5.0, d: 3.8, c: '#d8d2c8' },
    { name: 'mutfak', x: -9.2, z: -5.8, w: 5.2, d: 5.0, c: '#d7ddd8' },
    { name: 'toplanti', x: -7.2, z: 4.6, w: 5.2, d: 3.8, c: '#d4cdc2' },
    { name: 'lounge', x: 7.2, z: 5.4, w: 5.2, d: 4.6, c: '#d6d0c8' },
    { name: 'oyun', x: 2.8, z: 5.4, w: 3.8, d: 3.4, c: '#d0d6da' },
    { name: 'guvenlik', x: 9.0, z: -5.8, w: 5.2, d: 5.0, c: '#d2d8dc' },
  ];
  return <group>{zones.map((z) => (
    <mesh key={z.name} rotation={[-Math.PI/2,0,0]} position={[z.x, 0.01, z.z]} receiveShadow>
      <planeGeometry args={[z.w, z.d]} />
      <meshStandardMaterial color={z.c} roughness={0.5} metalness={0.04} transparent opacity={0.55} />
    </mesh>
  ))}</group>;
}

export function Office() {
  return (
    <Suspense fallback={null}>
      <group>
        <Floor />
        <Walls />
        <RoomLabels />
        <Workstations />
        <MeetingArea />
        <KitchenArea />
        <LoungeArea />
        <SecurityArea />
        <GameArea />
        <EntranceArea />
        <Extra file="g3d_monstera-plant" position={[-11.2, 0, 0.5]} scale={1.35} />
        <Extra file="office_plant" position={[11.2, 0, 0.5]} scale={1.35} />
        <Extra file="trash_bin" position={[-10.8, 0, -2.5]} scale={1.1} />
        <Extra file="trash_bin" position={[10.8, 0, 7.2]} scale={1.1} />
      </group>
    </Suspense>
  );
}
