import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Euler, MeshStandardMaterial, Vector3, Quaternion } from 'three';
import type { OrbitControls as OrbitImpl } from 'three-stdlib';
import { ArrowLeft, ArrowRight, BookOpen, Map as MapIcon, Maximize, Play, X } from 'lucide-react';
import { EXERCISE_BY_ID } from '../data/exercises';
import { MUSCLE_BY_ID } from '../data/muscles';
import { ExercisePlayer } from '../engine/player';
import { PlayerCtx } from '../three/PlayerContext';
import { Mannequin } from '../three/Mannequin';
import { SceneProps } from '../three/props/SceneProps';
import { Lighting, makeFloorTexture, makeWallTexture } from '../three/Environment';
import { rolesOf } from '../three/ExerciseStage';
import { STATIONS, type StationDef } from '../game/stations';
import { useGame } from '../app/store';
import { hrefOf } from '../app/route';
import { Difficulty } from '../ui/Difficulty';

const ROOM_W = 24;
const ROOM_D = 23;
const OVERVIEW_POS = new Vector3(0, 13.5, 19);
const OVERVIEW_TGT = new Vector3(0, 0, 0.6);

const azOf = (view: string, s: number) => (view === 'front' ? 0 : view === 'side' ? (Math.PI / 2) * s : view === 'diag' ? (Math.PI / 4) * s : view === 'back' ? Math.PI : 0);

/** giro de cada estação para que, vista do alto e de frente, apareça em 3/4 */
function stationYaw(st: StationDef) {
  const cam = EXERCISE_BY_ID[st.exercises[0]].camera;
  const s = cam.sideSign ?? 1;
  const v = cam.view ?? 'side';
  const az = v === 'side' ? (Math.PI / 4) * s : v === 'back' ? Math.PI - Math.PI / 6 : azOf(v, s);
  return -az;
}

function GymRoom() {
  const floor = useMemo(() => {
    const t = makeFloorTexture();
    t.repeat.set(ROOM_W / 2, ROOM_D / 2);
    return new MeshStandardMaterial({ map: t, roughness: 0.93 });
  }, []);
  const wall = useMemo(() => {
    const t = makeWallTexture();
    t.repeat.set(ROOM_W / 8, 1);
    return new MeshStandardMaterial({ map: t, roughness: 0.85 });
  }, []);
  const mirror = useMemo(() => new MeshStandardMaterial({ color: '#9aa6b5', metalness: 1, roughness: 0.08, envMapIntensity: 1.4 }), []);
  const pad = useMemo(() => new MeshStandardMaterial({ color: '#16191d', roughness: 0.95 }), []);
  const line = useMemo(() => new MeshStandardMaterial({ color: '#f0b40c', roughness: 0.6, emissive: '#3a2a00' }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={floor}>
        <planeGeometry args={[ROOM_W, ROOM_D]} />
      </mesh>
      {STATIONS.map((s) => (
        <group key={s.id} position={[s.pos[0], 0.004, s.pos[1]]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={pad}>
            <planeGeometry args={[4.6, 4.1]} />
          </mesh>
          {[[0, 2.05, 4.6, 0.05], [0, -2.05, 4.6, 0.05], [2.3, 0, 0.05, 4.1], [-2.3, 0, 0.05, 4.1]].map(([x, z, w, d], i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.002, z]} material={line}>
              <planeGeometry args={[w, d]} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 2.5, -ROOM_D / 2]} material={wall} receiveShadow>
        <planeGeometry args={[ROOM_W, 5]} />
      </mesh>
      <mesh position={[-ROOM_W / 2, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} material={wall}>
        <planeGeometry args={[ROOM_D, 5]} />
      </mesh>
      <mesh position={[ROOM_W / 2, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]} material={wall}>
        <planeGeometry args={[ROOM_D, 5]} />
      </mesh>
      {[-7, 0, 7].map((x) => (
        <mesh key={x} position={[x, 1.55, -ROOM_D / 2 + 0.03]} material={mirror}>
          <planeGeometry args={[5.6, 1.9]} />
        </mesh>
      ))}
    </group>
  );
}

function Station({ st, active, exId, onPick, players }: {
  st: StationDef;
  active: boolean;
  exId: string;
  onPick: () => void;
  players: Map<string, ExercisePlayer>;
}) {
  const ex = EXERCISE_BY_ID[exId];
  const player = useMemo(() => {
    const p = new ExercisePlayer(ex.anim);
    p.time = Math.random() * p.tl.duration;
    p.speed = 0.9 + Math.random() * 0.2;
    return p;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    player.setAnim(ex.anim);
  }, [player, ex]);
  useEffect(() => {
    players.set(st.id, player);
    return () => {
      players.delete(st.id);
    };
  }, [players, st.id, player]);
  const roles = useMemo(() => rolesOf(ex), [ex]);
  return (
    <group position={[st.pos[0], 0, st.pos[1]]} rotation={[0, stationYaw(st), 0]}>
      <PlayerCtx.Provider value={player}>
        <group onClick={(e) => { e.stopPropagation(); onPick(); }}>
          {active ? <Mannequin roles={roles} /> : <Mannequin simple />}
          <SceneProps props={ex.scene} />
        </group>
      </PlayerCtx.Provider>
    </group>
  );
}

const _p = new Vector3();
/** Projeta a posição de cada estação na tela e move as etiquetas HTML (fora do canvas). */
function PinProjector({ pins }: { pins: React.MutableRefObject<Record<string, HTMLButtonElement | null>> }) {
  const { camera, size } = useThree();
  useFrame(() => {
    for (const st of STATIONS) {
      const el = pins.current[st.id];
      if (!el) continue;
      _p.set(st.pos[0], 2.6, st.pos[1]).project(camera);
      const vis = _p.z < 1 && Math.abs(_p.x) < 1.1 && Math.abs(_p.y) < 1.1;
      el.style.visibility = vis ? 'visible' : 'hidden';
      el.style.transform = `translate(-50%, -50%) translate(${((_p.x + 1) / 2) * size.width}px, ${((1 - _p.y) / 2) * size.height}px)`;
    }
  });
  return null;
}

function Ticker({ players }: { players: Map<string, ExercisePlayer> }) {
  useFrame((_, dt) => {
    for (const p of players.values()) p.tick(dt);
  });
  return null;
}

function GymCamera({ focus, exId }: { focus: StationDef | null; exId: string | null }) {
  const controls = useRef<OrbitImpl>(null);
  const { camera } = useThree();
  const goal = useRef<{ pos: Vector3; tgt: Vector3 } | null>(null);
  const first = useRef(true);
  useEffect(() => {
    let pos: Vector3;
    let tgt: Vector3;
    if (!focus || !exId) {
      pos = OVERVIEW_POS.clone();
      tgt = OVERVIEW_TGT.clone();
    } else {
      const c = EXERCISE_BY_ID[exId].camera;
      const q = new Quaternion().setFromEuler(new Euler(0, stationYaw(focus), 0));
      const base = new Vector3(focus.pos[0], 0, focus.pos[1]);
      tgt = base.clone().add(new Vector3(...c.target).applyQuaternion(q));
      const k = Math.max(1, c.distance / 3);
      pos = tgt.clone().add(new Vector3(0.8 * k, 1.7 * k, 2.9 * k));
    }
    if (first.current) {
      camera.position.copy(pos);
      controls.current?.target.copy(tgt);
      first.current = false;
    } else goal.current = { pos, tgt };
  }, [focus, exId, camera]);
  useFrame(() => {
    const g = goal.current;
    const c = controls.current;
    if (!g || !c) return;
    camera.position.lerp(g.pos, 0.07);
    c.target.lerp(g.tgt, 0.07);
    c.update();
    if (camera.position.distanceTo(g.pos) < 0.02) goal.current = null;
  });
  return (
    <OrbitControls
      ref={controls as never}
      makeDefault
      enableDamping
      dampingFactor={0.1}
      minDistance={2}
      maxDistance={30}
      maxPolarAngle={Math.PI * 0.47}
      onStart={() => { goal.current = null; }}
    />
  );
}

export function GymSim() {
  const [focusId, setFocusId] = useState<string | null>(null);
  const [active, setActive] = useState<Record<string, string>>(() => Object.fromEntries(STATIONS.map((s) => [s.id, s.exercises[0]])));
  const players = useMemo(() => new Map<string, ExercisePlayer>(), []);
  const pins = useRef<Record<string, HTMLButtonElement | null>>({});
  const markStation = useGame((s) => s.markStation);
  const visited = useGame((s) => s.stations);
  const focus = STATIONS.find((s) => s.id === focusId) ?? null;
  const idx = focus ? STATIONS.indexOf(focus) : -1;

  const pick = (id: string) => {
    setFocusId(id);
    markStation(id);
  };
  const step = (d: 1 | -1) => {
    const n = STATIONS[(idx + d + STATIONS.length) % STATIONS.length];
    pick(n.id);
  };

  return (
    <div className="gym">
      <div className="gym-canvas">
        <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 40, near: 0.1, far: 90, position: OVERVIEW_POS.toArray() }} onPointerMissed={() => undefined}>
          <color attach="background" args={['#101215']} />
          <fog attach="fog" args={['#101215', 22, 48]} />
          <Lighting size={14} />
          <GymRoom />
          <Ticker players={players} />
          <Suspense fallback={null}>
            {STATIONS.map((s) => (
              <Station key={s.id} st={s} active={s.id === focusId} exId={active[s.id]} onPick={() => pick(s.id)} players={players} />
            ))}
          </Suspense>
          <GymCamera focus={focus} exId={focus ? active[focus.id] : null} />
          <PinProjector pins={pins} />
        </Canvas>
        <div className="gym-pins">
          {STATIONS.map((s) => (
            <button
              key={s.id}
              ref={(el) => { pins.current[s.id] = el; }}
              className={`gym-pin ${s.id === focusId ? 'on' : ''} ${focusId && s.id !== focusId ? 'dim' : ''}`}
              onClick={() => pick(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div className="gym-hud">
          <span className="eyebrow">Academia 3D</span>
          <b>{focus ? focus.name : 'Escolha um aparelho'}</b>
          <small>{visited.length}/{STATIONS.length} estações visitadas · arraste para girar, role para aproximar</small>
        </div>
        <div className="gym-nav">
          <button className="icon-btn" onClick={() => step(-1)} aria-label="Estação anterior"><ArrowLeft size={16} /></button>
          <button className="btn btn-sm" onClick={() => setFocusId(null)}><MapIcon size={14} /> Visão geral</button>
          <button className="icon-btn" onClick={() => step(1)} aria-label="Próxima estação"><ArrowRight size={16} /></button>
        </div>
      </div>

      <aside className={`gym-panel ${focus ? 'open' : ''}`}>
        {focus ? (
          <>
            <button className="icon-btn gym-close" onClick={() => setFocusId(null)} aria-label="Fechar"><X size={16} /></button>
            <span className="eyebrow">Estação {idx + 1} de {STATIONS.length}</span>
            <h2 className="gym-title">{focus.name}</h2>
            <p>{focus.desc}</p>
            <p className="muted small"><b>Ajuste:</b> {focus.adjust}</p>
            <h3 className="h-sec">O que treinar aqui</h3>
            <ul className="gym-ex">
              {focus.exercises.map((id) => {
                const e = EXERCISE_BY_ID[id];
                const on = active[focus.id] === id;
                return (
                  <li key={id} className={on ? 'on' : ''}>
                    <button className="gym-ex-main" onClick={() => setActive({ ...active, [focus.id]: id })}>
                      <span>
                        <b>{e.name}</b>
                        <small>{e.primary.map((m) => MUSCLE_BY_ID[m.muscle]?.short).join(' · ')}</small>
                      </span>
                      {on ? <span className="chip chip-ok">Em demonstração</span> : <Play size={16} />}
                    </button>
                    <div className="gym-ex-foot">
                      <Difficulty value={e.difficulty} />
                      <a className="link" href={hrefOf.ex(id)}><BookOpen size={13} /> Aprender</a>
                    </div>
                  </li>
                );
              })}
            </ul>
            <a className="btn btn-primary" href={hrefOf.ex(active[focus.id])}><Maximize size={15} /> Abrir demonstração completa</a>
          </>
        ) : (
          <>
            <span className="eyebrow">Como explorar</span>
            <h2 className="gym-title">Bem-vindo à academia</h2>
            <p>Clique num aparelho (ou no nome dele) para ver o que dá para treinar ali. Cada estação tem alguém treinando — ao selecionar, os músculos aparecem destacados.</p>
            <ul className="gym-list">
              {STATIONS.map((s, i) => (
                <li key={s.id}>
                  <button onClick={() => pick(s.id)} className={visited.includes(s.id) ? 'seen' : ''}>
                    <span className="gym-n">{i + 1}</span> {s.name}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  );
}
