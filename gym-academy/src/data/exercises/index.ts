import type { Exercise, ExerciseContent } from '../types';
import { MOTIONS } from '../motion';
import { CONTENT } from './content';

/** Junta conteúdo didático e movimento de cada exercício. */
export const EXERCISES: Exercise[] = Object.keys(MOTIONS).map((id) => {
  const c: ExerciseContent = CONTENT[id] ?? stub(id);
  return { ...c, ...MOTIONS[id] };
});

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

function stub(id: string): ExerciseContent {
  return {
    id, name: id, group: 'peitoral', equipment: [], equipmentLabel: '', difficulty: 1, summary: '',
    primary: [], secondary: [], stabilizers: [], joints: [], jointActions: [],
    biomechanics: { overview: '', momentArm: '', resistanceCurve: '', stretch: '' },
    setup: [], steps: [], breathing: '', errors: [], tips: [], variations: [], pros: [], cons: [], safety: [], refs: [],
  };
}
