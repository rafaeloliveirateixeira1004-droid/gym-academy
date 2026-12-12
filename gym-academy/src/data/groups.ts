import type { GroupId } from './types';
import type { MuscleId } from '../engine/muscleGeo';

export interface GroupInfo {
  id: GroupId;
  label: string;
  desc: string;
  muscles: MuscleId[]; // músculos que representam o grupo no mapa
}

export const GROUPS: GroupInfo[] = [
  { id: 'peitoral', label: 'Peitoral', desc: 'Empurrar no plano horizontal e adução do braço.', muscles: ['peitoral_clav', 'peitoral_est'] },
  { id: 'costas', label: 'Costas', desc: 'Puxadas e remadas: latíssimo, trapézio e romboides.', muscles: ['latissimo', 'trapezio_med', 'redondo_maior'] },
  { id: 'ombros', label: 'Ombros', desc: 'As três porções do deltoide.', muscles: ['deltoide_ant', 'deltoide_lat', 'deltoide_post'] },
  { id: 'biceps', label: 'Bíceps', desc: 'Flexores do cotovelo: bíceps, braquial e braquiorradial.', muscles: ['biceps', 'braquial', 'braquiorradial'] },
  { id: 'triceps', label: 'Tríceps', desc: 'Extensão do cotovelo e as três cabeças do tríceps.', muscles: ['triceps_longa', 'triceps_lateral'] },
  { id: 'quadriceps', label: 'Quadríceps', desc: 'Extensão do joelho; agachamentos e máquinas.', muscles: ['vasto_lateral', 'vasto_medial', 'reto_femoral'] },
  { id: 'posterior', label: 'Posterior e glúteos', desc: 'Flexão do joelho e extensão do quadril.', muscles: ['isquiotibiais', 'gluteo_max'] },
  { id: 'panturrilhas', label: 'Panturrilhas', desc: 'Gastrocnêmio e sóleo: flexão plantar.', muscles: ['gastrocnemio', 'soleo'] },
  { id: 'abdomen', label: 'Abdômen', desc: 'Flexão e estabilidade do tronco.', muscles: ['reto_abdominal', 'obliquos'] },
];

export const GROUP_BY_ID = Object.fromEntries(GROUPS.map((g) => [g.id, g])) as Record<GroupId, GroupInfo>;

export const PLANE_LABEL: Record<string, string> = {
  sagital: 'Sagital',
  frontal: 'Frontal',
  transverso: 'Transverso',
  multiplanar: 'Multiplanar',
};

export const REF_TYPE_LABEL: Record<string, string> = {
  meta: 'Meta-análise',
  revisao: 'Revisão',
  ensaio: 'Ensaio de treinamento',
  emg: 'Eletromiografia',
  biomecanica: 'Biomecânica',
  diretriz: 'Diretriz/posicionamento',
  livro: 'Livro-texto',
};

/** Normaliza texto para busca (sem acentos e minúsculo). */
export const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
