import type { Exercise } from './types';
import type { AnimDef, Pose } from '../engine/types';
import { P, fk, standing } from './poseKit';
import type { MuscleId } from '../engine/muscleGeo';

/** Pose anatômica de referência (palmas à frente, braços levemente afastados) com respiração suave. */
const base: Pose = standing({ armL: fk(18, 22, 0, 10, 0), armR: fk(18, 22, 0, 10, 0) });
const breathIn: Pose = P(base, { thorax: [base.thorax[0] - 2.5, base.thorax[1], base.thorax[2]], armL: fk(18, 24, 0, 12, 0), armR: fk(18, 24, 0, 12, 0) });

export const IDLE_ANIM: AnimDef = {
  keys: [
    { id: 'a', label: 'Posição anatômica', pose: base },
    { id: 'b', label: 'Posição anatômica', pose: breathIn },
  ],
  segments: [
    { from: 'a', to: 'b', dur: 1.8, phase: 'transition', breath: 'natural' },
    { from: 'b', to: 'a', dur: 1.8, phase: 'transition', breath: 'natural' },
  ],
};

/** "Exercício" neutro usado para exibir o boneco parado (atlas e lições). */
export function idleExercise(highlight: MuscleId[] = [], secondary: MuscleId[] = []): Exercise {
  return {
    id: 'idle', name: 'Posição anatômica', group: 'abdomen', equipment: [], equipmentLabel: '', difficulty: 1, summary: '',
    primary: highlight.map((m) => ({ muscle: m, why: '' })),
    secondary: secondary.map((m) => ({ muscle: m, why: '' })),
    stabilizers: [], joints: [], jointActions: [],
    biomechanics: { overview: '', momentArm: '', resistanceCurve: '', stretch: '' },
    setup: [], steps: [], breathing: '', errors: [], tips: [], variations: [], pros: [], cons: [], safety: [], refs: [],
    anim: IDLE_ANIM,
    scene: [],
    camera: { target: [0, 1.0, 0], distance: 3.1, view: 'front' },
    analysis: {},
  };
}
