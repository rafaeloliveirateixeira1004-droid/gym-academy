import { Vector3 } from 'three';
import { Skeleton } from './skeleton';
import { Timeline } from './anim';
import { MUSCLE_GEO, resolvePoint, type MuscleId } from './muscleGeo';
import type { AngleDef, PointRef, TorqueDef, V3 } from './types';

const _a = new Vector3();
const _b = new Vector3();
const _c = new Vector3();

/** Ângulo (graus) no vértice b. */
export function angleAt(skel: Skeleton, def: AngleDef): number {
  skel.point(def.a, _a);
  skel.point(def.b, _b);
  skel.point(def.c, _c);
  const u = _a.sub(_b).normalize();
  const v = _c.sub(_b).normalize();
  const ang = (Math.acos(Math.min(1, Math.max(-1, u.dot(v)))) * 180) / Math.PI;
  return def.kind === 'flexion' ? 180 - ang : ang;
}

export interface MomentInfo {
  joint: Vector3;
  load: Vector3;
  dir: Vector3; // direção da força externa (unitária)
  foot: Vector3; // pé da perpendicular do centro articular até a linha de força
  arm: number; // braço de momento (m)
}

/** Braço de momento externo: distância perpendicular do centro articular à linha de ação da carga. */
export function momentArm(skel: Skeleton, def: TorqueDef, out?: MomentInfo): MomentInfo {
  const o: MomentInfo = out ?? { joint: new Vector3(), load: new Vector3(), dir: new Vector3(), foot: new Vector3(), arm: 0 };
  skel.point(def.joint, o.joint);
  skel.point(def.load, o.load);
  if (def.direction.kind === 'gravity') o.dir.set(0, -1, 0);
  else o.dir.set(...def.direction.pulley).sub(o.load).normalize();
  const jl = _a.copy(o.joint).sub(o.load);
  const t = jl.dot(o.dir);
  o.foot.copy(o.load).addScaledVector(o.dir, t);
  o.arm = o.joint.distanceTo(o.foot);
  return o;
}

export function stripLength(skel: Skeleton, id: MuscleId, side: 'L' | 'R'): number {
  const def = MUSCLE_GEO.find((m) => m.id === id);
  if (!def) return 0;
  let total = 0;
  for (const s of def.strips) {
    let prev: Vector3 | null = null;
    let len = 0;
    for (const pt of s.path) {
      const r = resolvePoint(pt, side);
      const w = skel.boneWorld(r.bone, r.p, new Vector3());
      if (prev) len += prev.distanceTo(w);
      prev = w;
    }
    total += len;
  }
  return total / def.strips.length;
}

export interface Samples {
  n: number;
  t: number[]; // instante de cada amostra (s)
  path: V3[]; // trajetória do ponto de carga
  angles: Record<string, number[]>;
  moment: number[]; // braço de momento (m)
  torque: number[]; // torque relativo (0..1 do pico)
  muscleLen: number[]; // comprimento relativo do músculo-alvo (0 = mais curto, 1 = mais longo)
  muscleLenAbs: number[];
}

export interface SampleOptions {
  pathPoint?: PointRef;
  angles?: AngleDef[];
  torque?: TorqueDef;
  muscle?: { id: MuscleId; side: 'L' | 'R' };
  n?: number;
}

/** Amostra um ciclo completo da animação para gráficos, trajetória e amplitude. */
export function sampleTimeline(tl: Timeline, opts: SampleOptions): Samples {
  const n = opts.n ?? 120;
  const skel = new Skeleton();
  const out: Samples = { n, t: [], path: [], angles: {}, moment: [], torque: [], muscleLen: [], muscleLenAbs: [] };
  for (const a of opts.angles ?? []) out.angles[a.id] = [];
  const tmp = new Vector3();
  for (let i = 0; i < n; i++) {
    const t = (i / n) * tl.duration;
    skel.solve(tl.poseAt(t));
    out.t.push(t);
    if (opts.pathPoint) {
      skel.point(opts.pathPoint, tmp);
      out.path.push([tmp.x, tmp.y, tmp.z]);
    }
    for (const a of opts.angles ?? []) out.angles[a.id].push(angleAt(skel, a));
    if (opts.torque) out.moment.push(momentArm(skel, opts.torque).arm);
    if (opts.muscle) out.muscleLenAbs.push(stripLength(skel, opts.muscle.id, opts.muscle.side));
  }
  if (out.moment.length) {
    const mx = Math.max(...out.moment, 1e-6);
    out.torque = out.moment.map((m) => m / mx);
  }
  if (out.muscleLenAbs.length) {
    const mn = Math.min(...out.muscleLenAbs);
    const mx = Math.max(...out.muscleLenAbs);
    const span = Math.max(mx - mn, 1e-6);
    out.muscleLen = out.muscleLenAbs.map((l) => (l - mn) / span);
  }
  return out;
}
