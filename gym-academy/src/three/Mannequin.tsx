import { useMemo, useRef } from 'react';
import {
  CapsuleGeometry, Color, CylinderGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { useFrame } from '@react-three/fiber';
import { BONE_NAMES, DIM, type BoneName, type Skeleton } from '../engine/skeleton';
import { MUSCLE_GEO, resolveAxis, resolveBone, resolvePoint, type MuscleId } from '../engine/muscleGeo';
import { MuscleTubeGeometry } from './MuscleTube';
import { C3, mats } from './materials';
import { usePlayer, useRigUpdate } from './PlayerContext';

export type Role = 'primary' | 'secondary' | 'stabilizer';

interface Part {
  geo: () => import('three').BufferGeometry;
  pos: [number, number, number];
  rot?: [number, number, number];
  scale?: [number, number, number];
  mat?: 'skin' | 'joint' | 'shoe' | 'sole' | 'eye';
}

// geometrias compartilhadas
const G = {
  sphere: new SphereGeometry(1, 24, 18),
  sphereLo: new SphereGeometry(1, 16, 12),
  upperArm: new CapsuleGeometry(0.04, DIM.upperArm - 0.06, 6, 14),
  forearm: new CylinderGeometry(0.034, 0.025, DIM.forearm, 14, 1),
  thigh: new CylinderGeometry(0.068, 0.046, DIM.thigh, 18, 1),
  shin: new CylinderGeometry(0.045, 0.032, DIM.shin, 16, 1),
  neck: new CylinderGeometry(0.05, 0.056, 0.13, 14, 1),
  hand: new RoundedBoxGeometry(0.082, 0.1, 0.042, 3, 0.018),
  thumb: new CapsuleGeometry(0.012, 0.035, 4, 8),
  shoe: new RoundedBoxGeometry(0.095, 0.075, 0.27, 3, 0.03),
  sole: new RoundedBoxGeometry(0.1, 0.02, 0.275, 2, 0.008),
  visor: new CylinderGeometry(1, 1, 1, 28, 1, true, -1.35, 2.7),
};

const BODY: Partial<Record<BoneName | 'side', Part[]>> = {
  pelvis: [
    { geo: () => G.sphere, pos: [0, -0.01, -0.005], scale: [0.155, 0.115, 0.115] },
    { geo: () => G.sphere, pos: [0, -0.07, 0.02], scale: [0.12, 0.07, 0.08] },
  ],
  lumbar: [{ geo: () => G.sphere, pos: [0, 0.075, 0.015], scale: [0.135, 0.12, 0.1] }],
  thorax: [
    { geo: () => G.sphere, pos: [0, 0.15, 0.0], scale: [0.158, 0.185, 0.112] },
    { geo: () => G.sphere, pos: [0, 0.255, -0.01], scale: [0.17, 0.07, 0.1] },
  ],
  neck: [{ geo: () => G.neck, pos: [0, 0.04, 0.0] }],
  head: [
    { geo: () => G.sphere, pos: [0, 0.105, 0.012], scale: [0.092, 0.115, 0.104] },
    { geo: () => G.sphere, pos: [0, 0.045, 0.05], scale: [0.06, 0.05, 0.06] },
    // viseira escura: deixa claro para onde o rosto aponta
    { geo: () => G.visor, pos: [0, 0.118, 0.014], scale: [0.0965, 0.032, 0.109], mat: 'eye' },
    { geo: () => G.sphereLo, pos: [0, 0.088, 0.112], scale: [0.013, 0.024, 0.016] },
    { geo: () => G.sphereLo, pos: [0.092, 0.105, 0.0], scale: [0.012, 0.024, 0.016] },
    { geo: () => G.sphereLo, pos: [-0.092, 0.105, 0.0], scale: [0.012, 0.024, 0.016] },
  ],
};

function limbParts(side: 1 | -1): Partial<Record<string, Part[]>> {
  return {
    scap: [{ geo: () => G.sphere, pos: [side * 0.012, 0.012, 0], scale: [0.05, 0.05, 0.05], mat: 'skin' }],
    upperArm: [{ geo: () => G.upperArm, pos: [0, -DIM.upperArm / 2, 0] }],
    forearm: [
      { geo: () => G.sphere, pos: [0, 0, 0], scale: [0.036, 0.036, 0.036], mat: 'joint' },
      { geo: () => G.forearm, pos: [0, -DIM.forearm / 2, 0] },
    ],
    hand: [
      { geo: () => G.sphere, pos: [0, 0, 0], scale: [0.026, 0.024, 0.02], mat: 'joint' },
      { geo: () => G.hand, pos: [0, -0.06, 0.0] },
      { geo: () => G.thumb, pos: [side * 0.035, -0.05, 0.022], rot: [0.5, 0, side * 0.5] },
    ],
    thigh: [
      { geo: () => G.sphere, pos: [0, 0, 0], scale: [0.068, 0.068, 0.068], mat: 'joint' },
      { geo: () => G.thigh, pos: [0, -DIM.thigh / 2, 0] },
    ],
    shin: [
      { geo: () => G.sphere, pos: [0, 0, 0.0], scale: [0.05, 0.05, 0.05], mat: 'joint' },
      { geo: () => G.shin, pos: [0, -DIM.shin / 2, 0] },
    ],
    foot: [
      { geo: () => G.sphere, pos: [0, 0, 0], scale: [0.036, 0.036, 0.036], mat: 'joint' },
      { geo: () => G.shoe, pos: [0, -0.035, 0.065], mat: 'shoe' },
      { geo: () => G.sole, pos: [0, -DIM.ankleH + 0.01, 0.065], mat: 'sole' },
    ],
  };
}

interface StripInst {
  id: MuscleId;
  side: 'L' | 'R';
  geo: MuscleTubeGeometry;
  pts: { bone: BoneName; p: Vector3 }[];
  r: number;
  flat: number;
  belly: number;
  normal?: { bone: BoneName; axis: Vector3 };
}

const _v = new Vector3();
const _q = new Quaternion();
const _m = new Matrix4();

export interface MannequinProps {
  ghost?: boolean;
  roles?: Partial<Record<MuscleId, Role>>;
  focus?: MuscleId | null;
  plain?: boolean;
  /** sem músculos (mais leve; usado nos figurantes da academia) */
  simple?: boolean;
  onMuscleClick?: (id: MuscleId) => void;
  onMuscleHover?: (id: MuscleId | null) => void;
}

export function Mannequin({ ghost = false, roles = {}, focus = null, plain = false, simple = false, onMuscleClick, onMuscleHover }: MannequinProps) {
  const player = usePlayer();
  const groups = useRef<Partial<Record<BoneName, Group>>>({});
  const skel = (): Skeleton => (ghost ? player.ghostSkel : player.skel);

  const strips = useMemo<StripInst[]>(() => {
    if (ghost || simple) return [];
    const out: StripInst[] = [];
    for (const m of MUSCLE_GEO) {
      for (const side of ['L', 'R'] as const) {
        for (const s of m.strips) {
          out.push({
            id: m.id,
            side,
            geo: new MuscleTubeGeometry(),
            pts: s.path.map((pt) => {
              const r = resolvePoint(pt, side);
              return { bone: r.bone, p: new Vector3(...r.p) };
            }),
            r: s.r,
            flat: s.flat ?? 1,
            belly: s.belly ?? 0.5,
            normal: s.normal
              ? { bone: resolveBone(s.normal.bone, side), axis: new Vector3(...resolveAxis(s.normal.axis, side)).normalize() }
              : undefined,
          });
        }
      }
    }
    return out;
  }, [ghost, simple]);

  // materiais por músculo (compartilhados entre faixas e lados)
  const muscleMats = useMemo(() => {
    const out = {} as Record<MuscleId, MeshStandardMaterial>;
    for (const m of MUSCLE_GEO) {
      out[m.id] = new MeshStandardMaterial({ color: C3.muscleRest, roughness: 0.5, metalness: 0.02 });
    }
    return out;
  }, []);

  // comprimentos de repouso: calculados uma vez na pose atual
  const pointsBuf = useMemo(() => strips.map((s) => s.pts.map(() => new Vector3())), [strips]);

  useRigUpdate(() => {
    const sk = skel();
    for (const name of BONE_NAMES) {
      const g = groups.current[name];
      if (!g) continue;
      g.matrix.copy(sk.bones[name].matrixWorld);
      g.matrixWorldNeedsUpdate = true;
    }
    const nrm = new Vector3();
    strips.forEach((s, i) => {
      const buf = pointsBuf[i];
      s.pts.forEach((pt, k) => sk.boneWorld(pt.bone, pt.p, buf[k]));
      if (s.normal) {
        sk.bones[s.normal.bone].matrixWorld.decompose(_v, _q, _v);
        nrm.copy(s.normal.axis).applyQuaternion(_q);
      } else {
        // sem normal definida: usa a direção "para fora" a partir do eixo do osso de origem
        sk.bones[s.pts[0].bone].matrixWorld.decompose(_v, _q, _v);
        nrm.set(0, 0, 1).applyQuaternion(_q);
      }
      s.geo.update(buf, s.r, s.flat, nrm, s.belly);
    });
  }, [ghost, strips]);

  // brilho dos músculos conforme a fase do movimento
  const phaseRef = useRef(0);
  useFrame((state) => {
    if (ghost || simple) return;
    const seg = player.tl.segmentAt(player.time);
    const target =
      seg.phase === 'concentric' ? 1 : seg.phase === 'eccentric' ? 0.82 : seg.phase === 'isometric' ? 0.7 : 0.45;
    phaseRef.current += (target - phaseRef.current) * 0.12;
    const pulse = 0.88 + 0.12 * Math.sin(state.clock.elapsedTime * (seg.phase === 'concentric' ? 7 : 3));
    for (const m of MUSCLE_GEO) {
      const mat = muscleMats[m.id];
      const role = plain ? undefined : roles[m.id];
      const isFocus = focus === m.id;
      let col = C3.muscleRest;
      let emi = 0;
      if (role === 'primary') {
        col = C3.primary;
        emi = 0.55 * phaseRef.current * pulse;
      } else if (role === 'secondary') {
        col = C3.secondary;
        emi = 0.38 * phaseRef.current * pulse;
      } else if (role === 'stabilizer') {
        col = C3.stabilizer;
        emi = 0.3 * phaseRef.current;
      }
      if (isFocus) {
        col = role ? col : '#ffffff';
        emi = 0.6 + 0.35 * Math.sin(state.clock.elapsedTime * 6);
      }
      if (plain) {
        col = C3.skin;
        emi = 0;
      }
      mat.color.set(col);
      if (role || isFocus) mat.emissive.set(col);
      else mat.emissive.setRGB(0, 0, 0);
      mat.emissiveIntensity = emi;
      if (!role && !isFocus && !plain) mat.color.lerp(_restMix.set(C3.skin), focus ? 0.55 : 0.12);
    }
  });

  const bodyMat = (k?: Part['mat']) => (ghost ? mats.ghost : mats[k ?? 'skin']);

  const renderParts = (name: BoneName, parts: Part[] | undefined) =>
    parts?.map((p, i) => (
      <mesh
        key={`${name}-${i}`}
        geometry={p.geo()}
        material={bodyMat(p.mat)}
        position={p.pos}
        rotation={p.rot ?? [0, 0, 0]}
        scale={p.scale ?? [1, 1, 1]}
        castShadow={!ghost}
        receiveShadow={!ghost}
      />
    ));

  const L = limbParts(1);
  const R = limbParts(-1);

  return (
    <group>
      {BONE_NAMES.map((name) => {
        const sided = name.endsWith('L') || name.endsWith('R');
        const base = sided ? name.slice(0, -1) : name;
        const parts = sided ? (name.endsWith('L') ? L : R)[base] : BODY[name];
        return (
          <group key={name} ref={(g) => { if (g) groups.current[name] = g; }} matrixAutoUpdate={false}>
            {renderParts(name, parts)}
          </group>
        );
      })}
      {!ghost && !simple &&
        strips.map((s, i) => (
          <mesh
            key={i}
            geometry={s.geo}
            material={muscleMats[s.id]}
            castShadow
            userData={{ muscleId: s.id }}
            onClick={onMuscleClick ? (e) => { e.stopPropagation(); onMuscleClick(s.id); } : undefined}
            onPointerOver={onMuscleHover ? (e) => { e.stopPropagation(); onMuscleHover(s.id); } : undefined}
            onPointerOut={onMuscleHover ? () => onMuscleHover(null) : undefined}
          />
        ))}
    </group>
  );
}

const _restMix = new Color();
void _m;
export type { Mesh };
