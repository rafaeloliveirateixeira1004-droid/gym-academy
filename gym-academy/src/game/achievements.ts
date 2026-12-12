import type { Progress } from '../app/store';
import { EXERCISES } from '../data/exercises';
import type { GroupId } from '../data/types';
import { xpForLevel } from './levels';

export type AchievementId =
  | 'primeiro-passo' | 'estudioso' | 'enciclopedia' | 'grupo-completo' | 'olho-clinico' | 'perito-forense'
  | 'quiz-perfeito' | 'quiz-mestre' | 'arquiteto' | 'estrategista' | 'anatomista' | 'biomecanico'
  | 'turista' | 'sequencia' | 'camera-lenta' | 'quatro-angulos' | 'lenda';

export interface Achievement {
  id: AchievementId;
  title: string;
  desc: string;
  xp: number;
  icon: 'play' | 'book' | 'library' | 'layers' | 'eye' | 'search' | 'star' | 'crown' | 'puzzle' | 'compass' | 'scan' | 'atom' | 'map' | 'flame' | 'snail' | 'camera' | 'trophy';
  test: (p: Progress) => boolean;
}

const groups: GroupId[] = ['peitoral', 'costas', 'ombros', 'biceps', 'triceps', 'quadriceps', 'posterior', 'panturrilhas', 'abdomen'];
const groupDone = (p: Progress) =>
  groups.some((g) => {
    const ids = EXERCISES.filter((e) => e.group === g).map((e) => e.id);
    return ids.length > 0 && ids.every((id) => p.studied.includes(id));
  });

export const LESSON_COUNT = 8;
export const STATION_COUNT = 13;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'primeiro-passo', title: 'Primeiro passo', desc: 'Assista uma demonstração completa', xp: 10, icon: 'play', test: (p) => p.studied.length >= 1 },
  { id: 'estudioso', title: 'Estudioso', desc: 'Estude 10 exercícios', xp: 50, icon: 'book', test: (p) => p.studied.length >= 10 },
  { id: 'enciclopedia', title: 'Enciclopédia viva', desc: 'Estude todos os exercícios da biblioteca', xp: 200, icon: 'library', test: (p) => p.studied.length >= EXERCISES.length },
  { id: 'grupo-completo', title: 'Grupo fechado', desc: 'Estude todos os exercícios de um grupo muscular', xp: 40, icon: 'layers', test: groupDone },
  { id: 'olho-clinico', title: 'Olho clínico', desc: 'Identifique 5 erros de execução', xp: 40, icon: 'eye', test: (p) => p.faultsFound >= 5 },
  { id: 'perito-forense', title: 'Perito da técnica', desc: 'Identifique 15 erros diferentes', xp: 100, icon: 'search', test: (p) => p.faultsSeen.length >= 15 },
  { id: 'quiz-perfeito', title: 'Gabarito', desc: 'Faça uma rodada perfeita no quiz', xp: 40, icon: 'star', test: (p) => Object.values(p.quizBest).some((v) => v >= 1) },
  { id: 'quiz-mestre', title: 'Mestre do quiz', desc: 'Aprove no nível 5 do quiz', xp: 120, icon: 'crown', test: (p) => (p.quizBest[5] ?? 0) >= 0.75 },
  { id: 'arquiteto', title: 'Arquiteto do movimento', desc: 'Monte 5 execuções sem erro', xp: 50, icon: 'puzzle', test: (p) => p.builds >= 5 },
  { id: 'estrategista', title: 'Treinador de bolso', desc: 'Resolva 10 desafios', xp: 60, icon: 'compass', test: (p) => p.challenges.length >= 10 },
  { id: 'anatomista', title: 'Anatomista', desc: 'Explore 20 músculos no atlas', xp: 40, icon: 'scan', test: (p) => p.musclesSeen.length >= 20 },
  { id: 'biomecanico', title: 'Biomecânico', desc: 'Conclua todas as lições de biomecânica', xp: 120, icon: 'atom', test: (p) => p.lessons.length >= LESSON_COUNT },
  { id: 'turista', title: 'Rato de academia', desc: 'Visite todas as estações da academia 3D', xp: 40, icon: 'map', test: (p) => p.stations.length >= STATION_COUNT },
  { id: 'sequencia', title: 'Em chamas', desc: 'Acerte 10 respostas seguidas', xp: 50, icon: 'flame', test: (p) => p.bestStreak >= 10 },
  { id: 'camera-lenta', title: 'Câmera lenta', desc: 'Estude um movimento a 0,25×', xp: 10, icon: 'snail', test: (p) => p.usedSlowMo },
  { id: 'quatro-angulos', title: 'Diretor de cena', desc: 'Use as quatro vistas da câmera', xp: 15, icon: 'camera', test: (p) => ['front', 'side', 'diag', 'back'].every((v) => p.viewsUsed.includes(v)) },
  { id: 'lenda', title: 'Lenda do Ferro', desc: 'Alcance o nível 25', xp: 0, icon: 'trophy', test: (p) => p.xp >= xpForLevel(25) },
];
