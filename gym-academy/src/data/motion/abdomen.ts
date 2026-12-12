import type { ExerciseMotion } from '../types';
import { P, ik, ikPair, legFkPair, legIkPair } from '../poseKit';
import type { Pose } from '../../engine/types';

const MAT_Y = 0.016;
const trunkAngle = { id: 'trunk', label: 'Flexão do tronco', a: 'head' as const, b: 'pelvis' as const, c: 'kneeL' as const, kind: 'raw' as const };

/** Deitado no colchonete, joelhos flexionados (cabeça para -Z). */
function floorSupine(over: Partial<Pose> = {}): Pose {
  return {
    root: [0, 0.13, 0.3],
    pelvis: [-90, 0, 0],
    lumbar: [0, 0, 0],
    thorax: [0, 0, 0],
    neck: [0, 0, 0],
    scapL: [0, 0],
    scapR: [0, 0],
    support: { point: [0, MAT_Y, 0], contact: 'back' },
    armL: ik([-0.06, 0.2, 0.15], [1, 0, 0.3], 'thorax', 0),
    armR: ik([0.06, 0.22, 0.15], [-1, 0, 0.3], 'thorax', 0),
    ...legIkPair([0.13, 0.075, 0.82], [0.1, 1, 0.3], { footYaw: 6 }),
    ...over,
  };
}

/* ================================================================ ABDOMINAL RETO (crunch) */

const crDown = floorSupine();
const crUp = floorSupine({ lumbar: [10, 0, 0], thorax: [26, 0, 0], neck: [10, 0, 0], support: { point: [0, MAT_Y, 0], contact: 'back' } });

export const abdominalReto: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'down', label: 'Posição inicial (deitado, lombar apoiada)', pose: crDown },
      { id: 'up', label: 'Posição final (escápulas fora do chão)', pose: crUp },
    ],
    segments: [
      { from: 'down', to: 'up', dur: 1.0, phase: 'concentric', breath: 'expire', note: 'Enrole o tronco aproximando as costelas da pelve; escápulas saem do chão.' },
      { from: 'up', to: 'up', dur: 0.5, phase: 'isometric', breath: 'hold', note: 'Segure a contração, pescoço relaxado.' },
      { from: 'up', to: 'down', dur: 1.6, phase: 'eccentric', breath: 'inspire', note: 'Volte controlando, vértebra por vértebra.' },
      { from: 'down', to: 'down', dur: 0.4, phase: 'transition', breath: 'natural', note: 'Abdômen ativo antes de repetir.' },
    ],
  },
  scene: [{ kind: 'mat', pos: [0, 0, 0.15] }],
  camera: { target: [0, 0.3, 0.2], distance: 2.6, view: 'side', sideSign: 1 },
  analysis: {
    path: 'head',
    pathLabel: 'cabeça',
    angles: [trunkAngle],
    muscle: { id: 'reto_abdominal', side: 'L' },
  },
  faults: [
    {
      id: 'pescoco',
      title: 'Puxar a cabeça com as mãos',
      description: 'As mãos puxam a nuca e o queixo encosta no peito; o tronco quase não enrola.',
      why: 'O movimento passa a ser do pescoço (flexão cervical forçada) e não da coluna torácica/lombar; o reto abdominal trabalha pouco.',
      fix: 'Mãos apenas apoiadas (ou cruzadas no peito), olhar para cima/à frente e foco em aproximar costelas e pelve.',
      keys: {
        up: (p) => ({
          ...p,
          lumbar: [2, 0, 0],
          thorax: [8, 0, 0],
          neck: [46, 0, 0],
          armL: ik([0.06, 0.4, -0.12], [1, 0.4, 0.4], 'thorax', 0),
          armR: ik([-0.06, 0.4, -0.12], [-1, 0.4, 0.4], 'thorax', 0),
        }),
        down: (p) => ({
          ...p,
          armL: ik([0.06, 0.4, -0.12], [1, 0.4, 0.4], 'thorax', 0),
          armR: ik([-0.06, 0.4, -0.12], [-1, 0.4, 0.4], 'thorax', 0),
        }),
      },
      distractors: ['Pés apoiados no chão', 'Expirar na subida', 'Joelhos flexionados'],
      difficulty: 1,
    },
  ],
};

/* ================================================================ ELEVAÇÃO DE PERNAS (deitado) */

const epBase = floorSupine({
  root: [0, 0.13, 0.05],
  armL: ik([0.24, -0.6, 0.0], [1, 0, 0], 'root', 180),
  armR: ik([-0.24, -0.6, 0.0], [-1, 0, 0], 'root', 180),
});
const epFix = (p: Pose): Pose => ({
  ...p,
  armL: ik([0.24, -0.11, -0.28], [1, 0.5, 0], 'root', 180),
  armR: ik([-0.24, -0.11, -0.28], [-1, 0.5, 0], 'root', 180),
});
const epDown = epFix(P(epBase, legFkPair(2, 6, 0, 12, -20)));
const epUp = epFix(P(epBase, { ...legFkPair(2, 88, 0, 14, -20), pelvis: [-98, 0, 0] }));

export const elevacaoPernas: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'down', label: 'Posição inicial (pernas estendidas perto do chão)', pose: epDown },
      { id: 'up', label: 'Posição final (pernas verticais, pelve levemente "enrolada")', pose: epUp },
    ],
    segments: [
      { from: 'down', to: 'up', dur: 1.2, phase: 'concentric', breath: 'expire', note: 'Eleve as pernas e, no final, leve a pelve em retroversão.' },
      { from: 'up', to: 'up', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Sem balanço.' },
      { from: 'up', to: 'down', dur: 2.0, phase: 'eccentric', breath: 'inspire', note: 'Desça devagar mantendo a lombar próxima ao chão.' },
      { from: 'down', to: 'down', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Pare antes de tocar o chão para manter a tensão.' },
    ],
  },
  scene: [{ kind: 'mat', pos: [0, 0, 0.0] }],
  camera: { target: [0, 0.4, 0.1], distance: 2.8, view: 'side', sideSign: 1 },
  analysis: {
    path: 'ankleL',
    pathLabel: 'tornozelo',
    angles: [{ id: 'hip', label: 'Flexão do quadril', a: 'shoulderL', b: 'hipL', c: 'kneeL', kind: 'raw' }],
    torque: { joint: 'hipL', jointLabel: 'quadril', load: 'kneeL', direction: { kind: 'gravity' }, loadLabel: 'pernas' },
    muscle: { id: 'iliopsoas', side: 'L' },
  },
};

/* ================================================================ ABDOMINAL NA POLIA (ajoelhado) */

const CC_PULLEY: [number, number, number] = [0, 2.0, 0.78];
const kneel = (hip: number, over: Partial<Pose> = {}): Pose => {
  const KNEE_Y = 0.055;
  const H = Math.cos((hip * Math.PI) / 180) * 0.44 + KNEE_Y + 0.05;
  const Z = -Math.sin((hip * Math.PI) / 180) * 0.44 + 0.1;
  return {
    root: [0, H, Z - 0.02],
    pelvis: [hip, 0, 0],
    lumbar: [0, 0, 0],
    thorax: [0, 0, 0],
    neck: [0, 0, 0],
    scapL: [0.4, 0.2],
    scapR: [0.4, 0.2],
    ...ikPair([0.07, 0.34, 0.06], [0.7, -0.3, 0.6], 'thorax', 90),
    ...legFkPair(2, -hip * 0 + 0, 0, 90, -45),
    ...over,
  };
};
const ccUp = kneel(18, { lumbar: [0, 0, 0], thorax: [0, 0, 0] });
const ccDown = kneel(32, { lumbar: [22, 0, 0], thorax: [28, 0, 0], neck: [10, 0, 0] });

export const abdominalPolia: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'up', label: 'Posição inicial (ajoelhado, corda ao lado da cabeça)', pose: ccUp },
      { id: 'down', label: 'Posição final (tronco "enrolado")', pose: ccDown },
    ],
    segments: [
      { from: 'up', to: 'down', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Flexione a coluna levando os cotovelos em direção às coxas; o quadril quase não se move.' },
      { from: 'down', to: 'down', dur: 0.4, phase: 'isometric', breath: 'hold', note: 'Contraia o abdômen no fim.' },
      { from: 'down', to: 'up', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Volte desenrolando a coluna, sem deixar a pilha puxar você.' },
    ],
  },
  scene: [
    { kind: 'cable', pulley: CC_PULLEY, attach: 'hands', handle: 'rope', column: [0, 0, 1.0], columnYaw: Math.PI },
    { kind: 'mat', pos: [0, 0, -0.1] },
  ],
  camera: { target: [0, 0.75, 0.2], distance: 3.0, view: 'side', sideSign: 1 },
  analysis: {
    path: 'head',
    pathLabel: 'cabeça',
    angles: [{ id: 'trunk', label: 'Flexão do tronco', a: 'head', b: 'hipL', c: 'kneeL', kind: 'raw' }],
    muscle: { id: 'reto_abdominal', side: 'L' },
  },
};

/* ================================================================ PRANCHA */

const plBase: Pose = {
  root: [0, 0.27, -0.1],
  pelvis: [80, 0, 0],
  lumbar: [0, 0, 0],
  thorax: [0, 0, 0],
  neck: [-6, 0, 0],
  scapL: [0, 0.6],
  scapR: [0, 0.6],
  ...ikPair([0.03, -0.29, 0.3], [0.1, -1, -0.35], 'shoulder', 90),
  ...legFkPair(3, 0, 0, 2, -8),
};
const plA = P(plBase, {});
const plB = P(plBase, { root: [0, 0.274, -0.1] });

export const prancha: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'a', label: 'Posição sustentada (corpo alinhado)', pose: plA },
      { id: 'b', label: 'Posição sustentada (respiração contínua)', pose: plB },
    ],
    segments: [
      { from: 'a', to: 'b', dur: 1.6, phase: 'isometric', breath: 'inspire', note: 'Cabeça, tronco e quadril alinhados; glúteos e abdômen contraídos.' },
      { from: 'b', to: 'a', dur: 1.8, phase: 'isometric', breath: 'expire', note: 'Respire normalmente sem perder o alinhamento.' },
    ],
  },
  scene: [{ kind: 'mat', pos: [0, 0, -0.35] }],
  camera: { target: [0, 0.3, -0.25], distance: 2.8, view: 'side', sideSign: 1 },
  analysis: {
    path: 'pelvis',
    pathLabel: 'quadril',
    angles: [{ id: 'body', label: 'Alinhamento ombro–quadril–tornozelo', a: 'shoulderL', b: 'hipL', c: 'ankleL', kind: 'raw' }],
    muscle: { id: 'reto_abdominal', side: 'L' },
  },
  faults: [
    {
      id: 'quadril',
      title: 'Quadril caído (lombar afundando)',
      description: 'O quadril desce e a lombar se hiperestende, como uma "rede".',
      why: 'O peso passa a ser sustentado pelos tecidos passivos da lombar em extensão, e o abdômen deixa de resistir à extensão (que é o objetivo do exercício).',
      fix: 'Contraia glúteos e abdômen e faça uma leve retroversão pélvica; reduza o tempo de sustentação se o alinhamento se perder.',
      keys: {
        a: (p) => ({ ...p, root: [p.root[0], p.root[1] - 0.12, p.root[2]], lumbar: [-20, 0, 0], thorax: [-6, 0, 0], ...legFkPair(3, -14, 0, 2, 0) }),
        b: (p) => ({ ...p, root: [p.root[0], p.root[1] - 0.12, p.root[2]], lumbar: [-20, 0, 0], thorax: [-6, 0, 0], ...legFkPair(3, -14, 0, 2, 0) }),
      },
      distractors: ['Cotovelos sob os ombros', 'Olhar para o chão', 'Pés afastados'],
      difficulty: 1,
    },
  ],
};
