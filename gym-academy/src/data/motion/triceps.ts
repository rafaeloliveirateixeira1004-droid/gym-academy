import type { ExerciseMotion } from '../types';
import { P, fk, fkPair, legIkPair, standing } from '../poseKit';
import { supine, BENCH_H } from './peitoral';
import type { Pose } from '../../engine/types';

const elbowL = { id: 'elbow', label: 'Flexão do cotovelo', a: 'shoulderL' as const, b: 'elbowL' as const, c: 'wristL' as const, kind: 'flexion' as const };

/* ================================================================ base: em pé de frente para a polia alta */

const PD_PULLEY: [number, number, number] = [0, 1.98, 0.6];
const pdBase = standing({
  root: [0, 0.985, 0],
  pelvis: [10, 0, 0],
  lumbar: [-2, 0, 0],
  thorax: [4, 0, 0],
  neck: [-6, 0, 0],
  scapL: [-0.2, -0.3],
  scapR: [-0.2, -0.3],
  ...legIkPair([0.14, 0.075, -0.02], [0.2, 0, 1], { footYaw: 10 }),
});

/* ================================================================ TRÍCEPS NA CORDA */

const tcTop = P(pdBase, { armL: fk(10, 14, 0, 102, 90), armR: fk(10, 14, 0, 102, 90) });
const tcBottom = P(pdBase, { armL: fk(24, 8, -10, 6, 120), armR: fk(24, 8, -10, 6, 120) });

export const tricepsCorda: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (cotovelos flexionados junto ao tronco)', pose: tcTop },
      { id: 'bottom', label: 'Posição final (cotovelos estendidos, corda aberta)', pose: tcBottom },
    ],
    segments: [
      { from: 'top', to: 'bottom', dur: 1.0, phase: 'concentric', breath: 'expire', note: 'Estenda os cotovelos e afaste as pontas da corda no final.' },
      { from: 'bottom', to: 'bottom', dur: 0.35, phase: 'isometric', breath: 'hold', note: 'Contraia o tríceps sem mover os ombros.' },
      { from: 'bottom', to: 'top', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Volte controlando; os cotovelos ficam parados ao lado do corpo.' },
      { from: 'top', to: 'top', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Antebraços pouco acima da horizontal.' },
    ],
  },
  scene: [{ kind: 'cable', pulley: PD_PULLEY, attach: 'hands', handle: 'rope', column: [0, 0, 0.82], columnYaw: Math.PI }],
  camera: { target: [0, 1.15, 0.2], distance: 3.0, view: 'side', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'corda',
    angles: [elbowL],
    torque: { joint: 'elbowL', jointLabel: 'cotovelo', load: 'handL', direction: { kind: 'cable', pulley: PD_PULLEY }, loadLabel: 'cabo' },
    muscle: { id: 'triceps_lateral', side: 'L' },
  },
  faults: [
    {
      id: 'cotovelos',
      title: 'Cotovelos se movendo (ombro participando)',
      description: 'Os cotovelos sobem e vão à frente na volta e descem na ida, como uma remada/flexão de ombro.',
      why: 'Divide o esforço com ombro e latíssimo e diminui o trabalho isolado do tríceps, além de permitir "roubar" com o peso do corpo.',
      fix: 'Cole os cotovelos na lateral do tronco e imagine que eles são o eixo de uma dobradiça.',
      keys: {
        top: (p) => ({ ...p, armL: fk(10, 52, 0, 116, 90), armR: fk(10, 52, 0, 116, 90), pelvis: [4, 0, 0] }),
        bottom: (p) => ({ ...p, armL: fk(20, -12, -10, 6, 120), armR: fk(20, -12, -10, 6, 120), pelvis: [20, 0, 0] }),
      },
      distractors: ['Corda aberta no final', 'Tronco levemente inclinado', 'Descida controlada'],
      difficulty: 1,
    },
  ],
};

/* ================================================================ TRÍCEPS NA POLIA (barra) */

const tpTop = P(pdBase, { armL: fk(4, 14, 0, 100, 180), armR: fk(4, 14, 0, 100, 180) });
const tpBottom = P(pdBase, { armL: fk(4, 8, 0, 6, 180), armR: fk(4, 8, 0, 6, 180) });

export const tricepsPolia: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (barra na altura do peito)', pose: tpTop },
      { id: 'bottom', label: 'Posição final (cotovelos estendidos)', pose: tpBottom },
    ],
    segments: [
      { from: 'top', to: 'bottom', dur: 1.0, phase: 'concentric', breath: 'expire', note: 'Empurre a barra para baixo estendendo apenas os cotovelos.' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Punhos firmes e alinhados ao antebraço.' },
      { from: 'bottom', to: 'top', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Suba controlando com os cotovelos fixos.' },
      { from: 'top', to: 'top', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Pronto para repetir.' },
    ],
  },
  scene: [{ kind: 'cable', pulley: PD_PULLEY, attach: 'hands', handle: 'bar', column: [0, 0, 0.82], columnYaw: Math.PI }],
  camera: { target: [0, 1.15, 0.2], distance: 3.0, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'hands',
    pathLabel: 'barra',
    angles: [elbowL],
    torque: { joint: 'elbowL', jointLabel: 'cotovelo', load: 'handL', direction: { kind: 'cable', pulley: PD_PULLEY }, loadLabel: 'cabo' },
    muscle: { id: 'triceps_lateral', side: 'L' },
  },
};

/* ================================================================ TRÍCEPS FRANCÊS (halter, acima da cabeça) */

const tfBase = standing({
  pelvis: [2, 0, 0],
  lumbar: [-2, 0, 0],
  thorax: [0, 0, 0],
  neck: [4, 0, 0],
});
const tfBottom = P(tfBase, { ...fkPair(-16, 160, -25, 138, 90) });
const tfTop = P(tfBase, { ...fkPair(-18, 170, -25, 12, 90) });

export const tricepsFrances: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'bottom', label: 'Posição inicial (halter atrás da cabeça, tríceps alongado)', pose: tfBottom },
      { id: 'top', label: 'Posição final (cotovelos estendidos acima da cabeça)', pose: tfTop },
    ],
    segments: [
      { from: 'bottom', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Estenda os cotovelos mantendo os braços próximos à cabeça.' },
      { from: 'top', to: 'top', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Costelas para baixo, sem arquear a lombar.' },
      { from: 'top', to: 'bottom', dur: 2.0, phase: 'eccentric', breath: 'inspire', note: 'Desça o halter atrás da cabeça com controle — aqui a cabeça longa fica bem alongada.' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Cotovelos apontando para frente/cima.' },
    ],
  },
  scene: [{ kind: 'dumbbellSingle', mass: 18 }],
  camera: { target: [0, 1.4, 0], distance: 3.0, view: 'side', sideSign: 1 },
  analysis: {
    path: 'hands',
    pathLabel: 'halter',
    angles: [elbowL],
    torque: { joint: 'elbowL', jointLabel: 'cotovelo', load: 'hands', direction: { kind: 'gravity' }, loadLabel: 'halter' },
    muscle: { id: 'triceps_longa', side: 'L' },
  },
};

/* ================================================================ TRÍCEPS TESTA (barra W, deitado) */

const ttBase: Pose = supine({ neck: [8, 0, 0], scapL: [0, -0.5], scapR: [0, -0.5] });
const ttTop = P(ttBase, { ...fkPair(4, 100, 0, 8, 165) });
const ttBottom = P(ttBase, { ...fkPair(4, 108, 0, 122, 165) });

export const tricepsTesta: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (braços estendidos, levemente inclinados para trás)', pose: ttTop },
      { id: 'bottom', label: 'Amplitude máxima (barra próxima à testa/topo da cabeça)', pose: ttBottom },
    ],
    segments: [
      { from: 'top', to: 'bottom', dur: 2.0, phase: 'eccentric', breath: 'inspire', note: 'Flexione apenas os cotovelos, levando a barra em direção à testa.' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Cotovelos apontando para cima, sem abrir.' },
      { from: 'bottom', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Estenda os cotovelos de volta, braços quase parados.' },
      { from: 'top', to: 'top', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Braços levemente inclinados em direção à cabeça mantêm tensão no topo.' },
    ],
  },
  scene: [
    { kind: 'bench', pos: [0, BENCH_H, 0] },
    { kind: 'barbell', attach: 'hands', ez: true },
  ],
  camera: { target: [0, 0.8, -0.2], distance: 2.8, view: 'side', sideSign: 1 },
  analysis: {
    path: 'hands',
    pathLabel: 'barra W',
    angles: [elbowL],
    torque: { joint: 'elbowL', jointLabel: 'cotovelo', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'barra' },
    muscle: { id: 'triceps_longa', side: 'L' },
  },
};
