/**
 * Kit de construção de poses: atalhos para escrever as animações de forma legível.
 */
import { DIM, STAND_Y } from '../engine/skeleton';
import type { ArmPose, LegPose, Pose, TargetSpace, V3 } from '../engine/types';

export { DIM, STAND_Y };

export const fk = (plane: number, elev: number, rot: number, elbow: number, pron = 0, wrist = 0): ArmPose => ({
  mode: 'fk', plane, elev, rot, elbow, pron, wrist,
});

export const ik = (target: V3, pole: V3, space: TargetSpace = 'world', pron = 0): ArmPose => ({
  mode: 'ik', target, pole, space, pron,
});

/** Braços espelhados: o alvo do braço direito tem X invertido. */
export function ikPair(target: V3, pole: V3, space: TargetSpace = 'world', pron = 0): { armL: ArmPose; armR: ArmPose } {
  return {
    armL: ik(target, pole, space, pron),
    armR: ik([-target[0], target[1], target[2]], [-pole[0], pole[1], pole[2]], space, pron),
  };
}

export function fkPair(plane: number, elev: number, rot: number, elbow: number, pron = 0, wrist = 0) {
  return { armL: fk(plane, elev, rot, elbow, pron, wrist), armR: fk(plane, elev, rot, elbow, pron, wrist) };
}

export const legFk = (plane: number, elev: number, rot: number, knee: number, ankle: number): LegPose => ({
  mode: 'fk', plane, elev, rot, knee, ankle,
});

export function legFkPair(plane: number, elev: number, rot: number, knee: number, ankle: number) {
  return { legL: legFk(plane, elev, rot, knee, ankle), legR: legFk(plane, elev, rot, knee, ankle) };
}

/** Pernas por cinemática inversa, espelhadas. `target` é o ponto de contato do pé esquerdo. */
export function legIkPair(
  target: V3,
  pole: V3,
  opts: { contact?: 'ankle' | 'ball' | 'sole'; footPitch?: number; footYaw?: number; footTilt?: number; space?: TargetSpace } = {},
): { legL: LegPose; legR: LegPose } {
  const base = { contact: opts.contact ?? 'ankle', footPitch: opts.footPitch ?? 0, footYaw: opts.footYaw ?? 0, footTilt: opts.footTilt ?? 0, space: opts.space ?? 'world' };
  return {
    legL: { mode: 'ik', target, pole, ...base },
    legR: { mode: 'ik', target: [-target[0], target[1], target[2]], pole: [-pole[0], pole[1], pole[2]], ...base },
  };
}

/** Pose base: em pé, braços ao lado do corpo. */
export function standing(over: Partial<Pose> = {}): Pose {
  return {
    root: [0, STAND_Y - 0.008, 0],
    pelvis: [0, 0, 0],
    lumbar: [0, 0, 0],
    thorax: [0, 0, 0],
    neck: [0, 0, 0],
    scapL: [0, 0],
    scapR: [0, 0],
    ...fkPair(10, 6, 0, 8, 90),
    ...legIkPair([0.12, DIM.ankleH, 0], [0.15, 0, 1], { footYaw: 10 }),
    ...over,
  };
}

/** Funde campos de pose (atalho para variações de keyframes). */
export const P = (base: Pose, over: Partial<Pose>): Pose => ({ ...base, ...over });

export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
