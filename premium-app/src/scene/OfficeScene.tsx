import { Suspense, useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, N8AO, Bloom, Vignette, ToneMapping, HueSaturation, BrightnessContrast, Noise } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useOffice } from '../store/useOffice';
import { Office } from './Office';
import { Agents } from './Agents';
import { Connections } from './Connections';
import { DustMotes } from './DustMotes';
import { Player } from './Player';
import { Npcs } from './Npcs';
import { CameraDirector, PRESETS } from './CameraDirector';
import { FOOTPRINT } from '../world/layout';
import { RENDER, RenderController } from './RenderController';
import { PERF_SHOT, PerfProbe } from './PerfProbe';
import { INSIDE, insideIntensity, insideLight } from './inside';

/** Warm room lights, like ceiling lamps: [x, z, intensity, distance]. */
// Few, wide lights: every point light costs something on every pixel.
const ROOM_LIGHTS: [number, number, number, number][] = [
  [-15, -10, 22, 12], [-6.2, -10, 18, 10], [2.5, -10, 22, 13], [15, -10, 20, 12],
  [-15, 1.2, 20, 11], [-15, 10, 20, 11], [-4, 5, 28, 15],
  [7.5, 6, 26, 14], [15, 6, 26, 14], [0, 12.5, 9, 6],
];

/** The sun/moon shadows only change when the building does, so draw them a few times after loading, not every frame. */
function StaticShadows() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    const timers = [300, 1500, 4000].map((t) => setTimeout(() => { gl.shadowMap.needsUpdate = true; }, t));
    return () => { timers.forEach(clearTimeout); gl.shadowMap.autoUpdate = true; };
  }, [gl]);
  return null;
}

/**
 * An invisible roof: it renders nothing but blocks the sun, so sunlight only reaches the
 * floor through the windows (and their blinds) — the warm striped light of a real office.
 */
function ShadowRoof() {
  // one plane per block of the building (main block and east wing), merged so it stays one draw call
  const geometry = useMemo(() => mergeGeometries(FOOTPRINT.map((b) => new THREE.PlaneGeometry(b.maxX - b.minX + 0.6, b.maxZ - b.minZ + 0.6)
    .rotateX(-Math.PI / 2).translate((b.minX + b.maxX) / 2, 3.02, (b.minZ + b.maxZ) / 2)))!, []);
  return (
    <mesh geometry={geometry} castShadow>
      <meshBasicMaterial colorWrite={false} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

/**
 * Automated visual checks (?debug=1): lets a headless browser measure the surface under a seat
 * (chair pan vs floor) without exposing anything in the normal UI.
 */
function DebugBridge() {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    if (!new URLSearchParams(location.search).has('debug')) return;
    const w = window as unknown as {
      __aoSeatY?: (x: number, z: number, from?: number) => { y: number; name: string }[];
      __aoScene?: unknown;
    };
    const ray = new THREE.Raycaster();
    w.__aoSeatY = (x, z, from = 1.3) => {
      ray.set(new THREE.Vector3(x, from, z), new THREE.Vector3(0, -1, 0));
      ray.far = 3;
      const hits = ray.intersectObjects(scene.children, true).filter((h) => {
        for (let o: THREE.Object3D | null = h.object; o; o = o.parent) {
          if (o.userData?.aoAvatar || o.visible === false) return false;
        }
        return true;
      });
      return hits.slice(0, 4).map((h) => ({ y: Math.round(h.point.y * 1000) / 1000, name: h.object.name || h.object.type }));
    };
    w.__aoScene = scene;
    return () => { delete w.__aoSeatY; delete w.__aoScene; };
  }, [scene]);
  return null;
}

export function OfficeScene() {
  const select = useOffice((s) => s.select);
  const mode = useOffice((s) => s.mode);
  const inside = useOffice((s) => insideLight(s.mode, s.shot));
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={RENDER ? RENDER.dpr : [1, 2]}
      frameloop={RENDER ? 'never' : 'always'}
      style={RENDER ? { position: 'fixed', left: 0, top: 0, width: RENDER.w, height: RENDER.h } : undefined}
      camera={{ position: PRESETS.overview.pos.toArray(), fov: 45, near: 0.1, far: 220 }}
      gl={{ antialias: true, toneMapping: THREE.NoToneMapping, stencil: false, preserveDrawingBuffer: true }}
      onCreated={(state) => { if (import.meta.env.DEV) (window as unknown as { __r3f: unknown }).__r3f = state; }}
      onPointerMissed={() => { if (mode === 'overview') select(null); }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* daylight office: gray stone bounce, warm wood, black ceiling stays in shadow */}
      <color attach="background" args={['#1c2430']} />
      <fog attach="fog" args={['#1c2430', 70, 170]} />

      <hemisphereLight args={['#d5dde6', '#8d7a66']} intensity={inside ? INSIDE.hemisphere : 0.55} />
      <ambientLight intensity={inside ? INSIDE.ambient : 0.08} color="#f3efe8" />
      <pointLight position={[0, 4, 0]} intensity={0.12} color="#e8eef6" distance={30} />
      <pointLight position={[-15, 3, 5]} intensity={0.16} color="#ffd7a8" distance={20} />
      {/* window light, same side as the glass wall */}
      <directionalLight
        position={[8, 22, 28]}
        intensity={1.05}
        color="#fff6ea"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={1}
        shadow-camera-far={110}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      <ShadowRoof />
      {/* inside, the lamps reach the corners too (see inside.ts) */}
      {ROOM_LIGHTS.map(([x, z, i, d], k) => (
        <pointLight key={k} position={[x, 2.7, z]} intensity={inside ? insideIntensity(i, 2.7) : i * 0.7} distance={inside ? d * INSIDE.reach : d} decay={inside ? INSIDE.decay : 2} color="#fff1dc" />
      ))}

      <Environment resolution={512} frames={1} background={false}>
        <Lightformer form="rect" intensity={0.45} color="#e7edf4" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[20, 10, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#fff4e4" position={[0, 3.2, 16]} scale={[18, 3, 1]} />
        <Lightformer form="rect" intensity={0.25} color="#c9a27a" position={[-12, 2.4, 0]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
      </Environment>

      <Office />
      <Suspense fallback={null}>
        <Agents />
        <Connections />
        <DustMotes />
        <Npcs />
        <Player />
      </Suspense>
      <CameraDirector />
      {RENDER && <RenderController />}
      {PERF_SHOT && <PerfProbe />}

      <StaticShadows />
      <DebugBridge />
      <EffectComposer multisampling={1}>
        {/* at eye level a 1.1 m occlusion radius turns every corner brown, so inside it is tighter and lighter */}
        <N8AO aoRadius={inside ? INSIDE.ao.radius : 0.7} intensity={inside ? INSIDE.ao.intensity : 1.35} distanceFalloff={0.8} color="#1e242c" quality="high" />
        <Bloom intensity={0.12} luminanceThreshold={0.92} luminanceSmoothing={0.3} mipmapBlur />
        <Noise opacity={0.006} />
        <HueSaturation saturation={-0.04} />
        <BrightnessContrast brightness={0.02} contrast={0.08} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.4} darkness={0.28} />
      </EffectComposer>
    </Canvas>
  );
}
