import type { ExerciseMotion } from '../types';
import { DIM, P, ikPair, legFkPair, legIkPair, standing } from '../poseKit';
import { seated } from './peitoral';
import type { Pose } from '../../engine/types';

const MIDFOOT = 0.06;
const kneeAngleL = { id: 'knee', label: 'Flexão do joelho', a: 'hipL' as const, b: 'kneeL' as const, c: 'ankleL' as const, kind: 'flexion' as const };
const hipAngleL = { id: 'hip', label: 'Flexão do quadril', a: 'shoulderL' as const, b: 'hipL' as const, c: 'kneeL' as const, kind: 'flexion' as const };

/* ================================================================ MESA FLEXORA (deitado) */

const MF_PAD: [number, number, number] = [0, 0.78, 0];
const mfBase: Pose = {
  root: [0, 0.9, 0.04],
  pelvis: [74, 180, 0],
  lumbar: [4, 0, 0],
  thorax: [10, 0, 0],
  neck: [-24, 0, 0],
  scapL: [0, 0.2],
  scapR: [0, 0.2],
  support: { point: MF_PAD, contact: 'front' },
  ...ikPair([0.21, 0.72, -0.98], [0.6, -1, 0.3], 'world', 90),
  ...legFkPair(4, 10, 0, 10, 5),
};
const mfStart = P(mfBase, legFkPair(4, 10, 0, 8, 5));
const mfTop = P(mfBase, legFkPair(4, 10, 0, 118, 5));

export const mesaFlexora: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'start', label: 'Posição inicial (joelhos quase estendidos)', pose: mfStart },
      { id: 'top', label: 'Posição final (calcanhares próximos aos glúteos)', pose: mfTop },
    ],
    segments: [
      { from: 'start', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Flexione os joelhos sem tirar o quadril do apoio.' },
      { from: 'top', to: 'top', dur: 0.35, phase: 'isometric', breath: 'hold', note: 'Segure a contração dos posteriores.' },
      { from: 'top', to: 'start', dur: 2.0, phase: 'eccentric', breath: 'inspire', note: 'Estenda os joelhos devagar até quase o final.' },
      { from: 'start', to: 'start', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Quadril colado no banco.' },
    ],
  },
  scene: [{ kind: 'legCurlLying', pos: MF_PAD }],
  camera: { target: [0, 0.85, 0.1], distance: 3.2, view: 'side', sideSign: 1 },
  analysis: {
    path: 'shinBackL',
    pathLabel: 'rolo',
    angles: [kneeAngleL],
    muscle: { id: 'isquiotibiais', side: 'L' },
  },
};

/* ================================================================ CADEIRA FLEXORA (sentado) */

const CF_SEAT = 0.55;
const cfBase: Pose = seated(
  {
    root: [0, CF_SEAT + 0.115, -0.2],
    pelvis: [-8, 0, 0],
    lumbar: [-2, 0, 0],
    ...ikPair([0.27, CF_SEAT + 0.04, -0.02], [0.6, -0.2, -1], 'world', 90),
  },
  CF_SEAT,
  -0.2,
);
const cfStart = P(cfBase, legFkPair(4, 84, 0, 8, 6));
const cfEnd = P(cfBase, legFkPair(4, 84, 0, 112, 6));

export const cadeiraFlexora: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'start', label: 'Posição inicial (joelhos estendidos, quadril flexionado)', pose: cfStart },
      { id: 'end', label: 'Posição final (calcanhares sob o assento)', pose: cfEnd },
    ],
    segments: [
      { from: 'start', to: 'end', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Puxe o rolo para baixo e para trás flexionando os joelhos.' },
      { from: 'end', to: 'end', dur: 0.35, phase: 'isometric', breath: 'hold', note: 'Coxas presas pelo apoio, quadril parado.' },
      { from: 'end', to: 'start', dur: 2.0, phase: 'eccentric', breath: 'inspire', note: 'Volte devagar — com o quadril flexionado, os isquiotibiais ficam mais alongados.' },
      { from: 'start', to: 'start', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Sem deixar a pilha bater.' },
    ],
  },
  scene: [{ kind: 'legCurlSeated', pos: [0, CF_SEAT, -0.08] }],
  camera: { target: [0, 0.75, 0.05], distance: 2.8, view: 'side', sideSign: 1 },
  analysis: {
    path: 'shinBackL',
    pathLabel: 'rolo',
    angles: [kneeAngleL],
    muscle: { id: 'isquiotibiais', side: 'L' },
  },
};

/* ================================================================ STIFF */

const stTop = standing({
  root: [0, 0.98, 0],
  pelvis: [2, 0, 0],
  lumbar: [-3, 0, 0],
  thorax: [0, 0, 0],
  scapL: [0, -0.4],
  scapR: [0, -0.4],
  ...ikPair([0.03, -0.61, 0.02], [0.4, 0, -1], 'shoulder', 180),
  ...legIkPair([0.12, DIM.ankleH, 0], [0.15, 0, 1], { footYaw: 6 }),
  balance: { point: 'shoulders', target: MIDFOOT },
});
const stBottom = P(stTop, {
  root: [0, 0.92, 0],
  pelvis: [76, 0, 0],
  lumbar: [4, 0, 0],
  thorax: [4, 0, 0],
  neck: [-24, 0, 0],
  scapL: [0, 0.4],
  scapR: [0, 0.4],
  balance: { point: 'shoulders', target: MIDFOOT + 0.02 },
});

export const stiff: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (em pé, barra junto às coxas)', pose: stTop },
      { id: 'bottom', label: 'Amplitude máxima (tronco inclinado, joelhos quase estendidos)', pose: stBottom },
    ],
    segments: [
      { from: 'top', to: 'top', dur: 0.5, phase: 'transition', breath: 'inspire', note: 'Inspire e firme o abdômen.' },
      { from: 'top', to: 'bottom', dur: 2.2, phase: 'eccentric', breath: 'hold', note: 'Leve o quadril para trás com os joelhos quase estendidos; a barra desliza perto das pernas.' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Pare quando sentir os posteriores bem alongados, sem arredondar a lombar.' },
      { from: 'bottom', to: 'top', dur: 1.3, phase: 'concentric', breath: 'expire', note: 'Estenda o quadril levando-o à frente, sem hiperestender a lombar no topo.' },
    ],
  },
  scene: [{ kind: 'barbell', attach: 'hands', plates: [20] }],
  camera: { target: [0, 0.85, 0], distance: 3.0, view: 'side', sideSign: 1 },
  analysis: {
    path: 'hands',
    pathLabel: 'barra',
    angles: [hipAngleL, kneeAngleL],
    torque: { joint: 'hipL', jointLabel: 'quadril', load: 'hands', direction: { kind: 'gravity' }, loadLabel: 'barra' },
    muscle: { id: 'isquiotibiais', side: 'L' },
  },
  faults: [
    {
      id: 'coluna',
      title: 'Coluna arredondada para "alcançar" mais longe',
      description: 'Para levar a barra mais baixo, a lombar e a torácica flexionam bastante.',
      why: 'A amplitude passa a vir da coluna e não do quadril; os isquiotibiais deixam de ser o fator limitante e a lombar recebe a carga em flexão.',
      fix: 'Desça só até onde o quadril consegue ir com a coluna neutra; a amplitude é dada pela flexão do quadril.',
      keys: {
        bottom: (p) => ({ ...p, pelvis: [58, 0, 0], lumbar: [30, 0, 0], thorax: [22, 0, 0], neck: [-30, 0, 0] }),
      },
      distractors: ['Joelhos quase estendidos', 'Barra próxima às pernas', 'Pés na largura do quadril'],
      difficulty: 1,
    },
    {
      id: 'barra-longe',
      title: 'Barra longe do corpo',
      description: 'Os braços vão à frente e a barra se afasta das pernas durante a descida.',
      why: 'Aumenta o braço de momento da carga em relação ao quadril e à coluna, exigindo mais da lombar sem benefício para os posteriores.',
      fix: 'Mantenha a barra "raspando" nas coxas e canelas, com os ombros sobre a barra.',
      keys: {
        bottom: (p) => ({ ...p, ...ikPair([0.03, -0.55, 0.26], [0.4, 0, -1], 'shoulder', 180) }),
      },
      distractors: ['Coluna neutra', 'Joelhos levemente flexionados', 'Olhar para o chão'],
      difficulty: 2,
    },
  ],
};

/* ================================================================ LEVANTAMENTO TERRA ROMENO */

const rdlTop = P(stTop, {});
const rdlBottom = P(stTop, {
  root: [0, 0.89, 0],
  pelvis: [64, 0, 0],
  lumbar: [0, 0, 0],
  thorax: [2, 0, 0],
  neck: [-22, 0, 0],
  scapL: [0, 0.2],
  scapR: [0, 0.2],
  ...legIkPair([0.12, DIM.ankleH, 0], [0.15, 0, 1], { footYaw: 6 }),
  balance: { point: 'shoulders', target: MIDFOOT + 0.03 },
});

export const terraRomeno: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (em pé, joelhos destravados)', pose: rdlTop },
      { id: 'bottom', label: 'Amplitude máxima (barra logo abaixo dos joelhos)', pose: rdlBottom },
    ],
    segments: [
      { from: 'top', to: 'top', dur: 0.5, phase: 'transition', breath: 'inspire', note: 'Inspire, escápulas firmes, joelhos levemente flexionados.' },
      { from: 'top', to: 'bottom', dur: 2.0, phase: 'eccentric', breath: 'hold', note: 'Empurre o quadril para trás; os joelhos flexionam um pouco e depois ficam fixos.' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Barra perto das canelas, coluna neutra.' },
      { from: 'bottom', to: 'top', dur: 1.2, phase: 'concentric', breath: 'expire', note: 'Leve o quadril à frente contraindo glúteos e posteriores.' },
    ],
  },
  scene: [{ kind: 'barbell', attach: 'hands', plates: [20] }],
  camera: { target: [0, 0.85, 0], distance: 3.0, view: 'side', sideSign: 1 },
  analysis: {
    path: 'hands',
    pathLabel: 'barra',
    angles: [hipAngleL, kneeAngleL],
    torque: { joint: 'hipL', jointLabel: 'quadril', load: 'hands', direction: { kind: 'gravity' }, loadLabel: 'barra' },
    muscle: { id: 'gluteo_max', side: 'L' },
  },
};

export { legIkPair };
