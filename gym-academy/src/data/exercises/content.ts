import type { ExerciseContent } from '../types';
import { PEITORAL } from './peitoral';
import { COSTAS } from './costas';
import { OMBROS } from './ombros';
import { BICEPS, TRICEPS } from './bracos';
import { QUADRICEPS, POSTERIOR, PANTURRILHAS, ABDOMEN } from './pernas';

const ALL: ExerciseContent[] = [
  ...PEITORAL, ...COSTAS, ...OMBROS, ...BICEPS, ...TRICEPS,
  ...QUADRICEPS, ...POSTERIOR, ...PANTURRILHAS, ...ABDOMEN,
];

export const CONTENT: Record<string, ExerciseContent> = Object.fromEntries(ALL.map((c) => [c.id, c]));
