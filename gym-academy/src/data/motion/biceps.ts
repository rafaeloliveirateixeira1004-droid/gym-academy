import type { ExerciseMotion } from '../types';
import { P, fk, fkPair, legIkPair, standing } from '../poseKit';
import type { Pose } from '../../engine/types';
import { seated } from './peitoral';

const elbowAngleL = { id: 'elbow', label: 'Flexão do cotovelo', a: 'shoulderL' as const, b: 'elbowL' as const, c: 'wristL' as const, kind: 'flexion' as const };
const elbowAngleR = { id: 'elbow', label: 'Flexão do cotovelo', a: 'shoulderR' as const, b: 'elbowR' as const, c: 'wristR' as const, kind: 'flexion' as const };

/* ================================================================ ROSCA DIRETA */

const rdStart: Pose = standing({
  armL: fk(12, 4, 0, 6, 8),
  armR: fk(12, 4, 0, 6, 8),
  scapL: [0, -0.3],
  scapR: [0, -0.3],
});
const rdTop: Pose = P(rdStart, {
  armL: fk(12, 14, 0, 138, 8),
  armR: fk(12, 14, 0, 138, 8),
});

export const roscaDireta: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'start', label: 'Posição inicial (cotovelos quase estendidos)', pose: rdStart },
      { id: 'top', label: 'Posição final (flexão máxima)', pose: rdTop },
    ],
    segments: [
      { from: 'start', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Flexione os cotovelos mantendo-os próximos ao tronco.' },
      { from: 'top', to: 'top', dur: 0.35, phase: 'isometric', breath: 'hold', note: 'Breve pausa no topo, sem levar os cotovelos muito à frente.' },
      { from: 'top', to: 'start', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Desça controlando até quase estender os cotovelos.' },
      { from: 'start', to: 'start', dur: 0.4, phase: 'transition', breath: 'natural', note: 'Recomece sem balançar o tronco.' },
    ],
  },
  scene: [{ kind: 'barbell', attach: 'hands', plates: [5], length: 1.5 }],
  camera: { target: [0, 1.05, 0], distance: 2.6, view: 'side', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'pegada',
    angles: [elbowAngleL],
    torque: { joint: 'elbowL', jointLabel: 'cotovelo', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'barra' },
    muscle: { id: 'biceps', side: 'L' },
  },
  faults: [
    {
      id: 'balanco',
      title: 'Balançar o tronco (roubo)',
      description: 'O tronco inclina para trás e o quadril empurra para frente para "lançar" a barra.',
      why: 'O impulso do corpo passa a vencer a parte mais difícil do movimento, diminuindo a tensão nos flexores do cotovelo e sobrecarregando a lombar.',
      fix: 'Tronco imóvel, glúteos e abdômen contraídos; reduza a carga até conseguir subir sem balanço.',
      keys: {
        start: (p) => ({ ...p, pelvis: [10, 0, 0], lumbar: [4, 0, 0] }),
        top: (p) => ({ ...p, pelvis: [-12, 0, 0], lumbar: [-16, 0, 0] }),
      },
      segs: { 0: { dur: 0.6, ease: 'out' } },
      distractors: ['Pegada supinada', 'Descida lenta', 'Cotovelos fixos'],
      difficulty: 1,
    },
    {
      id: 'cotovelos',
      title: 'Cotovelos avançando à frente',
      description: 'No final da subida, os cotovelos sobem e vão para frente (o ombro flexiona bastante).',
      why: 'Parte do movimento passa a ser feita pelo deltoide anterior e a barra "descansa" no topo, reduzindo a tensão nos flexores do cotovelo.',
      fix: 'Mantenha os cotovelos próximos à lateral do tronco; pare a subida quando eles começarem a avançar.',
      keys: {
        top: (p) => ({ ...p, armL: fk(12, 58, 0, 140, 8), armR: fk(12, 58, 0, 140, 8) }),
      },
      distractors: ['Tronco balançando', 'Punhos flexionados', 'Pegada muito aberta'],
      difficulty: 2,
    },
  ],
};

/* ================================================================ ROSCA ALTERNADA */

const raBase = standing({ scapL: [0, -0.3], scapR: [0, -0.3] });
const raRest = P(raBase, { armL: fk(10, 4, 0, 8, 90), armR: fk(10, 4, 0, 8, 90) });
const raRight = P(raRest, { armR: fk(10, 12, 0, 138, 0) });
const raLeft = P(raRest, { armL: fk(10, 12, 0, 138, 0) });

export const roscaAlternada: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'rest', label: 'Posição inicial (halteres ao lado, pegada neutra)', pose: raRest },
      { id: 'right', label: 'Braço direito em flexão máxima (supinado)', pose: raRight },
      { id: 'rest2', label: 'Retorno à posição inicial', pose: raRest },
      { id: 'left', label: 'Braço esquerdo em flexão máxima (supinado)', pose: raLeft },
    ],
    segments: [
      { from: 'rest', to: 'right', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Flexione o cotovelo direito girando a palma para cima (supinação).' },
      { from: 'right', to: 'rest2', dur: 1.7, phase: 'eccentric', breath: 'inspire', note: 'Desça controlando e volte à pegada neutra.' },
      { from: 'rest2', to: 'left', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Agora o braço esquerdo, com o tronco imóvel.' },
      { from: 'left', to: 'rest', dur: 1.7, phase: 'eccentric', breath: 'inspire', note: 'Desça controlando.' },
    ],
  },
  scene: [{ kind: 'dumbbells', hands: 'both', mass: 12 }],
  camera: { target: [0, 1.05, 0], distance: 2.7, view: 'diag', sideSign: -1 },
  analysis: {
    path: 'handR',
    pathLabel: 'halter (direito)',
    angles: [elbowAngleR],
    torque: { joint: 'elbowR', jointLabel: 'cotovelo direito', load: 'handR', direction: { kind: 'gravity' }, loadLabel: 'halter' },
    muscle: { id: 'biceps', side: 'R' },
  },
};

/* ================================================================ ROSCA MARTELO */

const rmStart = standing({ armL: fk(10, 4, 0, 8, 90), armR: fk(10, 4, 0, 8, 90), scapL: [0, -0.3], scapR: [0, -0.3] });
const rmTop = P(rmStart, { armL: fk(10, 12, 0, 136, 90), armR: fk(10, 12, 0, 136, 90) });

export const roscaMartelo: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'start', label: 'Posição inicial (pegada neutra, palmas para dentro)', pose: rmStart },
      { id: 'top', label: 'Posição final (flexão máxima, pegada neutra)', pose: rmTop },
    ],
    segments: [
      { from: 'start', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Flexione os cotovelos mantendo o polegar para cima.' },
      { from: 'top', to: 'top', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Pausa sem levar os cotovelos à frente.' },
      { from: 'top', to: 'start', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Desça controlando.' },
      { from: 'start', to: 'start', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Recomece sem impulso.' },
    ],
  },
  scene: [{ kind: 'dumbbells', hands: 'both', mass: 14 }],
  camera: { target: [0, 1.05, 0], distance: 2.7, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'halter',
    angles: [elbowAngleL],
    torque: { joint: 'elbowL', jointLabel: 'cotovelo', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'halter' },
    muscle: { id: 'braquiorradial', side: 'L' },
  },
};

/* ================================================================ ROSCA SCOTT */

const PREACHER: [number, number, number] = [0, 1.04, -0.1];
const rsBase: Pose = seated(
  {
    root: [0, 0.74, -0.22],
    pelvis: [8, 0, 0],
    lumbar: [6, 0, 0],
    thorax: [10, 0, 0],
    neck: [-12, 0, 0],
    scapL: [0, 0.3],
    scapR: [0, 0.3],
    ...legIkPair([0.17, 0.075, 0.08], [0.25, 0.3, 1], { footYaw: 10 }),
  },
  0.62,
  -0.22,
);
const rsStart = P(rsBase, { ...fkPair(6, 70, 0, 12, 20) });
const rsTop = P(rsBase, { ...fkPair(6, 70, 0, 122, 20) });

export const roscaScott: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'start', label: 'Posição inicial (braços apoiados, cotovelos quase estendidos)', pose: rsStart },
      { id: 'top', label: 'Posição final (antebraços próximos da vertical)', pose: rsTop },
    ],
    segments: [
      { from: 'start', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Flexione os cotovelos sem tirar os tríceps do apoio.' },
      { from: 'top', to: 'top', dur: 0.25, phase: 'isometric', breath: 'hold', note: 'Pare antes de o antebraço passar da vertical (a tensão cai ali).' },
      { from: 'top', to: 'start', dur: 2.0, phase: 'eccentric', breath: 'inspire', note: 'Desça devagar: o trecho final é onde o torque é maior e o bíceps está alongado.' },
      { from: 'start', to: 'start', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Não "solte" a barra no fim: evite hiperestender o cotovelo.' },
    ],
  },
  scene: [
    { kind: 'preacher', pos: PREACHER },
    { kind: 'barbell', attach: 'hands', ez: true },
  ],
  camera: { target: [0, 0.95, 0.05], distance: 2.6, view: 'side', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'barra W',
    angles: [elbowAngleL],
    torque: { joint: 'elbowL', jointLabel: 'cotovelo', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'barra' },
    muscle: { id: 'biceps', side: 'L' },
  },
};

/* ================================================================ ROSCA BAYESIANA (cabo) */

const BAY_PULLEY: [number, number, number] = [-0.2, 0.32, -0.95];
const rbBase = standing({
  root: [0, 0.98, 0],
  pelvis: [6, 6, 0],
  lumbar: [0, 0, 0],
  thorax: [2, -4, 0],
  ...legIkPair([0.13, 0.075, 0.22], [0.2, 0, 1], { footYaw: 8 }),
  legR: { mode: 'ik', target: [-0.12, 0.075, -0.26], pole: [-0.2, 0, 1], contact: 'ankle', footYaw: 12, footPitch: 0, footTilt: 0, space: 'world' },
  armL: fk(30, 14, 0, 70, 60),
});
const rbStartPose = P(rbBase, { armR: fk(0, -26, 0, 8, 0) });
const rbTopPose = P(rbBase, { armR: fk(0, -22, 0, 128, 0) });

export const roscaBayesiana: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'start', label: 'Posição inicial (braço atrás do corpo, bíceps alongado)', pose: rbStartPose },
      { id: 'top', label: 'Posição final (cotovelo flexionado, braço ainda atrás do tronco)', pose: rbTopPose },
    ],
    segments: [
      { from: 'start', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Flexione o cotovelo mantendo o braço atrás da linha do tronco.' },
      { from: 'top', to: 'top', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'O cotovelo não deve avançar.' },
      { from: 'top', to: 'start', dur: 2.0, phase: 'eccentric', breath: 'inspire', note: 'Estenda o cotovelo devagar até sentir o alongamento do bíceps.' },
      { from: 'start', to: 'start', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Ombro estável, sem compensar com o tronco.' },
    ],
  },
  scene: [{ kind: 'cable', pulley: BAY_PULLEY, attach: 'handR', handle: 'single', column: [-0.2, 0, -1.15] }],
  camera: { target: [0, 1.0, -0.2], distance: 3.0, view: 'side', sideSign: -1 },
  analysis: {
    path: 'handR',
    pathLabel: 'pegador',
    angles: [elbowAngleR],
    torque: { joint: 'elbowR', jointLabel: 'cotovelo', load: 'handR', direction: { kind: 'cable', pulley: BAY_PULLEY }, loadLabel: 'cabo' },
    muscle: { id: 'biceps', side: 'R' },
  },
};
