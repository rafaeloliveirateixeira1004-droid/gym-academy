import type { ExerciseMotion } from '../types';
import { P, fk, fkPair, ik, ikPair, legIkPair, standing } from '../poseKit';
import type { Pose } from '../../engine/types';

/* ============================================================ base: deitado no banco */

export const BENCH_H = 0.44;

/** Pose base em decúbito dorsal sobre banco reto (cabeça para -Z). */
export function supine(over: Partial<Pose> = {}): Pose {
  return {
    root: [0, BENCH_H + 0.115, 0.12],
    pelvis: [-83, 0, 0],
    lumbar: [-5, 0, 0],
    thorax: [-2, 0, 0],
    neck: [6, 0, 0],
    support: { point: [0, BENCH_H, 0], contact: 'back' },
    scapL: [0, -0.9],
    scapR: [0, -0.9],
    ...ikPair([0.4, 1.15, -0.27], [0.6, -1, 0.4], 'world', 180),
    ...legIkPair([0.3, 0.075, 0.62], [0.35, 1, 0.5], { footYaw: 12 }),
    ...over,
  };
}

const benchAngles = [{ id: 'elbow', label: 'Flexão do cotovelo', a: 'shoulderL' as const, b: 'elbowL' as const, c: 'wristL' as const, kind: 'flexion' as const }];

/* ================================================================ SUPINO RETO */

const srTop = supine();
const srBottom = P(srTop, ikPair([0.4, 0.73, -0.15], [0.6, -1, 0.45], 'world', 180));
const srMid = P(srTop, ikPair([0.4, 0.94, -0.21], [0.6, -1, 0.42], 'world', 180));

export const supinoReto: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (barra sobre os ombros)', pose: srTop },
      { id: 'bottom', label: 'Amplitude máxima (barra toca a parte baixa do peito)', pose: srBottom },
      { id: 'mid', label: 'Meio da subida', pose: srMid },
    ],
    segments: [
      { from: 'top', to: 'top', dur: 0.6, phase: 'transition', breath: 'inspire', note: 'Inspire, mantenha as escápulas retraídas e os pés firmes no chão.' },
      { from: 'top', to: 'bottom', dur: 2.0, phase: 'eccentric', breath: 'hold', note: 'Desça a barra até a parte baixa do peito com antebraços verticais.' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Toque leve no peito, sem quicar.' },
      { from: 'bottom', to: 'mid', dur: 0.6, phase: 'concentric', breath: 'hold', note: 'Empurre a barra para cima e levemente em direção aos ombros.' },
      { from: 'mid', to: 'top', dur: 0.6, phase: 'concentric', breath: 'expire', note: 'Finalize com a barra sobre os ombros, sem perder a retração das escápulas.' },
    ],
  },
  scene: [
    { kind: 'bench', pos: [0, BENCH_H, 0] },
    { kind: 'barbell', attach: 'hands', plates: [20, 10] },
  ],
  camera: { target: [0, 0.8, -0.05], distance: 3.0, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'hands',
    pathLabel: 'barra',
    angles: benchAngles,
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'barra' },
    muscle: { id: 'peitoral_est', side: 'L' },
  },
  faults: [
    {
      id: 'quique',
      title: 'Quicar a barra no peito',
      description: 'A descida é rápida e a barra "bate e volta" no peito, usando o rebote para subir.',
      why: 'Transfere a carga para o impacto no tórax, reduz o controle justamente na posição de maior alongamento do peitoral e aumenta o risco de lesão de costelas e ombros.',
      fix: 'Desça em cerca de 2 segundos, toque o peito de leve e só então empurre.',
      keys: {},
      segs: { 1: { dur: 0.45, ease: 'in' }, 2: { dur: 0.04 }, 3: { dur: 0.35 } },
      distractors: ['Pegada muito fechada', 'Pés fora do chão', 'Barra subindo em linha reta'],
      difficulty: 1,
    },
    {
      id: 'cotovelos-90',
      title: 'Cotovelos abertos a 90° do tronco',
      description: 'Os cotovelos ficam alinhados aos ombros (braços em "T"), e a barra desce em direção ao pescoço.',
      why: 'Aumenta a rotação interna e abdução sob carga no fim da descida, posição associada a mais estresse na parte anterior do ombro para muitas pessoas.',
      fix: 'Deixe os cotovelos entre ~45° e 75° do tronco e desça a barra na parte baixa do peito.',
      keys: {
        bottom: (p) => P(p, ikPair([0.42, 0.74, -0.27], [1, -0.4, -0.1], 'world', 180)),
        mid: (p) => P(p, ikPair([0.42, 0.95, -0.27], [1, -0.4, -0.05], 'world', 180)),
      },
      distractors: ['Quadril saindo do banco', 'Pegada muito aberta', 'Descida lenta demais'],
      difficulty: 2,
    },
    {
      id: 'quadril',
      title: 'Quadril saindo do banco',
      description: 'Na subida, o quadril se descola do banco e a lombar arqueia em excesso.',
      why: 'Muda o ângulo do exercício (vira quase um declinado), sobrecarrega a lombar e indica carga acima do que se controla.',
      fix: 'Mantenha glúteos e escápulas apoiados; use uma carga que permita empurrar sem tirar o quadril do banco.',
      keys: {
        bottom: (p) => ({ ...p, root: [p.root[0], p.root[1] + 0.12, p.root[2]], lumbar: [-24, 0, 0] }),
        mid: (p) => ({ ...p, root: [p.root[0], p.root[1] + 0.1, p.root[2]], lumbar: [-20, 0, 0] }),
      },
      distractors: ['Pés muito afastados', 'Barra descendo no pescoço', 'Cotovelos muito fechados'],
      difficulty: 1,
    },
  ],
};

/* ====================================================== SUPINO INCLINADO COM HALTERES */

const INC = 30;
const incHinge: [number, number, number] = [0, 0.45, 0];

function inclined(over: Partial<Pose> = {}): Pose {
  return {
    root: [0, 0.575, 0.03],
    pelvis: [-(90 - INC) + 6, 0, 0],
    lumbar: [-4, 0, 0],
    thorax: [-2, 0, 0],
    neck: [4, 0, 0],
    support: { point: incHinge, normal: [0, Math.cos((INC * Math.PI) / 180), Math.sin((INC * Math.PI) / 180)], contact: 'back' },
    scapL: [0, -0.9],
    scapR: [0, -0.9],
    ...ikPair([0.03, 0.6, 0.02], [0.7, -1, 0.3], 'shoulder', 180),
    ...legIkPair([0.3, 0.075, 0.6], [0.3, 0.8, 1], { footYaw: 12 }),
    ...over,
  };
}
const siTop = inclined();
const siBottom = inclined(ikPair([0.17, 0.03, 0.06], [0.8, -1, 0.25], 'shoulder', 180));
const siMid = inclined(ikPair([0.1, 0.32, 0.04], [0.8, -1, 0.25], 'shoulder', 180));

export const supinoInclinadoHalteres: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (halteres acima dos ombros)', pose: siTop },
      { id: 'bottom', label: 'Amplitude máxima (halteres ao lado do peito)', pose: siBottom },
      { id: 'mid', label: 'Meio da subida', pose: siMid },
    ],
    segments: [
      { from: 'top', to: 'top', dur: 0.5, phase: 'transition', breath: 'inspire', note: 'Escápulas retraídas, peito "aberto", pés firmes.' },
      { from: 'top', to: 'bottom', dur: 2.0, phase: 'eccentric', breath: 'inspire', note: 'Desça os halteres em arco até a linha do peito, antebraços quase verticais.' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Breve pausa no alongamento, sem perder a posição dos ombros.' },
      { from: 'bottom', to: 'mid', dur: 0.6, phase: 'concentric', breath: 'expire', note: 'Empurre para cima aproximando levemente os halteres.' },
      { from: 'mid', to: 'top', dur: 0.6, phase: 'concentric', breath: 'expire', note: 'Finalize sobre os ombros sem bater os halteres.' },
    ],
  },
  scene: [
    { kind: 'bench', pos: incHinge, back: INC },
    { kind: 'dumbbells', hands: 'both', mass: 22 },
  ],
  camera: { target: [0, 0.95, -0.05], distance: 2.9, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'halter',
    angles: benchAngles,
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'halter' },
    muscle: { id: 'peitoral_clav', side: 'L' },
  },
};

/* ================================================================ SUPINO DECLINADO */

const DEC = 20;
function declined(over: Partial<Pose> = {}): Pose {
  return {
    root: [0, 0.66, 0.13],
    pelvis: [-90 - DEC + 6, 0, 0],
    lumbar: [-4, 0, 0],
    thorax: [-2, 0, 0],
    neck: [12, 0, 0],
    support: { point: [0, 0.52, 0.05], normal: [0, Math.cos((DEC * Math.PI) / 180), -Math.sin((DEC * Math.PI) / 180)], contact: 'back' },
    scapL: [0, -0.9],
    scapR: [0, -0.9],
    ...ikPair([0.4, 1.2, -0.2], [0.6, -1, 0.4], 'world', 180),
    ...legIkPair([0.13, 0.69, 0.86], [0.2, 1, 0.3], { footPitch: -20 }),
    ...over,
  };
}
const sdTop = declined();
const sdBottom = declined(ikPair([0.4, 0.73, -0.05], [0.6, -1, 0.5], 'world', 180));

export const supinoDeclinado: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (barra sobre a linha do peito)', pose: sdTop },
      { id: 'bottom', label: 'Amplitude máxima (barra na parte baixa do peito)', pose: sdBottom },
    ],
    segments: [
      { from: 'top', to: 'top', dur: 0.5, phase: 'transition', breath: 'inspire', note: 'Pernas presas nos rolos, escápulas retraídas.' },
      { from: 'top', to: 'bottom', dur: 1.9, phase: 'eccentric', breath: 'hold', note: 'Desça a barra em direção à parte inferior do peito.' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Toque leve, sem rebote.' },
      { from: 'bottom', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Empurre de volta, quase vertical.' },
    ],
  },
  scene: [
    { kind: 'bench', pos: [0, 0.52, 0.05], decline: DEC },
    { kind: 'barbell', attach: 'hands', plates: [20] },
  ],
  camera: { target: [0, 0.85, 0.0], distance: 3.0, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'hands',
    pathLabel: 'barra',
    angles: benchAngles,
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'barra' },
    muscle: { id: 'peitoral_est', side: 'L' },
  },
};

/* ================================================================ CRUCIFIXO (halteres) */

const cfTop = supine({ ...fkPair(-4, 90, -90, 16, 90) });
const cfBottom = supine({ ...fkPair(84, 86, -90, 22, 90) });
const cfMid = supine({ ...fkPair(40, 89, -90, 19, 90) });

export const crucifixo: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (halteres sobre o peito)', pose: cfTop },
      { id: 'mid', label: 'Meio do arco', pose: cfMid },
      { id: 'bottom', label: 'Amplitude máxima (braços abertos na linha do peito)', pose: cfBottom },
    ],
    segments: [
      { from: 'top', to: 'mid', dur: 1.0, phase: 'eccentric', breath: 'inspire', note: 'Abra os braços em arco, cotovelos levemente flexionados e fixos.', ease: 'in' },
      { from: 'mid', to: 'bottom', dur: 1.0, phase: 'eccentric', breath: 'inspire', note: 'Desça até sentir o peitoral alongado, sem ultrapassar a linha dos ombros.', ease: 'out' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Pausa curta no alongamento.' },
      { from: 'bottom', to: 'mid', dur: 0.7, phase: 'concentric', breath: 'expire', note: '"Abrace" o ar: o movimento ocorre no ombro, não no cotovelo.', ease: 'in' },
      { from: 'mid', to: 'top', dur: 0.6, phase: 'concentric', breath: 'expire', note: 'Feche o arco sobre o peito.', ease: 'out' },
    ],
  },
  scene: [
    { kind: 'bench', pos: [0, BENCH_H, 0] },
    { kind: 'dumbbells', hands: 'both', mass: 12 },
  ],
  camera: { target: [0, 0.8, -0.15], distance: 3.0, view: 'front', sideSign: 1, height: 0.6 },
  analysis: {
    path: 'handL',
    pathLabel: 'halter',
    angles: [{ id: 'shoulder', label: 'Abdução horizontal do ombro', a: 'handR', b: 'shoulderL', c: 'handL', kind: 'raw' }],
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'handL', direction: { kind: 'gravity' }, loadLabel: 'halter' },
    muscle: { id: 'peitoral_est', side: 'L' },
  },
};

/* ================================================================ CROSSOVER */

const coBase = standing({
  root: [0, 0.975, 0.05],
  pelvis: [12, 0, 0],
  lumbar: [-2, 0, 0],
  thorax: [4, 0, 0],
  neck: [-6, 0, 0],
  scapL: [0, -0.4],
  scapR: [0, -0.4],
  ...legIkPair([0.14, 0.075, 0.05], [0.2, 0, 1], { footYaw: 10 }),
});
const coOpen = P(coBase, { ...fkPair(100, 105, -70, 22, 90) });
const coClosed = P(coBase, { ...fkPair(4, 62, -70, 18, 90), scapL: [0, 0.4], scapR: [0, 0.4] });
const coMid = P(coBase, { ...fkPair(55, 86, -70, 20, 90) });
const PULLEY_L: [number, number, number] = [1.05, 2.05, -0.48];
const PULLEY_R: [number, number, number] = [-1.05, 2.05, -0.48];

export const crossover: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'open', label: 'Posição inicial (braços abertos, peitoral alongado)', pose: coOpen },
      { id: 'mid', label: 'Meio do arco', pose: coMid },
      { id: 'closed', label: 'Posição final (mãos à frente do quadril/peito)', pose: coClosed },
    ],
    segments: [
      { from: 'open', to: 'mid', dur: 0.6, phase: 'concentric', breath: 'expire', note: 'Traga as mãos em arco para baixo e para dentro.', ease: 'in' },
      { from: 'mid', to: 'closed', dur: 0.6, phase: 'concentric', breath: 'expire', note: 'Cotovelos com leve flexão fixa; o movimento é do ombro.', ease: 'out' },
      { from: 'closed', to: 'closed', dur: 0.35, phase: 'isometric', breath: 'hold', note: 'Pausa com o peitoral contraído.' },
      { from: 'closed', to: 'open', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Volte controlando até sentir o alongamento, sem deixar o ombro "cair" para frente.' },
    ],
  },
  scene: [
    { kind: 'crossoverFrame', pos: [0, 0, -0.62] },
    { kind: 'cable', pulley: PULLEY_L, attach: 'handL', handle: 'single' },
    { kind: 'cable', pulley: PULLEY_R, attach: 'handR', handle: 'single' },
  ],
  camera: { target: [0, 1.25, -0.1], distance: 3.6, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'pegador',
    angles: [{ id: 'shoulder', label: 'Ângulo entre os braços', a: 'handR', b: 'sternum', c: 'handL', kind: 'raw' }],
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'handL', direction: { kind: 'cable', pulley: PULLEY_L }, loadLabel: 'cabo' },
    muscle: { id: 'peitoral_est', side: 'L' },
  },
};

/* ================================================================ PECK DECK (voador) */

export function seated(over: Partial<Pose> = {}, seatY = 0.48, z = 0): Pose {
  return {
    root: [0, seatY + 0.115, z],
    support: { point: [0, seatY, z], contact: 'seat' },
    pelvis: [-4, 0, 0],
    lumbar: [-3, 0, 0],
    thorax: [0, 0, 0],
    neck: [0, 0, 0],
    scapL: [0, -0.4],
    scapR: [0, -0.4],
    ...fkPair(10, 6, 0, 10, 90),
    ...legIkPair([0.17, 0.075, z + 0.5], [0.25, 0.4, 1], { footYaw: 10 }),
    ...over,
  };
}

const pdOpen = seated({ ...fkPair(102, 86, -80, 14, 90), scapL: [0, -0.8], scapR: [0, -0.8] });
const pdClosed = seated({ ...fkPair(8, 86, -80, 12, 90), scapL: [0, -0.1], scapR: [0, -0.1] });

export const peckDeck: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'open', label: 'Posição inicial (braços abertos)', pose: pdOpen },
      { id: 'closed', label: 'Posição final (mãos à frente do peito)', pose: pdClosed },
    ],
    segments: [
      { from: 'open', to: 'closed', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Aproxime os braços em arco, peito aberto e costas no encosto.' },
      { from: 'closed', to: 'closed', dur: 0.35, phase: 'isometric', breath: 'hold', note: 'Contraia o peitoral sem projetar os ombros para frente.' },
      { from: 'closed', to: 'open', dur: 1.9, phase: 'eccentric', breath: 'inspire', note: 'Volte controlando até a linha dos ombros (ou um pouco atrás, se confortável).' },
    ],
  },
  scene: [{ kind: 'pecDeck', pos: [0, 0.48, 0] }],
  camera: { target: [0, 1.1, 0], distance: 3.0, view: 'front', sideSign: 1, height: 0.9 },
  analysis: {
    path: 'handL',
    pathLabel: 'pegador',
    angles: [{ id: 'shoulder', label: 'Ângulo entre os braços', a: 'handR', b: 'sternum', c: 'handL', kind: 'raw' }],
    muscle: { id: 'peitoral_est', side: 'L' },
  },
};

export { ik, fk };
