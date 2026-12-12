import type { ExerciseMotion } from '../types';
import { P, ikPair, legIkPair, standing } from '../poseKit';
import { seated } from './peitoral';
import type { Pose } from '../../engine/types';

const ankleAngle = { id: 'ankle', label: 'Ângulo do tornozelo', a: 'kneeL' as const, b: 'ankleL' as const, c: 'ballL' as const, kind: 'raw' as const };

/* ================================================================ PANTURRILHA EM PÉ (máquina) */

const STEP_H = 0.1;
const BALL_Z = -0.02;
const peBase = standing({
  root: [0, 0.985 + STEP_H, -0.12],
  standOn: 0.997,
  pelvis: [2, 0, 0],
  lumbar: [-2, 0, 0],
  scapL: [0, -0.2],
  scapR: [0, -0.2],
  ...ikPair([0.2, 0.06, 0.02], [0.6, -1, -0.4], 'shoulder', 90),
});
const peDown = P(peBase, legIkPair([0.12, STEP_H, BALL_Z], [0.1, 0, 1], { contact: 'ball', footPitch: -22, footYaw: 4 }));
const peUp = P(peBase, legIkPair([0.12, STEP_H, BALL_Z], [0.1, 0, 1], { contact: 'ball', footPitch: 38, footYaw: 4 }));

export const panturrilhaEmPe: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'down', label: 'Posição inicial (calcanhares abaixo do degrau, panturrilha alongada)', pose: peDown },
      { id: 'up', label: 'Posição final (na ponta dos pés)', pose: peUp },
    ],
    segments: [
      { from: 'down', to: 'down', dur: 0.6, phase: 'isometric', breath: 'natural', note: 'Pausa no alongamento para não usar o "efeito mola" do tendão.' },
      { from: 'down', to: 'up', dur: 1.0, phase: 'concentric', breath: 'expire', note: 'Suba na ponta dos pés com os joelhos estendidos (sem travar).' },
      { from: 'up', to: 'up', dur: 0.5, phase: 'isometric', breath: 'hold', note: 'Segure no topo.' },
      { from: 'up', to: 'down', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Desça devagar até o máximo de amplitude confortável.' },
    ],
  },
  scene: [
    { kind: 'calfStanding', pos: [0, 0, 0] },
  ],
  camera: { target: [0, 0.7, 0], distance: 3.2, view: 'side', sideSign: 1 },
  analysis: {
    path: 'heelL',
    pathLabel: 'calcanhar',
    angles: [ankleAngle],
    muscle: { id: 'gastrocnemio', side: 'L' },
  },
  faults: [
    {
      id: 'parcial',
      title: 'Amplitude curta e "quicada"',
      description: 'Repetições rápidas no meio do movimento, sem descer o calcanhar nem subir totalmente.',
      why: 'O tendão de Aquiles devolve energia elástica e o músculo trabalha menos; a parte mais alongada (que parece favorecer a hipertrofia da panturrilha) é perdida.',
      fix: 'Pause 1–2 s embaixo, suba até o topo e desça devagar, usando a amplitude completa e confortável.',
      keys: {
        down: (p) => P(p, legIkPair([0.12, STEP_H, BALL_Z], [0.1, 0, 1], { contact: 'ball', footPitch: 6, footYaw: 4 })),
        up: (p) => P(p, legIkPair([0.12, STEP_H, BALL_Z], [0.1, 0, 1], { contact: 'ball', footPitch: 22, footYaw: 4 })),
      },
      segs: { 0: { dur: 0.02 }, 1: { dur: 0.4 }, 2: { dur: 0.02 }, 3: { dur: 0.4 } },
      distractors: ['Joelhos levemente flexionados', 'Ombros sob as almofadas', 'Pés paralelos'],
      difficulty: 1,
    },
  ],
};

/* ================================================================ PANTURRILHA SENTADO */

const PS_SEAT = 0.48;
const psBase: Pose = seated(
  {
    root: [0, PS_SEAT + 0.115, -0.12],
    pelvis: [4, 0, 0],
    lumbar: [-2, 0, 0],
    ...ikPair([0.2, -0.38, 0.38], [0.6, -1, -0.4], 'shoulder', 180),
  },
  PS_SEAT,
  -0.12,
);
const PS_BALL: [number, number, number] = [0.12, 0.12, 0.31];
const psDown = P(psBase, legIkPair(PS_BALL, [0.1, 0.4, 1], { contact: 'ball', footPitch: -18, footYaw: 4 }));
const psUp = P(psBase, legIkPair(PS_BALL, [0.1, 0.4, 1], { contact: 'ball', footPitch: 34, footYaw: 4 }));

export const panturrilhaSentado: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'down', label: 'Posição inicial (calcanhares baixos)', pose: psDown },
      { id: 'up', label: 'Posição final (calcanhares elevados)', pose: psUp },
    ],
    segments: [
      { from: 'down', to: 'down', dur: 0.6, phase: 'isometric', breath: 'natural', note: 'Pausa no alongamento.' },
      { from: 'down', to: 'up', dur: 1.0, phase: 'concentric', breath: 'expire', note: 'Eleve os calcanhares empurrando o apoio dos joelhos.' },
      { from: 'up', to: 'up', dur: 0.5, phase: 'isometric', breath: 'hold', note: 'Segure no topo.' },
      { from: 'up', to: 'down', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Desça devagar.' },
    ],
  },
  scene: [{ kind: 'calfSeated', pos: [0, PS_SEAT, -0.12] }],
  camera: { target: [0, 0.55, 0.15], distance: 2.6, view: 'side', sideSign: 1 },
  analysis: {
    path: 'heelL',
    pathLabel: 'calcanhar',
    angles: [ankleAngle],
    muscle: { id: 'soleo', side: 'L' },
  },
};
