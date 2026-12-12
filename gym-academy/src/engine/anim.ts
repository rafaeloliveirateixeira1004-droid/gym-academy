import type { AnimDef, ArmPose, Breath, KeyDef, LegPose, Phase, Pose, SegmentDef, V3 } from './types';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function lerpArm(a: ArmPose, b: ArmPose, t: number): ArmPose {
  if (a.mode === 'fk' && b.mode === 'fk') {
    return {
      mode: 'fk',
      plane: lerp(a.plane, b.plane, t),
      elev: lerp(a.elev, b.elev, t),
      rot: lerp(a.rot, b.rot, t),
      elbow: lerp(a.elbow, b.elbow, t),
      pron: lerp(a.pron ?? 0, b.pron ?? 0, t),
      wrist: lerp(a.wrist ?? 0, b.wrist ?? 0, t),
    };
  }
  if (a.mode === 'ik' && b.mode === 'ik') {
    return {
      mode: 'ik',
      target: lerp3(a.target, b.target, t),
      space: a.space,
      pole: lerp3(a.pole, b.pole, t),
      pron: lerp(a.pron ?? 0, b.pron ?? 0, t),
    };
  }
  return t < 0.5 ? a : b;
}

function lerpLeg(a: LegPose, b: LegPose, t: number): LegPose {
  if (a.mode === 'fk' && b.mode === 'fk') {
    return {
      mode: 'fk',
      plane: lerp(a.plane, b.plane, t),
      elev: lerp(a.elev, b.elev, t),
      rot: lerp(a.rot, b.rot, t),
      knee: lerp(a.knee, b.knee, t),
      ankle: lerp(a.ankle, b.ankle, t),
    };
  }
  if (a.mode === 'ik' && b.mode === 'ik') {
    return {
      mode: 'ik',
      target: lerp3(a.target, b.target, t),
      space: a.space,
      pole: lerp3(a.pole, b.pole, t),
      contact: a.contact,
      footPitch: lerp(a.footPitch ?? 0, b.footPitch ?? 0, t),
      footYaw: lerp(a.footYaw ?? 0, b.footYaw ?? 0, t),
      footTilt: lerp(a.footTilt ?? 0, b.footTilt ?? 0, t),
    };
  }
  return t < 0.5 ? a : b;
}

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    root: lerp3(a.root, b.root, t),
    pelvis: lerp3(a.pelvis, b.pelvis, t),
    lumbar: lerp3(a.lumbar, b.lumbar, t),
    thorax: lerp3(a.thorax, b.thorax, t),
    neck: lerp3(a.neck, b.neck, t),
    scapL: [lerp(a.scapL?.[0] ?? 0, b.scapL?.[0] ?? 0, t), lerp(a.scapL?.[1] ?? 0, b.scapL?.[1] ?? 0, t)],
    scapR: [lerp(a.scapR?.[0] ?? 0, b.scapR?.[0] ?? 0, t), lerp(a.scapR?.[1] ?? 0, b.scapR?.[1] ?? 0, t)],
    armL: lerpArm(a.armL, b.armL, t),
    armR: lerpArm(a.armR, b.armR, t),
    legL: lerpLeg(a.legL, b.legL, t),
    legR: lerpLeg(a.legR, b.legR, t),
    balance:
      a.balance && b.balance
        ? { point: a.balance.point, axis: a.balance.axis, target: lerp(a.balance.target, b.balance.target, t) }
        : a.balance ?? b.balance,
    standOn: a.standOn !== undefined && b.standOn !== undefined ? lerp(a.standOn, b.standOn, t) : a.standOn ?? b.standOn,
    support: a.support && b.support
      ? { ...a.support, point: lerp3(a.support.point, b.support.point, t) }
      : a.support ?? b.support,
  };
}

export function ease(kind: SegmentDef['ease'], t: number) {
  switch (kind) {
    case 'linear':
      return t;
    case 'in':
      return 1 - Math.cos((t * Math.PI) / 2);
    case 'out':
      return Math.sin((t * Math.PI) / 2);
    default:
      return 0.5 - 0.5 * Math.cos(Math.PI * t);
  }
}

export interface SegmentInfo {
  index: number;
  start: number;
  end: number;
  phase: Phase;
  breath: Breath;
  note?: string;
  fromLabel: string;
  toLabel: string;
}

/** Animação compilada: resolve a pose em qualquer instante do ciclo. */
export class Timeline {
  readonly duration: number;
  readonly segments: SegmentInfo[];
  private keys: Map<string, KeyDef>;

  constructor(readonly def: AnimDef) {
    this.keys = new Map(def.keys.map((k) => [k.id, k]));
    let t = 0;
    this.segments = def.segments.map((s, index) => {
      const from = this.keys.get(s.from);
      const to = this.keys.get(s.to);
      if (!from || !to) throw new Error(`Segmento com keyframe inexistente: ${s.from} -> ${s.to}`);
      const info: SegmentInfo = {
        index,
        start: t,
        end: t + s.dur,
        phase: s.phase,
        breath: s.breath,
        note: s.note,
        fromLabel: from.label,
        toLabel: to.label,
      };
      t += s.dur;
      return info;
    });
    this.duration = t;
  }

  wrap(t: number) {
    const d = this.duration;
    return ((t % d) + d) % d;
  }

  segmentAt(t: number): SegmentInfo {
    const tt = this.wrap(t);
    for (const s of this.segments) if (tt < s.end) return s;
    return this.segments[this.segments.length - 1];
  }

  poseAt(t: number): Pose {
    const seg = this.segmentAt(t);
    const def = this.def.segments[seg.index];
    const local = (this.wrap(t) - seg.start) / Math.max(1e-6, seg.end - seg.start);
    const a = this.keys.get(def.from)!.pose;
    const b = this.keys.get(def.to)!.pose;
    return lerpPose(a, b, ease(def.ease, Math.min(1, Math.max(0, local))));
  }

  /** Instantes (no ciclo) em que cada keyframe é atingido pela primeira vez. */
  keyTimes(): { id: string; label: string; t: number }[] {
    const seen = new Set<string>();
    const out: { id: string; label: string; t: number }[] = [];
    this.def.segments.forEach((s, i) => {
      const seg = this.segments[i];
      if (!seen.has(s.from)) {
        seen.add(s.from);
        out.push({ id: s.from, label: this.keys.get(s.from)!.label, t: seg.start });
      }
      if (!seen.has(s.to)) {
        seen.add(s.to);
        out.push({ id: s.to, label: this.keys.get(s.to)!.label, t: seg.end });
      }
    });
    return out;
  }
}

/** Aplica modificações (por keyframe) para gerar uma variante — usado nas demonstrações de erro. */
export function modifyAnim(
  def: AnimDef,
  keyMods: Record<string, (p: Pose) => Pose>,
  segMods?: Record<number, Partial<SegmentDef>>,
): AnimDef {
  return {
    keys: def.keys.map((k) => (keyMods[k.id] ? { ...k, pose: keyMods[k.id](structuredClonePose(k.pose)) } : k)),
    segments: def.segments.map((s, i) => (segMods?.[i] ? { ...s, ...segMods[i] } : s)),
  };
}

export function structuredClonePose(p: Pose): Pose {
  return JSON.parse(JSON.stringify(p));
}
