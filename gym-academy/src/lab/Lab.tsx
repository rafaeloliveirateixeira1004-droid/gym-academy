import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera } from 'three';
import { ExercisePlayer } from '../engine/player';
import { modifyAnim } from '../engine/anim';
import { PlayerCtx } from '../three/PlayerContext';
import { Mannequin } from '../three/Mannequin';
import { SceneProps } from '../three/props/SceneProps';
import { Lighting, StageRoom } from '../three/Environment';
import { viewPosition, type ViewName } from '../three/CameraRig';
import { rolesOf } from '../three/ExerciseStage';
import { EXERCISES } from '../data/exercises';

/**
 * Página de laboratório (uso no desenvolvimento): renderiza uma "folha de contato"
 * com o exercício em vários instantes e ângulos numa única imagem, para revisão visual.
 * Abrir com ?lab=<id>&views=side,front&cols=4[&fault=<id>]
 */
export function Lab() {
  const q = new URLSearchParams(location.search);
  const id = q.get('lab')!;
  const ex = EXERCISES.find((e) => e.id === id);
  if (!ex) return <div style={{ color: 'white' }}>exercício não encontrado: {id}</div>;
  const views = (q.get('views') ?? 'side,front').split(',') as ViewName[];
  const cols = Number(q.get('cols') ?? 4);
  const fault = q.get('fault');
  const W = Number(q.get('w') ?? 1600);
  const H = Number(q.get('h') ?? 900);
  return (
    <div style={{ width: W, height: H }}>
      <LabCanvas exId={id} views={views} cols={cols} fault={fault} />
    </div>
  );
}

function LabCanvas({ exId, views, cols, fault }: { exId: string; views: ViewName[]; cols: number; fault: string | null }) {
  const ex = EXERCISES.find((e) => e.id === exId)!;
  const player = useMemo(() => {
    let anim = ex.anim;
    const f = fault ? ex.faults?.find((x) => x.id === fault) : null;
    if (f) anim = modifyAnim(ex.anim, f.keys, f.segs);
    const p = new ExercisePlayer(anim, f ? ex.anim : null);
    p.playing = false;
    return p;
  }, [ex, fault]);
  const times = useMemo(() => {
    const d = player.tl.duration;
    return Array.from({ length: cols }, (_, i) => (i / cols) * d);
  }, [player, cols]);
  return (
    <Canvas shadows dpr={1} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <color attach="background" args={['#15171b']} />
      <PlayerCtx.Provider value={player}>
        <Lighting />
        <StageRoom />
        <Mannequin roles={rolesOf(ex)} />
        {fault && <Mannequin ghost />}
        <SceneProps props={ex.scene} />
        <Sheet player={player} times={times} views={views} cols={cols} />
      </PlayerCtx.Provider>
    </Canvas>
  );
}

function Sheet({ player, times, views, cols }: { player: ExercisePlayer; times: number[]; views: ViewName[]; cols: number }) {
  const frames = useRef(0);
  const cam = useMemo(() => new PerspectiveCamera(34, 1, 0.05, 60), []);
  const ex = useMemo(() => EXERCISES.find((e) => e.id === new URLSearchParams(location.search).get('lab'))!, []);
  useFrame(({ gl, scene, size }) => {
    const rows = views.length;
    const cw = Math.floor(size.width / cols);
    const ch = Math.floor(size.height / rows);
    cam.aspect = cw / ch;
    cam.updateProjectionMatrix();
    gl.setScissorTest(true);
    views.forEach((v, r) => {
      times.forEach((t, c) => {
        player.setTime(t);
        const pos = viewPosition(v, ex.camera.target, ex.camera.distance * 0.92, ex.camera.sideSign ?? 1, ex.camera.height ?? 0);
        cam.position.copy(pos);
        cam.lookAt(...ex.camera.target);
        const x = c * cw;
        const y = (rows - 1 - r) * ch;
        gl.setViewport(x, y, cw, ch);
        gl.setScissor(x, y, cw, ch);
        gl.render(scene, cam);
      });
    });
    gl.setScissorTest(false);
    frames.current++;
    if (frames.current > 3) (window as any).__ready = true;
  }, 1);
  return null;
}
