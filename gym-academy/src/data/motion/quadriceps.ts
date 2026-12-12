import type { ExerciseMotion } from '../types';
import { DIM, P, ik, ikPair, legFkPair, legIkPair, standing } from '../poseKit';
import { seated } from './peitoral';
import type { Pose } from '../../engine/types';

const MIDFOOT = 0.06;
const kneeAngleL = { id: 'knee', label: 'Flexão do joelho', a: 'hipL' as const, b: 'kneeL' as const, c: 'ankleL' as const, kind: 'flexion' as const };
const hipAngleL = { id: 'hip', label: 'Flexão do quadril', a: 'shoulderL' as const, b: 'hipL' as const, c: 'kneeL' as const, kind: 'flexion' as const };

/* ================================================================ AGACHAMENTO LIVRE */

const sqArms = {
  armL: ik([0.38, 0.265, -0.115], [0.2, -1, -0.5], 'thorax', 180),
  armR: ik([-0.38, 0.265, -0.115], [-0.2, -1, -0.5], 'thorax', 180),
};

const sqTop: Pose = standing({
  root: [0, 0.985, 0],
  pelvis: [3, 0, 0],
  lumbar: [-4, 0, 0],
  thorax: [2, 0, 0],
  neck: [-2, 0, 0],
  scapL: [0, -0.6],
  scapR: [0, -0.6],
  ...sqArms,
  ...legIkPair([0.15, DIM.ankleH, 0], [0.35, 0, 1], { footYaw: 18 }),
  balance: { point: 'barBack', target: MIDFOOT },
});
const sqMid: Pose = P(sqTop, { root: [0, 0.7, 0], pelvis: [30, 0, 0], lumbar: [-3, 0, 0], neck: [-9, 0, 0] });
const sqBottom: Pose = P(sqTop, { root: [0, 0.46, 0], pelvis: [44, 0, 0], lumbar: [-2, 0, 0], neck: [-12, 0, 0] });

export const agachamentoLivre: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (em pé, tronco firme)', pose: sqTop },
      { id: 'mid', label: 'Meio da descida', pose: sqMid },
      { id: 'bottom', label: 'Amplitude máxima (coxas paralelas ou abaixo)', pose: sqBottom },
    ],
    segments: [
      { from: 'top', to: 'top', dur: 0.7, phase: 'transition', breath: 'inspire', note: 'Inspire e contraia o abdômen (bracing) antes de descer.' },
      { from: 'top', to: 'mid', dur: 1.0, phase: 'eccentric', breath: 'hold', note: 'Quadril e joelhos flexionam juntos; joelhos acompanham a direção dos pés.', ease: 'in' },
      { from: 'mid', to: 'bottom', dur: 0.9, phase: 'eccentric', breath: 'hold', note: 'Desça controlando até a profundidade em que a coluna continua estável.', ease: 'out' },
      { from: 'bottom', to: 'bottom', dur: 0.25, phase: 'isometric', breath: 'hold', note: 'Transição controlada, sem "quicar".' },
      { from: 'bottom', to: 'mid', dur: 0.8, phase: 'concentric', breath: 'hold', note: 'Empurre o chão com o pé inteiro; quadril e ombros sobem juntos.', ease: 'in' },
      { from: 'mid', to: 'top', dur: 0.8, phase: 'concentric', breath: 'expire', note: 'Expire depois do ponto mais difícil e estenda quadril e joelhos.', ease: 'out' },
    ],
  },
  scene: [
    { kind: 'squatRack', pos: [0, 0, -0.1] },
    { kind: 'barbell', attach: 'barBack', plates: [20, 10] },
  ],
  camera: { target: [0, 0.95, 0], distance: 3.4, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'barBack',
    pathLabel: 'barra',
    angles: [kneeAngleL, hipAngleL],
    torque: { joint: 'kneeL', jointLabel: 'joelho', load: 'barBack', direction: { kind: 'gravity' }, loadLabel: 'barra' },
    muscle: { id: 'gluteo_max', side: 'L' },
  },
  faults: [
    {
      id: 'valgo',
      title: 'Joelhos colapsando para dentro (valgo)',
      description: 'Na subida, os joelhos se aproximam e "caem" para dentro em relação aos pés.',
      why: 'Desalinha joelho e pé e desloca a carga para estruturas mediais; costuma indicar carga alta demais ou controle insuficiente de quadril.',
      fix: 'Empurre os joelhos na direção da ponta dos pés ("abra o chão"), ajuste a abertura/rotação dos pés e reduza a carga.',
      keys: {
        bottom: (p) => ({ ...p, ...legIkPair([0.15, DIM.ankleH, 0], [-0.55, 0, 1], { footYaw: 18 }) }),
        mid: (p) => ({ ...p, ...legIkPair([0.15, DIM.ankleH, 0], [-0.75, 0, 1], { footYaw: 18 }) }),
      },
      distractors: ['Calcanhares levantando', 'Coluna arredondada no fundo', 'Barra muito alta nas costas'],
      difficulty: 1,
    },
    {
      id: 'calcanhar',
      title: 'Calcanhares saindo do chão',
      description: 'No fundo do agachamento, o peso vai para a ponta dos pés e os calcanhares levantam.',
      why: 'A base de apoio diminui, o equilíbrio piora e a carga se desloca para a frente; muitas vezes indica pouca mobilidade de tornozelo ou postura desequilibrada.',
      fix: 'Distribua o peso no pé inteiro (meio do pé), trabalhe a mobilidade de tornozelo ou use calçado com elevação leve no calcanhar; reduza a profundidade até controlar.',
      keys: {
        bottom: (p) => ({ ...p, ...legIkPair([0.15, 0.0, 0.03], [0.35, 0, 1], { footYaw: 18, contact: 'ball', footPitch: 28 }), balance: { point: 'barBack', target: MIDFOOT + 0.07 } }),
      },
      distractors: ['Joelhos para dentro', 'Olhar para cima', 'Pés muito afastados'],
      difficulty: 1,
    },
    {
      id: 'lombar',
      title: 'Perda de neutralidade lombar no fundo',
      description: 'No fundo, a pelve "gira para baixo" e a lombar se arredonda sob a barra (o chamado butt wink acentuado).',
      why: 'Uma pequena variação é comum, mas a flexão lombar evidente com carga alta reduz a estabilidade do tronco; o ideal é descer só até onde a coluna se mantém controlada.',
      fix: 'Limite a profundidade ao ponto em que a pelve permanece estável, mantenha o bracing e ajuste a postura dos pés.',
      keys: {
        bottom: (p) => ({ ...p, root: [p.root[0], p.root[1] - 0.06, p.root[2]], pelvis: [26, 0, 0], lumbar: [26, 0, 0], thorax: [6, 0, 0] }),
      },
      distractors: ['Calcanhares levantando', 'Joelhos passando da ponta dos pés', 'Barra muito baixa'],
      difficulty: 3,
    },
    {
      id: 'tronco',
      title: 'Quadril sobe antes dos ombros ("bom-dia")',
      description: 'Na saída do fundo, o quadril sobe rápido e o tronco inclina demais, como um "bom-dia".',
      why: 'Transfere a maior parte do esforço para os extensores do quadril e da coluna, reduzindo o trabalho do quadríceps e aumentando a demanda lombar.',
      fix: 'Suba com quadril e ombros juntos, empurrando o chão com o pé inteiro; reduza a carga.',
      keys: {
        mid: (p) => ({ ...p, root: [p.root[0], 0.64, p.root[2]], pelvis: [62, 0, 0], lumbar: [2, 0, 0] }),
      },
      distractors: ['Joelhos para dentro', 'Calcanhares levantando', 'Descida rápida'],
      difficulty: 2,
    },
  ],
};

/* ================================================================ LEG PRESS 45° */

const LP_POS: [number, number, number] = [0, 0.5, 0];
const LP_DIR: [number, number, number] = [0, Math.SQRT1_2, Math.SQRT1_2];
const lpFoot = (s: number): [number, number, number] => [0.16, 0.86 + LP_DIR[1] * s, 0.62 + LP_DIR[2] * s];
const lpBase: Pose = {
  root: [0, 0.62, 0.06],
  pelvis: [-52, 0, 0],
  lumbar: [-2, 0, 0],
  thorax: [-2, 0, 0],
  neck: [16, 0, 0],
  scapL: [0, -0.2],
  scapR: [0, -0.2],
  support: { point: [0, 0.5, 0.0], normal: [0, Math.cos(0.95), Math.sin(0.95)], contact: 'back' },
  ...ikPair([0.3, 0.56, 0.22], [0.5, -1, -0.5], 'world', 90),
  ...legIkPair(lpFoot(0), [0.25, 0.3, 1], { footTilt: -135, footYaw: 10 }),
};
const lpTop = P(lpBase, legIkPair(lpFoot(0.2), [0.25, 0.3, 1], { footTilt: -135, footYaw: 10 }));
const lpBottom = P(lpBase, legIkPair(lpFoot(-0.32), [0.35, 0.6, 1], { footTilt: -135, footYaw: 10 }));

export const legPress45: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (joelhos estendidos, sem travar)', pose: lpTop },
      { id: 'bottom', label: 'Amplitude máxima (joelhos ~90° ou mais, lombar apoiada)', pose: lpBottom },
    ],
    segments: [
      { from: 'top', to: 'top', dur: 0.5, phase: 'transition', breath: 'inspire', note: 'Costas e quadril bem apoiados; pés no centro da plataforma.' },
      { from: 'top', to: 'bottom', dur: 2.0, phase: 'eccentric', breath: 'hold', note: 'Desça a plataforma flexionando os joelhos sem tirar o quadril do banco.' },
      { from: 'bottom', to: 'bottom', dur: 0.25, phase: 'isometric', breath: 'hold', note: 'Pare antes de a pelve "enrolar".' },
      { from: 'bottom', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Empurre com o pé inteiro até quase estender os joelhos.' },
    ],
  },
  scene: [{ kind: 'legPress', pos: LP_POS }],
  camera: { target: [0, 0.95, 0.5], distance: 3.4, view: 'side', sideSign: 1 },
  analysis: {
    path: 'soleL',
    pathLabel: 'plataforma',
    angles: [kneeAngleL, hipAngleL],
    muscle: { id: 'vasto_lateral', side: 'L' },
  },
  faults: [
    {
      id: 'lombar',
      title: 'Quadril saindo do banco no fundo',
      description: 'Na parte mais baixa, a pelve gira e a lombar se descola do encosto.',
      why: 'A lombar passa a fletir sob a carga da plataforma; é um sinal de que a amplitude ultrapassou o que o quadril permite com a coluna apoiada.',
      fix: 'Reduza a amplitude até o ponto em que o quadril continua apoiado, ou ajuste a posição dos pés (mais alto na plataforma).',
      keys: {
        bottom: (p) => ({ ...p, pelvis: [-34, 0, 0], lumbar: [22, 0, 0], ...legIkPair(lpFoot(-0.44), [0.35, 0.6, 1], { footTilt: -135, footYaw: 10 }) }),
      },
      distractors: ['Pés no centro da plataforma', 'Joelhos alinhados com os pés', 'Mãos nos pegadores'],
      difficulty: 2,
    },
    {
      id: 'travar',
      title: 'Travar os joelhos no topo',
      description: 'Ao final da subida, os joelhos estendem por completo e "estalam" para trás.',
      why: 'Transfere a carga da musculatura para a articulação e pode levar à hiperextensão do joelho com cargas altas.',
      fix: 'Pare a extensão um pouco antes do bloqueio total e mantenha a tensão no quadríceps.',
      keys: {
        top: (p) => P(p, legIkPair(lpFoot(0.32), [0.25, 0.3, 1], { footTilt: -135, footYaw: 10 })),
      },
      segs: { 3: { dur: 0.6, ease: 'in' } },
      distractors: ['Lombar apoiada', 'Descida controlada', 'Pés afastados na largura do quadril'],
      difficulty: 1,
    },
  ],
};

/* ================================================================ CADEIRA EXTENSORA */

const EXT_SEAT = 0.55;
const ceBase: Pose = seated(
  {
    root: [0, EXT_SEAT + 0.115, -0.2],
    pelvis: [-12, 0, 0],
    lumbar: [-2, 0, 0],
    thorax: [0, 0, 0],
    ...ikPair([0.27, EXT_SEAT + 0.04, -0.02], [0.6, -0.2, -1], 'world', 90),
  },
  EXT_SEAT,
  -0.2,
);
const ceDown = P(ceBase, legFkPair(4, 82, 0, 92, 8));
const ceUp = P(ceBase, legFkPair(4, 82, 0, 6, 8));

export const cadeiraExtensora: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'down', label: 'Posição inicial (joelhos ~90°)', pose: ceDown },
      { id: 'up', label: 'Posição final (joelhos estendidos)', pose: ceUp },
    ],
    segments: [
      { from: 'down', to: 'up', dur: 1.0, phase: 'concentric', breath: 'expire', note: 'Estenda os joelhos sem tirar o quadril do assento.' },
      { from: 'up', to: 'up', dur: 0.5, phase: 'isometric', breath: 'hold', note: 'Segure a contração do quadríceps por um instante.' },
      { from: 'up', to: 'down', dur: 2.0, phase: 'eccentric', breath: 'inspire', note: 'Desça controlando até ~90° de flexão.' },
      { from: 'down', to: 'down', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Sem deixar o peso "bater" na pilha.' },
    ],
  },
  scene: [{ kind: 'legExtension', pos: [0, EXT_SEAT, -0.08] }],
  camera: { target: [0, 0.75, 0.05], distance: 2.8, view: 'side', sideSign: 1 },
  analysis: {
    path: 'shinFrontL',
    pathLabel: 'rolo',
    angles: [kneeAngleL],
    muscle: { id: 'reto_femoral', side: 'L' },
  },
  faults: [
    {
      id: 'chute',
      title: 'Chutar o peso (impulso)',
      description: 'A subida é explosiva com o quadril saindo do banco, e a descida é solta.',
      why: 'O impulso tira a tensão do quadríceps no trecho final e a descida sem controle elimina a fase excêntrica, aumentando o estresse articular.',
      fix: 'Suba em ~1 s, segure no topo e desça em ~2 s com o quadril apoiado; reduza a carga.',
      keys: {
        up: (p) => ({ ...p, root: [p.root[0], p.root[1] + 0.05, p.root[2]], pelvis: [-24, 0, 0], support: undefined }),
      },
      segs: { 0: { dur: 0.35, ease: 'out' }, 1: { dur: 0.05 }, 2: { dur: 0.6, ease: 'in' } },
      distractors: ['Mãos nos pegadores', 'Rolo acima do tornozelo', 'Encosto ajustado'],
      difficulty: 1,
    },
  ],
};

/* ================================================================ AGACHAMENTO NO SMITH */

const RAIL_Z = 0.0;
const smTop: Pose = standing({
  root: [0, 0.985, 0],
  pelvis: [2, 0, 0],
  lumbar: [-4, 0, 0],
  thorax: [0, 0, 0],
  scapL: [0, -0.6],
  scapR: [0, -0.6],
  ...sqArms,
  ...legIkPair([0.15, DIM.ankleH, 0.14], [0.35, 0, 1], { footYaw: 15 }),
  balance: { point: 'barBack', target: RAIL_Z },
});
const smBottom: Pose = P(smTop, { root: [0, 0.48, 0], pelvis: [30, 0, 0], lumbar: [-2, 0, 0], neck: [-8, 0, 0] });
const smMid: Pose = P(smTop, { root: [0, 0.72, 0], pelvis: [18, 0, 0], lumbar: [-3, 0, 0] });

export const agachamentoSmith: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (barra destravada, pés levemente à frente)', pose: smTop },
      { id: 'mid', label: 'Meio da descida', pose: smMid },
      { id: 'bottom', label: 'Amplitude máxima', pose: smBottom },
    ],
    segments: [
      { from: 'top', to: 'top', dur: 0.6, phase: 'transition', breath: 'inspire', note: 'Inspire e firme o tronco.' },
      { from: 'top', to: 'mid', dur: 1.0, phase: 'eccentric', breath: 'hold', note: 'A barra desce em linha reta guiada pelo trilho.', ease: 'in' },
      { from: 'mid', to: 'bottom', dur: 0.9, phase: 'eccentric', breath: 'hold', note: 'Com os pés à frente, o tronco fica mais vertical.', ease: 'out' },
      { from: 'bottom', to: 'bottom', dur: 0.25, phase: 'isometric', breath: 'hold', note: 'Sem relaxar no fundo.' },
      { from: 'bottom', to: 'top', dur: 1.4, phase: 'concentric', breath: 'expire', note: 'Empurre o chão e estenda quadril e joelhos.' },
    ],
  },
  scene: [{ kind: 'smith', pos: [0, 0, RAIL_Z] }],
  camera: { target: [0, 0.95, 0], distance: 3.4, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'barBack',
    pathLabel: 'barra',
    angles: [kneeAngleL, hipAngleL],
    torque: { joint: 'kneeL', jointLabel: 'joelho', load: 'barBack', direction: { kind: 'gravity' }, loadLabel: 'barra' },
    muscle: { id: 'vasto_lateral', side: 'L' },
  },
};
