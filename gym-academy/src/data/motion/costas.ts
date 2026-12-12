import type { ExerciseMotion } from '../types';
import { DIM, P, fkPair, ik, ikPair, legFkPair, legIkPair, standing } from '../poseKit';
import { seated, supine, BENCH_H } from './peitoral';
import type { Pose } from '../../engine/types';

/* ================================================================ PUXADA ALTA */

const LAT_SEAT = 0.48;
const LAT_PULLEY: [number, number, number] = [0, 2.3, 0.05];
const puxBase: Pose = seated(
  {
    pelvis: [-8, 0, 0],
    lumbar: [-4, 0, 0],
    thorax: [-2, 0, 0],
    neck: [-8, 0, 0],
    ...legIkPair([0.16, DIM.ankleH, 0.46], [0.25, 0.3, 1], { footYaw: 8 }),
  },
  LAT_SEAT,
);
const puxTop = P(puxBase, { ...ikPair([0.4, 0.6, 0.1], [0.9, -0.4, 0.15], 'shoulder', 180), scapL: [0.9, 0.2], scapR: [0.9, 0.2] });
const puxBottom = P(puxBase, { ...ikPair([0.36, 0.03, 0.2], [0.6, -1, -0.5], 'shoulder', 180), scapL: [-0.6, -0.9], scapR: [-0.6, -0.9] });
const puxMid = P(puxBase, { ...ikPair([0.42, 0.32, 0.17], [0.9, -0.8, -0.1], 'shoulder', 180), scapL: [0, -0.4], scapR: [0, -0.4] });

export const puxadaAlta: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (braços estendidos, escápulas elevadas)', pose: puxTop },
      { id: 'mid', label: 'Meio do movimento (escápulas já deprimidas)', pose: puxMid },
      { id: 'bottom', label: 'Posição final (barra na altura do queixo/parte alta do peito)', pose: puxBottom },
    ],
    segments: [
      { from: 'top', to: 'mid', dur: 0.6, phase: 'concentric', breath: 'expire', note: 'Comece "baixando" as escápulas e puxe os cotovelos em direção ao quadril.', ease: 'in' },
      { from: 'mid', to: 'bottom', dur: 0.6, phase: 'concentric', breath: 'expire', note: 'Leve a barra à frente do rosto até o queixo/peito alto, tronco levemente inclinado.', ease: 'out' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Pausa curta com as escápulas aduzidas e deprimidas.' },
      { from: 'bottom', to: 'top', dur: 1.9, phase: 'eccentric', breath: 'inspire', note: 'Suba controlando até estender os braços e sentir o latíssimo alongado.' },
    ],
  },
  scene: [
    { kind: 'latMachine', pos: [0, LAT_SEAT, 0] },
    { kind: 'cable', pulley: LAT_PULLEY, attach: 'hands', handle: 'lat', frame: false },
  ],
  camera: { target: [0, 1.25, 0.05], distance: 3.4, view: 'back', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'pegada',
    angles: [{ id: 'shoulder', label: 'Elevação do braço (ombro)', a: 'elbowL', b: 'shoulderL', c: 'hipL', kind: 'raw' }],
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'handL', direction: { kind: 'cable', pulley: LAT_PULLEY }, loadLabel: 'cabo' },
    muscle: { id: 'latissimo', side: 'L' },
  },
  faults: [
    {
      id: 'nuca',
      title: 'Puxar por trás da nuca',
      description: 'A barra desce atrás da cabeça, com o pescoço projetado para frente.',
      why: 'Exige muita rotação externa e abdução do ombro sob carga e flexão do pescoço; não traz vantagem de ativação do latíssimo em relação à puxada pela frente.',
      fix: 'Puxe a barra pela frente, até a altura do queixo/peito alto, com o tronco levemente inclinado para trás.',
      keys: {
        bottom: (p) => ({ ...p, pelvis: [2, 0, 0], neck: [28, 0, 0], ...ikPair([0.4, 0.05, -0.13], [1, -0.4, 0.1], 'shoulder', 180) }),
        mid: (p) => ({ ...p, pelvis: [0, 0, 0], neck: [18, 0, 0], ...ikPair([0.42, 0.32, -0.04], [1, -0.5, 0.1], 'shoulder', 180) }),
      },
      distractors: ['Pegada fechada demais', 'Descida lenta', 'Pés apoiados no chão'],
      difficulty: 1,
    },
    {
      id: 'balanco',
      title: 'Jogar o tronco para trás',
      description: 'O tronco inclina muito para trás e "puxa" a barra com o balanço do corpo.',
      why: 'Transforma a puxada em uma remada com impulso, reduz o trabalho controlado do latíssimo e sobrecarrega a lombar.',
      fix: 'Mantenha uma inclinação pequena e fixa (cerca de 10–20°) e reduza a carga.',
      keys: {
        bottom: (p) => ({ ...p, pelvis: [-42, 0, 0], lumbar: [-14, 0, 0] }),
        mid: (p) => ({ ...p, pelvis: [-32, 0, 0], lumbar: [-10, 0, 0] }),
      },
      segs: { 0: { dur: 0.35 }, 1: { dur: 0.35 } },
      distractors: ['Barra atrás da nuca', 'Cotovelos para trás', 'Pegada supinada'],
      difficulty: 2,
    },
  ],
};

/* ================================================================ BARRA FIXA */

const BAR_Y = 2.3;
const bfHang: Pose = {
  root: [0, BAR_Y - 1.03, -0.02],
  pelvis: [4, 0, 0],
  lumbar: [0, 0, 0],
  thorax: [-4, 0, 0],
  neck: [-6, 0, 0],
  scapL: [1, 0.3],
  scapR: [1, 0.3],
  ...ikPair([0.36, BAR_Y, 0], [1, 0, 0], 'world', 180),
  ...legFkPair(0, -6, 0, 40, -20),
};
const bfTop: Pose = P(bfHang, {
  root: [0, BAR_Y - 0.6, -0.16],
  pelvis: [10, 0, 0],
  lumbar: [-6, 0, 0],
  thorax: [-10, 0, 0],
  neck: [-10, 0, 0],
  scapL: [-0.8, -1],
  scapR: [-0.8, -1],
  ...ikPair([0.36, BAR_Y, 0], [0.6, -1, -0.6], 'world', 180),
});
const bfMid: Pose = P(bfHang, {
  root: [0, BAR_Y - 0.86, -0.1],
  pelvis: [7, 0, 0],
  thorax: [-7, 0, 0],
  scapL: [-0.4, -0.6],
  scapR: [-0.4, -0.6],
  ...ikPair([0.36, BAR_Y, 0], [1, -0.6, -0.3], 'world', 180),
});

export const barraFixa: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'hang', label: 'Posição inicial (suspensão com braços estendidos)', pose: bfHang },
      { id: 'mid', label: 'Escápulas deprimidas, cotovelos descendo', pose: bfMid },
      { id: 'top', label: 'Posição final (queixo acima da barra)', pose: bfTop },
    ],
    segments: [
      { from: 'hang', to: 'mid', dur: 0.7, phase: 'concentric', breath: 'expire', note: 'Inicie deprimindo as escápulas e puxe os cotovelos para baixo e para trás.', ease: 'in' },
      { from: 'mid', to: 'top', dur: 0.6, phase: 'concentric', breath: 'expire', note: 'Leve o peito em direção à barra até o queixo passar dela.', ease: 'out' },
      { from: 'top', to: 'top', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Pausa curta, sem balançar.' },
      { from: 'top', to: 'hang', dur: 1.9, phase: 'eccentric', breath: 'inspire', note: 'Desça controlando até estender os braços totalmente.' },
      { from: 'hang', to: 'hang', dur: 0.4, phase: 'transition', breath: 'natural', note: 'Corpo estável antes da próxima repetição.' },
    ],
  },
  scene: [{ kind: 'pullupBar', pos: [0, BAR_Y, 0], width: 1.2 }],
  camera: { target: [0, 1.65, 0], distance: 3.6, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'chin',
    pathLabel: 'queixo',
    angles: [{ id: 'elbow', label: 'Flexão do cotovelo', a: 'shoulderL', b: 'elbowL', c: 'wristL', kind: 'flexion' }],
    muscle: { id: 'latissimo', side: 'L' },
  },
  faults: [
    {
      id: 'parcial',
      title: 'Repetições parciais (sem estender os braços)',
      description: 'O corpo nunca desce até a suspensão completa e também não leva o queixo acima da barra.',
      why: 'Reduz a amplitude — especialmente a parte em que o latíssimo está mais alongado — e dificulta acompanhar a evolução de forma honesta.',
      fix: 'Desça até estender os cotovelos (mantendo o ombro ativo) e suba até o queixo passar a barra. Se não conseguir, use elástico, máquina assistida ou negativas.',
      keys: {
        hang: (p) => P(p, { root: [p.root[0], p.root[1] + 0.2, p.root[2] - 0.03], scapL: [-0.2, -0.4], scapR: [-0.2, -0.4], ...ikPair([0.36, BAR_Y, 0], [1, -0.6, -0.3], 'world', 180) }),
        top: (p) => P(p, { root: [p.root[0], p.root[1] - 0.14, p.root[2]] }),
      },
      distractors: ['Pegada supinada', 'Pernas cruzadas', 'Descida controlada'],
      difficulty: 1,
    },
  ],
};

/* ================================================================ REMADA CURVADA */

const MIDFOOT = 0.06;
const rcBase = standing({
  root: [0, 0.94, 0],
  pelvis: [52, 0, 0],
  lumbar: [-2, 0, 0],
  thorax: [-2, 0, 0],
  neck: [-22, 0, 0],
  ...legIkPair([0.14, DIM.ankleH, 0], [0.25, 0, 1], { footYaw: 10 }),
  balance: { point: 'shoulders', target: MIDFOOT - 0.01 },
});
const rcStart = P(rcBase, { ...ikPair([0.07, -0.6, 0.02], [0.3, 0, -1], 'shoulder', 180), scapL: [0, 0.6], scapR: [0, 0.6] });
const rcTop = P(rcBase, { ...ikPair([0.08, -0.27, -0.24], [0.4, 0.6, -1], 'shoulder', 180), scapL: [0, -1], scapR: [0, -1] });

export const remadaCurvada: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'start', label: 'Posição inicial (tronco inclinado, braços estendidos)', pose: rcStart },
      { id: 'top', label: 'Posição final (barra junto ao abdômen)', pose: rcTop },
    ],
    segments: [
      { from: 'start', to: 'top', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Puxe a barra em direção ao umbigo, levando os cotovelos para trás.' },
      { from: 'top', to: 'top', dur: 0.35, phase: 'isometric', breath: 'hold', note: 'Aperte as escápulas sem levantar o tronco.' },
      { from: 'top', to: 'start', dur: 1.8, phase: 'eccentric', breath: 'inspire', note: 'Desça a barra controlando, mantendo a inclinação do tronco.' },
      { from: 'start', to: 'start', dur: 0.35, phase: 'transition', breath: 'natural', note: 'Coluna neutra e abdômen firme antes de repetir.' },
    ],
  },
  scene: [{ kind: 'barbell', attach: 'hands', plates: [20] }],
  camera: { target: [0, 0.9, 0], distance: 3.0, view: 'side', sideSign: 1 },
  analysis: {
    path: 'hands',
    pathLabel: 'barra',
    angles: [{ id: 'hip', label: 'Inclinação do tronco (ângulo do quadril)', a: 'shoulderL', b: 'hipL', c: 'kneeL', kind: 'raw' }],
    torque: { joint: 'hipL', jointLabel: 'quadril', load: 'hands', direction: { kind: 'gravity' }, loadLabel: 'barra' },
    muscle: { id: 'latissimo', side: 'L' },
  },
  faults: [
    {
      id: 'coluna',
      title: 'Coluna arredondada',
      description: 'A coluna torácica e a lombar flexionam ("costas de gato") enquanto a barra é puxada.',
      why: 'Muda a distribuição de carga para os tecidos passivos da coluna e dificulta manter a posição; o objetivo é treinar as costas com o tronco estável.',
      fix: 'Mantenha a coluna em posição neutra e firme (bracing). Se não conseguir, reduza a carga ou use uma remada com apoio de peito.',
      keys: {
        start: (p) => ({ ...p, lumbar: [22, 0, 0], thorax: [24, 0, 0], neck: [-30, 0, 0] }),
        top: (p) => ({ ...p, lumbar: [18, 0, 0], thorax: [20, 0, 0], neck: [-28, 0, 0] }),
      },
      distractors: ['Pegada pronada', 'Joelhos levemente flexionados', 'Barra indo ao umbigo'],
      difficulty: 1,
    },
    {
      id: 'tronco-sobe',
      title: 'Tronco subindo a cada repetição',
      description: 'O tronco se ergue durante a puxada, usando o quadril para "roubar" a carga.',
      why: 'O torque deixa de ser vencido pelas costas e passa a ser gerado pelo impulso do quadril; a amplitude efetiva para o latíssimo diminui.',
      fix: 'Fixe a inclinação do tronco (cerca de 30–60° da horizontal) e use uma carga que permita puxar sem levantar.',
      keys: {
        top: (p) => ({ ...p, pelvis: [22, 0, 0] }),
      },
      distractors: ['Coluna arredondada', 'Pés afastados', 'Barra descendo até o joelho'],
      difficulty: 2,
    },
  ],
};

/* ================================================================ REMADA BAIXA */

const ROW_SEAT = 0.36;
const ROW_PULLEY: [number, number, number] = [0, 0.32, 1.17];
const rbBase: Pose = seated(
  {
    pelvis: [2, 0, 0],
    lumbar: [-4, 0, 0],
    thorax: [0, 0, 0],
    ...legIkPair([0.14, 0.26, 0.84], [0.25, 1, 0.4], { footTilt: -20 }),
  },
  ROW_SEAT,
  0,
);
const rbStart = P(rbBase, { pelvis: [10, 0, 0], ...ikPair([0.06, -0.14, 0.56], [0.4, -0.6, -0.2], 'shoulder', 90), scapL: [0, 1], scapR: [0, 1] });
const rbEnd = P(rbBase, { pelvis: [-4, 0, 0], ...ikPair([0.07, -0.34, 0.12], [0.3, 0.1, -1], 'shoulder', 90), scapL: [0, -1], scapR: [0, -1] });

export const remadaBaixa: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'start', label: 'Posição inicial (braços à frente, escápulas afastadas)', pose: rbStart },
      { id: 'end', label: 'Posição final (pegador junto ao abdômen)', pose: rbEnd },
    ],
    segments: [
      { from: 'start', to: 'end', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Aproxime as escápulas e puxe os cotovelos para trás, rente ao tronco.' },
      { from: 'end', to: 'end', dur: 0.35, phase: 'isometric', breath: 'hold', note: 'Peito alto, sem jogar o tronco para trás.' },
      { from: 'end', to: 'start', dur: 1.9, phase: 'eccentric', breath: 'inspire', note: 'Estenda os braços e deixe as escápulas deslizarem para frente com controle.' },
    ],
  },
  scene: [
    { kind: 'rowStation', pos: [0, ROW_SEAT, 0] },
    { kind: 'cable', pulley: ROW_PULLEY, attach: 'hands', handle: 'vbar', frame: false },
  ],
  camera: { target: [0, 0.85, 0.35], distance: 3.1, view: 'side', sideSign: 1 },
  analysis: {
    path: 'hands',
    pathLabel: 'pegador',
    angles: [{ id: 'elbow', label: 'Flexão do cotovelo', a: 'shoulderL', b: 'elbowL', c: 'wristL', kind: 'flexion' }],
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'handL', direction: { kind: 'cable', pulley: ROW_PULLEY }, loadLabel: 'cabo' },
    muscle: { id: 'trapezio_med', side: 'L' },
  },
};

/* ================================================================ REMADA ARTICULADA */

const raBase: Pose = seated({
  pelvis: [14, 0, 0],
  lumbar: [-4, 0, 0],
  thorax: [-2, 0, 0],
  ...legIkPair([0.17, DIM.ankleH, 0.45], [0.25, 0.3, 1], { footYaw: 10 }),
});
const raStart = P(raBase, { ...ikPair([0.06, -0.08, 0.6], [0.5, -0.8, -0.1], 'shoulder', 90), scapL: [0, 1], scapR: [0, 1] });
const raEnd = P(raBase, { ...ikPair([0.1, -0.15, 0.12], [0.5, 0.0, -1], 'shoulder', 90), scapL: [0, -1], scapR: [0, -1] });

export const remadaArticulada: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'start', label: 'Posição inicial (peito no apoio, braços à frente)', pose: raStart },
      { id: 'end', label: 'Posição final (cotovelos para trás)', pose: raEnd },
    ],
    segments: [
      { from: 'start', to: 'end', dur: 1.1, phase: 'concentric', breath: 'expire', note: 'Puxe os pegadores levando os cotovelos para trás, peito colado ao apoio.' },
      { from: 'end', to: 'end', dur: 0.35, phase: 'isometric', breath: 'hold', note: 'Aperte as escápulas.' },
      { from: 'end', to: 'start', dur: 1.9, phase: 'eccentric', breath: 'inspire', note: 'Volte controlando até estender os braços e protrair as escápulas.' },
    ],
  },
  scene: [{ kind: 'rowMachine', pos: [0, 0.48, 0] }],
  camera: { target: [0, 1.0, 0.25], distance: 3.0, view: 'diag', sideSign: 1 },
  analysis: {
    path: 'handL',
    pathLabel: 'pegador',
    angles: [{ id: 'elbow', label: 'Flexão do cotovelo', a: 'shoulderL', b: 'elbowL', c: 'wristL', kind: 'flexion' }],
    muscle: { id: 'latissimo', side: 'L' },
  },
};

/* ================================================================ PULLOVER */

const poBase = supine({ neck: [10, 0, 0] });
const poTop = P(poBase, { ...fkPair(-16, 92, 0, 18, 90) });
const poBottom = P(poBase, { ...fkPair(-14, 168, 0, 22, 90), lumbar: [-10, 0, 0] });

export const pullover: ExerciseMotion = {
  anim: {
    keys: [
      { id: 'top', label: 'Posição inicial (halter acima do peito)', pose: poTop },
      { id: 'bottom', label: 'Amplitude máxima (braços acima da cabeça)', pose: poBottom },
    ],
    segments: [
      { from: 'top', to: 'bottom', dur: 2.0, phase: 'eccentric', breath: 'inspire', note: 'Leve o halter em arco para trás da cabeça, cotovelos levemente flexionados e fixos.' },
      { from: 'bottom', to: 'bottom', dur: 0.3, phase: 'isometric', breath: 'hold', note: 'Pare onde mantém costelas e lombar controladas.' },
      { from: 'bottom', to: 'top', dur: 1.2, phase: 'concentric', breath: 'expire', note: 'Retorne o arco até o halter ficar sobre o peito.' },
      { from: 'top', to: 'top', dur: 0.3, phase: 'transition', breath: 'natural', note: 'Recomece sem travar os cotovelos.' },
    ],
  },
  scene: [
    { kind: 'bench', pos: [0, BENCH_H, 0] },
    { kind: 'dumbbellSingle', mass: 20 },
  ],
  camera: { target: [0, 0.8, -0.25], distance: 3.0, view: 'side', sideSign: 1 },
  analysis: {
    path: 'hands',
    pathLabel: 'halter',
    angles: [{ id: 'shoulder', label: 'Flexão do ombro', a: 'elbowL', b: 'shoulderL', c: 'hipL', kind: 'raw' }],
    torque: { joint: 'shoulderL', jointLabel: 'ombro', load: 'hands', direction: { kind: 'gravity' }, loadLabel: 'halter' },
    muscle: { id: 'latissimo', side: 'L' },
  },
};

export { ik };
