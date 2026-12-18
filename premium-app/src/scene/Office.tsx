import { Suspense, useMemo } from 'react';
import * as THREE from 'three';
import { Extra, Prop } from './assets';

const H = Math.PI / 2;

function Floor() {
  return (
    <group>
      {/* polished concrete */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 16]} />
        <meshStandardMaterial color="#c8c8c4" roughness={0.35} metalness={0.08} />
      </mesh>
      {/* subtle slabs */}
      {[-6,-2,2,6].map((x) => [-4,0,4].map((z) => (
        <mesh key={`s${x}${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.002, z]} receiveShadow>
          <planeGeometry args={[3.98, 3.98]} />
          <meshStandardMaterial color={((x+z)%8===0)?'#cdcdca':'#c4c4c1'} roughness={0.32} metalness={0.08} />
        </mesh>
      )))}
      {/* outside ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[80, 60]} />
        <meshStandardMaterial color="#8f9a8d" roughness={1} />
      </mesh>
    </group>
  );
}

function Walls() {
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8a8d90', roughness: 0.85, metalness: 0.05 }), []);
  const trimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2f2f2f', roughness: 0.7, metalness: 0.1 }), []);
  const ceilMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a3d40', roughness: 0.9, metalness: 0.15 }), []);
  const woodMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8b6a4b', roughness: 0.65, metalness: 0.05 }), []);

  const W = 22, D = 16, Hh = 3.2;
  return (
    <group>
      {/* ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, Hh, 0]}>
        <planeGeometry args={[W, D]} />
        <primitive object={ceilMat} attach="material" />
      </mesh>
      {/* ceiling coffers */}
      {[-8,-4,0,4,8].map((x) => [-4,0,4].map((z) => (
        <mesh key={`c${x}${z}`} rotation={[Math.PI / 2, 0, 0]} position={[x, Hh - 0.06, z]}>
          <planeGeometry args={[2.6, 2.6]} />
          <meshStandardMaterial color="#2f3337" roughness={0.8} metalness={0.2} />
        </mesh>
      )))}

      {/* back wall */}
      <mesh position={[0, Hh/2, -D/2]} receiveShadow castShadow>
        <boxGeometry args={[W, Hh, 0.2]} />
        <primitive object={wallMat} attach="material" />
      </mesh>
      {/* front wall */}
      <mesh position={[0, Hh/2, D/2]} receiveShadow castShadow>
        <boxGeometry args={[W, Hh, 0.2]} />
        <primitive object={wallMat} attach="material" />
      </mesh>
      {/* left wall */}
      <mesh position={[-W/2, Hh/2, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.2, Hh, D]} />
        <primitive object={wallMat} attach="material" />
      </mesh>
      {/* right wall with window opening (simplified: solid top/bottom + glass) */}
      <mesh position={[W/2, Hh/2, -4.5]} receiveShadow castShadow>
        <boxGeometry args={[0.2, Hh, 7]} />
        <primitive object={wallMat} attach="material" />
      </mesh>
      <mesh position={[W/2, Hh/2, 5.5]} receiveShadow castShadow>
        <boxGeometry args={[0.2, Hh, 5]} />
        <primitive object={wallMat} attach="material" />
      </mesh>
      <mesh position={[W/2, 2.85, 1]} receiveShadow castShadow>
        <boxGeometry args={[0.2, 0.7, 4]} />
        <primitive object={wallMat} attach="material" />
      </mesh>
      <mesh position={[W/2, 0.25, 1]} receiveShadow castShadow>
        <boxGeometry args={[0.2, 0.5, 4]} />
        <primitive object={wallMat} attach="material" />
      </mesh>
      {/* window glass */}
      <mesh position={[W/2, 1.55, 1]}>
        <boxGeometry args={[0.05, 2.0, 3.8]} />
        <meshStandardMaterial color="#b7d4ea" transparent opacity={0.25} roughness={0.05} metalness={0.1} />
      </mesh>
      {/* window frame */}
      {[-0.9, 1, 2.9].map((z, i) => (
        <mesh key={`wf${i}`} position={[W/2, 1.55, z]}>
          <boxGeometry args={[0.12, 2.1, 0.08]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}

      {/* wood accent panel back wall */}
      <mesh position={[0, 1.5, -D/2 + 0.12]} receiveShadow>
        <boxGeometry args={[10, 2.6, 0.06]} />
        <primitive object={woodMat} attach="material" />
      </mesh>

      {/* base trim */}
      {[[-W/2+0.11, 0.06, 0, 0.02, 0.12, D-0.2],[W/2-0.11,0.06, -4.5,0.02,0.12,7],[W/2-0.11,0.06,5.5,0.02,0.12,5],[0,0.06,-D/2+0.11,W-0.2,0.12,0.02],[0,0.06,D/2-0.11,W-0.2,0.12,0.02]].map((a,i)=>(
        <mesh key={`t${i}`} position={[a[0],a[1],a[2]]}><boxGeometry args={[a[3],a[4],a[5]]}/><primitive object={trimMat} attach="material" /></mesh>
      ))}

      {/* pendant lights */}
      {[-6,-2,2,6].map((x) => [-2,2].map((z) => (
        <group key={`pl${x}${z}`} position={[x, Hh, z]}>
          <mesh position={[0, -0.35, 0]}><cylinderGeometry args={[0.01,0.01,0.7,8]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh position={[0, -0.75, 0]}><cylinderGeometry args={[0.28,0.35,0.18,20]} /><meshStandardMaterial color="#1f1f1f" roughness={0.5} metalness={0.4} /></mesh>
          <pointLight position={[0,-0.9,0]} intensity={8} distance={7} decay={2} color="#fff2dd" />
        </group>
      )))}
    </group>
  );
}

function Workstation({ x, z, rot = 0 }: { x: number; z: number; rot?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      {/* desk top */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.05, 0.8]} />
        <meshStandardMaterial color="#caa77a" roughness={0.6} metalness={0.05} />
      </mesh>
      {/* legs/frame */}
      {[[-0.75,0.37,-0.35],[0.75,0.37,-0.35],[-0.75,0.37,0.35],[0.75,0.37,0.35]].map((p,i)=>(
        <mesh key={i} position={p as any} castShadow><boxGeometry args={[0.05,0.74,0.05]} /><meshStandardMaterial color="#2a2a2a" roughness={0.4} metalness={0.6} /></mesh>
      ))}
      {/* modesty panel */}
      <mesh position={[0, 0.35, -0.36]} castShadow><boxGeometry args={[1.5,0.5,0.02]} /><meshStandardMaterial color="#2a2a2a" roughness={0.5} metalness={0.4} /></mesh>
      {/* monitor */}
      <mesh position={[0, 1.08, -0.18]} castShadow>
        <boxGeometry args={[0.62, 0.38, 0.04]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.08, -0.155]}>
        <planeGeometry args={[0.56, 0.32]} />
        <meshStandardMaterial color="#7fb3d5" emissive="#4a8ab0" emissiveIntensity={0.35} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.86, -0.18]} castShadow><boxGeometry args={[0.06,0.16,0.06]} /><meshStandardMaterial color="#2a2a2a" /></mesh>
      <mesh position={[0, 0.77, -0.14]} castShadow><boxGeometry args={[0.25,0.02,0.12]} /><meshStandardMaterial color="#2a2a2a" /></mesh>
      {/* keyboard */}
      <mesh position={[0, 0.78, 0.05]} castShadow><boxGeometry args={[0.42,0.02,0.14]} /><meshStandardMaterial color="#2d2d2d" roughness={0.7} /></mesh>
      {/* mouse */}
      <mesh position={[0.32, 0.78, 0.06]} castShadow><boxGeometry args={[0.05,0.02,0.09]} /><meshStandardMaterial color="#2d2d2d" roughness={0.7} /></mesh>
      {/* chair */}
      <group position={[0, 0, 0.72]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.24,0.24,0.06,20]} /><meshStandardMaterial color="#1f1f1f" roughness={0.8} /></mesh>
        <mesh position={[0, 0.78, -0.2]} castShadow><boxGeometry args={[0.42,0.55,0.06]} /><meshStandardMaterial color="#3a3a3a" roughness={0.9} /></mesh>
        <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.04,0.04,0.4,10]} /><meshStandardMaterial color="#555" metalness={0.6} roughness={0.3} /></mesh>
        {[0,72,144,216,288].map((a,i)=>{ const r=a*Math.PI/180; return <mesh key={i} position={[Math.cos(r)*0.2,0.05,Math.sin(r)*0.2]} rotation={[0,0,Math.cos(r)*0.2]} castShadow><boxGeometry args={[0.05,0.03,0.32]} /><meshStandardMaterial color="#555" metalness={0.6} roughness={0.3} /></mesh>; })}
      </group>
    </group>
  );
}

function MeetingArea() {
  return (
    <group position={[-6.5, 0, 4.5]}>
      {/* table */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.06, 1.1]} />
        <meshStandardMaterial color="#caa77a" roughness={0.6} metalness={0.05} />
      </mesh>
      {[[-1.0,0.36,-0.45],[1.0,0.36,-0.45],[-1.0,0.36,0.45],[1.0,0.36,0.45]].map((p,i)=>(
        <mesh key={i} position={p as any} castShadow><boxGeometry args={[0.06,0.72,0.06]} /><meshStandardMaterial color="#2a2a2a" roughness={0.4} metalness={0.6} /></mesh>
      ))}
      {/* chairs around */}
      {[[-0.7,0,-0.9,0], [0.7,0,-0.9,0], [-0.7,0,0.9,Math.PI], [0.7,0,0.9,Math.PI]].map((c,i)=>(
        <group key={i} position={[c[0],0,c[2]]} rotation={[0,c[3],0]}>
          <mesh position={[0,0.45,0]} castShadow><cylinderGeometry args={[0.22,0.22,0.05,18]} /><meshStandardMaterial color="#1f1f1f" /></mesh>
          <mesh position={[0,0.75,-0.18]} castShadow><boxGeometry args={[0.38,0.48,0.05]} /><meshStandardMaterial color="#3a3a3a" /></mesh>
          <mesh position={[0,0.23,0]} castShadow><cylinderGeometry args={[0.035,0.035,0.36,10]} /><meshStandardMaterial color="#555" metalness={0.6} roughness={0.3} /></mesh>
        </group>
      ))}
      <Extra file="office_plant" position={[1.8, 0, 0.8]} scale={1.2} />
    </group>
  );
}

function KitchenArea() {
  return (
    <group position={[-8.5, 0, -5.2]}>
      <mesh position={[0, 0.9, -1.8]} castShadow receiveShadow><boxGeometry args={[4.2, 1.8, 0.6]} /><meshStandardMaterial color="#e6e6e2" roughness={0.5} /></mesh>
      <mesh position={[0, 0.92, -1.45]} castShadow><boxGeometry args={[4.3, 0.06, 0.75]} /><meshStandardMaterial color="#d2d2ce" roughness={0.35} /></mesh>
      <Extra file="coffee_mug" position={[-0.5, 0.98, -1.35]} scale={1.4} />
      <Extra file="coffee_mug" position={[-0.1, 0.98, -1.35]} scale={1.4} />
      <Extra file="water_cooler" position={[1.7, 0, -1.5]} scale={1} />
      <Extra file="office_plant" position={[-2.4, 0, -1.2]} scale={1.1} />
    </group>
  );
}

function LoungeArea() {
  return (
    <group position={[6.5, 0, 4.8]}>
      <Extra file="g3d_sofa" position={[0, 0, 0]} rot={Math.PI} scale={1.1} />
      <Extra file="g3d_coffee-table" position={[0, 0, -1.1]} rot={0} scale={1} />
      <Extra file="g3d_monstera-plant" position={[1.8, 0, 0.3]} scale={1.1} />
      <Extra file="g3d_monstera-plant" position={[-1.8, 0, 0.3]} scale={1.1} />
    </group>
  );
}

function SecurityArea() {
  return (
    <group position={[8.5, 0, -5.5]}>
      <Extra file="g3d_school-locker" position={[0, 0, -1.6]} rot={0} scale={1} />
      <Extra file="g3d_school-locker" position={[1.0, 0, -1.6]} rot={0} scale={1} />
      <Prop name="Desk_02" position={[0, 0, 0.8]} rot={Math.PI} scale={1} />
      <Prop name="Chair_Office_02" position={[0, 0, 1.6]} rot={0} scale={1} />
      <Prop name="Monitor_01" position={[0, 0.76, 0.7]} rot={Math.PI} scale={1} />
    </group>
  );
}

function GameArea() {
  return (
    <group position={[2.5, 0, 5.2]}>
      <Extra file="g3d_meeting-table" position={[0, 0, 0]} rot={H} scale={0.8} />
      <Extra file="g3d_conference-chair" position={[-0.9, 0, 0]} rot={H} scale={1} />
      <Extra file="g3d_conference-chair" position={[0.9, 0, 0]} rot={-H} scale={1} />
      <Extra file="office_plant" position={[1.8, 0, -0.6]} scale={1} />
    </group>
  );
}

function EntranceArea() {
  return (
    <group position={[-8.5, 0, 7.0]}>
      <mesh position={[0, 1.1, 0.9]} castShadow><boxGeometry args={[2.2, 2.2, 0.1]} /><meshStandardMaterial color="#3a3a3a" roughness={0.5} metalness={0.3} /></mesh>
      <mesh position={[0.7, 1.1, 0.96]}><boxGeometry args={[0.06,0.3,0.06]} /><meshStandardMaterial color="#b0b0b0" metalness={0.8} roughness={0.2} /></mesh>
      <Extra file="office_plant" position={[1.8, 0, -0.2]} scale={1.3} />
      <Extra file="office_plant" position={[-1.8, 0, -0.2]} scale={1.3} />
    </group>
  );
}

function Workstations() {
  const items: { x: number; z: number; rot: number }[] = [];
  const xs = [-4.5, -1.5, 1.5, 4.5];
  const rows = [{ z: -3.2, rot: 0 }, { z: -0.8, rot: Math.PI }];
  rows.forEach((r) => xs.forEach((x) => items.push({ x, z: r.z, rot: r.rot })));
  return <group>{items.map((it, i) => <Workstation key={i} x={it.x} z={it.z} rot={it.rot} />)}</group>;
}

function RoomLabels() {
  // simple colored floor markers to make sections readable (no text in 3D)
  const zones = [
    { name: 'giris', x: -8.5, z: 6.2, w: 4.5, d: 3.2, c: '#d8d2c8' },
    { name: 'mutfak', x: -8.5, z: -5.2, w: 4.5, d: 4.5, c: '#d7ddd8' },
    { name: 'toplanti', x: -6.5, z: 4.2, w: 4.8, d: 3.2, c: '#d4cdc2' },
    { name: 'lounge', x: 6.5, z: 5.0, w: 4.8, d: 4.0, c: '#d6d0c8' },
    { name: 'oyun', x: 2.5, z: 5.2, w: 3.2, d: 3.0, c: '#d0d6da' },
    { name: 'guvenlik', x: 8.5, z: -5.2, w: 4.5, d: 4.5, c: '#d2d8dc' },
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
        {/* extra ambient props */}
        <Extra file="g3d_monstera-plant" position={[-10.2, 0, 0]} scale={1.2} />
        <Extra file="office_plant" position={[10.2, 0, 0]} scale={1.2} />
        <Extra file="trash_bin" position={[-9.8, 0, -2.5]} scale={1} />
        <Extra file="trash_bin" position={[9.8, 0, 6.5]} scale={1} />
      </group>
    </Suspense>
  );
}
