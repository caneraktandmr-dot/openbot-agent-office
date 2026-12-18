import { Suspense, useMemo } from 'react';
import { ROOMS, WALL_RUNS, PIECE, piecePlacement, roomAt } from '../world/layout';
import { Prop } from './assets';

const H = Math.PI / 2;
const W = 2.5;
const EA = 0.01;

function offset(face: string): [number, number] { return face === '+x' ? [EA, 0] : face === '-x' ? [-EA, 0] : face === '+z' ? [0, EA] : [0, -EA]; }
const WALL: Record<string, { name: string; dx: number; dz: number; ry: number }> = {
  window: { name: 'B:Wall_Window_02', dx: 0, dz: -W, ry: -H },
  solid: { name: 'B:Wall_02', dx: 0, dz: -W, ry: -H },
  door: { name: 'B:Wall_Door_01', dx: 0, dz: -W, ry: -H },
  glass: { name: 'B:Wall_Glass_03', dx: 0, dz: -W, ry: -H },
  glassdoor: { name: 'B:Wall_GlassDoor_01', dx: 0, dz: -W, ry: -H },
  open: { name: 'B:Wall_Trim_Pillar_02', dx: 0, dz: -W / 2, ry: -H },
  low: { name: 'B:Wall_Trim_01', dx: 0, dz: -W, ry: -H },
  lowgap: { name: 'B:Wall_Trim_Pillar_01', dx: 0, dz: -W / 2, ry: -H },
  whiteboard: { name: 'B:Wall_Whiteboard_01', dx: 0, dz: -W, ry: -H },
  window2x: { name: 'B:Wall_Window_2x_01', dx: 0, dz: -W - W / 2, ry: H },
  glassLarge: { name: 'B:Wall_Glass_Large_01', dx: 0, dz: -W, ry: -H },
  glassLargeDoor: { name: 'B:Wall_GlassDoor_Large_01', dx: 0, dz: -W, ry: -H },
  doorLarge: { name: 'B:Wall_Door_Large_01', dx: 0, dz: -W, ry: -H },
  covered: { name: '', dx: 0, dz: 0, ry: 0 },
  elevator: { name: 'B:Wall_Elevator_01', dx: 0, dz: -W, ry: -H },
};

function Floors() {
  const tiles = useMemo(() => ROOMS.flatMap((r) => {
    const out: { key: string; name: string; palette: any; x: number; z: number }[] = [];
    for (let x = r.minX; x < r.maxX - 0.01; x += PIECE) for (let z = r.minZ; z < r.maxZ - 0.01; z += PIECE) if (roomAt(x + PIECE / 2, z + PIECE / 2) === r) out.push({ key: `${r.id}${x},${z}`, name: r.floor, palette: r.palette, x, z });
    return out;
  }), []);
  return <>{tiles.map((t) => <Prop key={t.key} name={t.name} palette={t.palette} position={[t.x, 0, t.z]} />)}</>;
}

function Walls() {
  const items = useMemo(() => {
    const out: { key: string; name: string; position: [number, number, number]; rot: number; palette: any }[] = [];
    WALL_RUNS.forEach((run: any, ri: number) => {
      run.pieces.forEach((kind: string, i: number) => {
        if (kind === 'covered') return;
        const p: any = piecePlacement(run, i);
        const def = WALL[kind];
        if (!def || !def.name) return;
        const [ox, oz] = offset(run.face);
        out.push({ key: `${ri}-${i}`, name: def.name, position: [p.pos[0] + def.dx + ox, 0, p.pos[2] + def.dz + oz], rot: p.rot + def.ry, palette: '04' });
      });
    });
    return out;
  }, []);
  return <>{items.map((it) => <Prop key={it.key} name={it.name} position={it.position} rot={it.rot} palette={it.palette} />)}</>;
}

function Outside() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[120, 90]} />
        <meshStandardMaterial color="#8f9a8d" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5, -0.01, 0]} receiveShadow>
        <planeGeometry args={[62, 40]} />
        <meshStandardMaterial color="#b9bcc0" roughness={0.95} />
      </mesh>
    </group>
  );
}

export function Office() {
  return (
    <Suspense fallback={null}>
      <group>
        <Outside />
        <Floors />
        <Walls />
      </group>
    </Suspense>
  );
}
