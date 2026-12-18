import { Suspense, useMemo } from 'react';
import { ROOMS, WALL_RUNS, PIECE, piecePlacement, roomAt } from '../world/layout';
import { Extra, Prop } from './assets';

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

function Partitions() {
  // Freestanding dividers that break open areas into clear sections.
  // g3d_office-divider is used when the extras pack is installed; Synty low walls act as fallback markers.
  const dividers: { key: string; file: string; x: number; z: number; rot?: number; scale?: number }[] = [
    // Reception: split entrance/waiting from desk area
    { key: 'rec-1', file: 'g3d_office-divider', x: -15.0, z: 8.5, rot: 0, scale: 1 },
    { key: 'rec-2', file: 'g3d_office-divider', x: -13.2, z: 8.5, rot: 0, scale: 1 },
    // Lounge: split seating nook from open/game side
    { key: 'lng-1', file: 'g3d_office-divider', x: -6.0, z: 3.5, rot: H, scale: 1 },
    { key: 'lng-2', file: 'g3d_office-divider', x: -6.0, z: 5.3, rot: H, scale: 1 },
    { key: 'lng-3', file: 'g3d_office-divider', x: -2.0, z: 9.5, rot: 0, scale: 1 },
    // Workspace: pod separators between desk rows
    { key: 'ws-1', file: 'g3d_office-divider', x: 6.5, z: 4.0, rot: 0, scale: 1 },
    { key: 'ws-2', file: 'g3d_office-divider', x: 10.5, z: 4.0, rot: 0, scale: 1 },
    { key: 'ws-3', file: 'g3d_office-divider', x: 14.5, z: 4.0, rot: 0, scale: 1 },
    { key: 'ws-4', file: 'g3d_office-divider', x: 6.5, z: 8.6, rot: 0, scale: 1 },
    { key: 'ws-5', file: 'g3d_office-divider', x: 10.5, z: 8.6, rot: 0, scale: 1 },
    { key: 'ws-6', file: 'g3d_office-divider', x: 14.5, z: 8.6, rot: 0, scale: 1 },
    // Cyber security: separate monitor row from entry
    { key: 'sec-1', file: 'g3d_office-divider', x: 23.0, z: -7.2, rot: 0, scale: 1 },
    { key: 'sec-2', file: 'g3d_office-divider', x: 25.8, z: -7.2, rot: 0, scale: 1 },
  ];
  return (
    <group>
      {dividers.map((d) => <Extra key={d.key} file={d.file} position={[d.x, 0, d.z]} rot={d.rot ?? 0} scale={d.scale ?? 1} />)}
      {/* Synty low partitions as always-visible section markers (fallback / extra structure) */}
      <Prop name="B:Wall_Trim_01" position={[-15.0, 0, 5.2]} rot={0} palette="04" />
      <Prop name="B:Wall_Trim_01" position={[-12.5, 0, 5.2]} rot={0} palette="04" />
      <Prop name="B:Wall_Trim_01" position={[2.6, 0, 6.2]} rot={H} palette="04" />
      <Prop name="B:Wall_Trim_01" position={[2.6, 0, 8.7]} rot={H} palette="04" />
    </group>
  );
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
        <Partitions />
      </group>
    </Suspense>
  );
}
