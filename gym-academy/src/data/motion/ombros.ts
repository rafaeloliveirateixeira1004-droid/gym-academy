import type { ExerciseMotion } from '../types';
import { P, fkPair, ikPair, legIkPair, standing } from '../poseKit';
import { seated } from './peitoral';
import type { Pose } from '../../engine/types';

/* ================================================================ DESENVOLVIMENTO (halteres, sentado) */

const DV_SEAT = 0.46;
const dvBase: Pose = seated(
  {
    pelvis: [-6, 0, 0],
    lumbar: [-4, 0, 0],
    thorax: [0, 0, 0],
    ...legIkPair([0.24, 0.075, 0.5], [0.3, 0.4, 1], { footYaw: 14 }),
  },
  DV_SEAT,
  0.12,
);
const dvBottom = P(dvBase, { ...ikPair([0.15, 0.1, 0.1], [0.8, -1, 0.3], 'shoulder', 180) });
const dvTop = P(dvBase, { ...ikPair([0.03, 0.6, 0.04], [0.9, -0.5, 0.2], 'shoulder', 180) });

export const desenvolvimento: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'bottom', label: 'Posição inicial (halteres na altura das orelhas)', pose: dvBottom },
      { id: 'top', label: 'Posição final (braços acima da cabeça)', pose: dvTop },
    ],
    segments: [
      { from: 'bottom', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Empurre os halteres para cima, levemente à frente da cabeça, sem arquear a lombar.' },
      { from: 'top', to: 'top', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Finalize com os cotovelos quase estendidos.' },
      { from: 'top', to: 'bottom', dur: 1.9, phase: 'eccentric', breath: 'inspire', note: 'Desça controlando até os halteres ficarem próximos à altura das orelhas.' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Antebraços aproximadamente verticais.' },
    ],
  },
  scene: [
    { kind: 'bench', pos: [0, DV_SEAT, 0], back: 82 },
    { kind: 'dumbbells', hands: 'both', mass: 16 },
  ],
  camera: { target: [0, 1.25, 0.1], distance: 3.0, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'halter',
    angles: [{ id: 'shoulder', label: 'Abdução do ombro', a: 'elbowL', b: 'shoulderL', c: 'hipL', kind: 'raw' }],
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'halter' },
    muscle: { id: 'deltoide_ant', side: 'L' },
  },
  faults: [
    {
      id: 'lombar',
      title: 'Arquear demais a lombar',
      description: 'A cada subida, o tronco inclina para trás e a lombar se hiperestende.',
      why: 'Transforma o desenvolvimento em algo parecido com um supino inclinado, aumenta a carga na lombar e mascara a falta de mobilidade/força do ombro.',
      fix: 'Costas apoiadas, costelas "para baixo" e abdômen firme; reduza a carga se o arco aparecer.',
      keys: {
        top: (p) => ({ ...p, pelvis: [-16, 0, 0], lumbar: [-24, 0, 0], thorax: [-6, 0, 0] }),
      },
      distractors: ['Halteres descendo até a orelha', 'Pés no chão', 'Pegada pronada'],
      difficulty: 1,
    },
  ],
};

/* ================================================================ ELEVAÇÃO LATERAL */

const elBase = standing({
  pelvis: [4, 0, 0],
  lumbar: [-2, 0, 0],
  thorax: [2, 0, 0],
});
const elDown = P(elBase, { ...fkPair(62, 12, 0, 14, 90) });
const elUp = P(elBase, { ...fkPair(62, 86, 0, 16, 170) });

export const elevacaoLateral: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'down', label: 'Posição inicial (halteres ao lado do corpo)', pose: elDown },
      { id: 'up', label: 'Posição final (braços na altura dos ombros)', pose: elUp },
    ],
    segments: [
      { from: 'down', to: 'up', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Eleve os braços para os lados, levemente à frente (plano da escápula), cotovelos semiflexionados.' },
      { from: 'up', to: 'up', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Pare na linha dos ombros, sem encolher o trapézio.' },
      { from: 'up', to: 'down', dur: 1.9, phase: 'eccentric', breath: 'inspire', note: 'Desça controlando, sem deixar os halteres "caírem".' },
      { from: 'down', to: 'down', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Recomece sem impulso de pernas ou tronco.' },
    ],
  },
  scene: [{ kind: 'dumbbells', hands: 'both', mass: 8 }],
  camera: { target: [0, 1.15, 0], distance: 3.0, view: 'front', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'halter',
    angles: [{ id: 'shoulder', label: 'Abdução do ombro', a: 'elbowL', b: 'shoulderL', c: 'hipL', kind: 'raw' }],
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'halter' },
    muscle: { id: 'deltoide_lat', side: 'L' },
  },
  faults: [
    {
      id: 'trapezio',
      title: 'Encolher os ombros (trapézio dominante)',
      description: 'Os ombros sobem em direção às orelhas durante a elevação.',
      why: 'A elevação da escápula desloca o trabalho para o trapézio superior e costuma indicar carga excessiva para o deltoide lateral.',
      fix: 'Pense em levar as mãos "para longe", não para cima; mantenha o pescoço longo e reduza a carga.',
      keys: {
        up: (p) => ({ ...p, scapL: [1, 0], scapR: [1, 0], neck: [-8, 0, 0], ...fkPair(62, 80, 0, 16, 170) }),
      },
      distractors: ['Cotovelos semiflexionados', 'Braços no plano da escápula', 'Descida controlada'],
      difficulty: 1,
    },
    {
      id: 'impulso',
      title: 'Usar impulso do corpo',
      description: 'O tronco balança e os joelhos dão um "tranco" para jogar os halteres para cima; a descida é rápida.',
      why: 'O impulso reduz a tensão no deltoide justamente na parte inicial do movimento e aumenta o risco de perder o controle da carga.',
      fix: 'Mantenha o tronco imóvel, suba em ~1 s e desça em ~2 s. Se precisar de impulso, a carga está alta demais.',
      keys: {
        down: (p) => ({ ...p, root: [p.root[0], p.root[1] - 0.05, p.root[2]], pelvis: [14, 0, 0] }),
        up: (p) => ({ ...p, pelvis: [-6, 0, 0], lumbar: [-10, 0, 0] }),
      },
      segs: { 0: { dur: 0.45, ease: 'out' }, 2: { dur: 0.6 } },
      distractors: ['Trapézio relaxado', 'Pegada neutra', 'Cotovelos estendidos'],
      difficulty: 2,
    },
  ],
};

/* ================================================================ ELEVAÇÃO FRONTAL */

const efBase = standing({ pelvis: [3, 0, 0], lumbar: [-2, 0, 0] });
const efDown = P(efBase, { ...fkPair(4, 10, 0, 10, 180) });
const efUp = P(efBase, { ...fkPair(4, 90, 0, 10, 180) });

export const elevacaoFrontal: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'down', label: 'Posição inicial (halteres à frente das coxas)', pose: efDown },
      { id: 'up', label: 'Posição final (braços na altura dos ombros)', pose: efUp },
    ],
    segments: [
      { from: 'down', to: 'up', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Eleve os braços à frente até a linha dos ombros, cotovelos levemente flexionados.' },
      { from: 'up', to: 'up', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Breve pausa sem inclinar o tronco para trás.' },
      { from: 'up', to: 'down', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Desça controlando.' },
      { from: 'down', to: 'down', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Recomece sem balanço.' },
    ],
  },
  scene: [{ kind: 'dumbbells', hands: 'both', mass: 8 }],
  camera: { target: [0, 1.15, 0], distance: 3.0, view: 'side', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'halter',
    angles: [{ id: 'shoulder', label: 'Flexão do ombro', a: 'elbowL', b: 'shoulderL', c: 'hipL', kind: 'raw' }],
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'halter' },
    muscle: { id: 'deltoide_ant', side: 'L' },
  },
};

/* ================================================================ CRUCIFIXO INVERSO (voador inverso) */

const ciBase: Pose = seated({
  pelvis: [6, 0, 0],
  lumbar: [-2, 0, 0],
  thorax: [2, 0, 0],
  ...legIkPair([0.2, 0.075, 0.38], [0.3, 0.3, 1], { footYaw: 10 }),
});
const ciClosed = P(ciBase, { ...fkPair(6, 88, -90, 8, 180), scapL: [0, 0.8], scapR: [0, 0.8] });
const ciOpen = P(ciBase, { ...fkPair(108, 86, -90, 8, 180), scapL: [0, -0.7], scapR: [0, -0.7] });

export const crucifixoInverso: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'closed', label: 'Posição inicial (braços à frente)', pose: ciClosed },
      { id: 'open', label: 'Posição final (braços abertos atrás da linha dos ombros)', pose: ciOpen },
    ],
    segments: [
      { from: 'closed', to: 'open', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Abra os braços em arco levando as mãos para trás; os cotovelos guiam o movimento.' },
      { from: 'open', to: 'open', dur: 0.35, phase: 'isometric', breath: 'hold', note: 'Pausa sem encolher os ombros.' },
      { from: 'open', to: 'closed', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Volte controlando até as mãos ficarem à frente do peito.' },
    ],
  },
  scene: [{ kind: 'pecDeck', pos: [0, 0.48, 0], reverse: true }],
  camera: { target: [0, 1.1, 0], distance: 3.2, view: 'back', sideSign: 1, height: 0.8 },
  analysis: {
    path: 'handL',
    pathLabel: 'pegador',
    angles: [{ id: 'shoulder', label: 'Abdução horizontal', a: 'handR', b: 'sternum', c: 'handL', kind: 'raw' }],
    muscle: { id: 'deltoide_post', side: 'L' },
  },
};
