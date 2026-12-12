import type { AnimDef, AngleDef, Pose, PointRef, SegmentDef, TorqueDef, V3 } from '../engine/types';
import type { MuscleId } from '../engine/muscleGeo';

export type GroupId =
  | 'peitoral' | 'costas' | 'ombros' | 'biceps' | 'triceps'
  | 'quadriceps' | 'posterior' | 'panturrilhas' | 'abdomen';

export type EquipmentId =
  | 'barra' | 'halteres' | 'banco' | 'banco_inclinado' | 'banco_declinado'
  | 'polia' | 'crossover' | 'puxador' | 'barra_fixa' | 'remada_baixa' | 'maquina_articulada'
  | 'voador' | 'leg_press' | 'extensora' | 'mesa_flexora' | 'cadeira_flexora' | 'smith'
  | 'gaiola' | 'panturrilha_pe' | 'panturrilha_sentado' | 'banco_scott' | 'barra_w' | 'colchonete' | 'peso_corporal';

/** Papel didático do músculo no exercício. */
export interface MuscleRole {
  muscle: MuscleId;
  why: string; // por que participa (ação articular + função)
}

export interface JointAction {
  joint: string; // ex.: "Ombro (glenoumeral)"
  action: string; // ex.: "Adução horizontal"
  plane: 'sagital' | 'frontal' | 'transverso' | 'multiplanar';
  axis: string; // ex.: "eixo longitudinal (vertical)"
  phase?: string; // em que fase ocorre (concêntrica)
}

export interface ErrorItem {
  error: string;
  why: string; // por que é um problema
  fix: string; // como corrigir
}

export interface Variation {
  name: string;
  note: string;
}

/** Props (equipamentos) da cena. Todos são procedurais e acompanham o esqueleto. */
export type PropSpec =
  | { kind: 'barbell'; attach: 'hands' | 'barBack'; ez?: boolean; plates?: number[]; length?: number }
  | { kind: 'dumbbells'; hands: 'both' | 'L' | 'R'; mass?: number; vertical?: boolean }
  | { kind: 'dumbbellSingle'; mass?: number } // um halter segurado com as duas mãos
  | { kind: 'bench'; pos: V3; length?: number; back?: number; seat?: boolean; decline?: number; yaw?: number; height?: number }
  | { kind: 'cable'; pulley: V3; attach: PointRef; handle: 'rope' | 'bar' | 'single' | 'vbar' | 'lat'; column?: V3; columnYaw?: number; frame?: boolean }
  | { kind: 'pullupBar'; pos: V3; width?: number }
  | { kind: 'latMachine'; pos: V3 }
  | { kind: 'rowStation'; pos: V3 }
  | { kind: 'legPress'; pos: V3; angle?: number }
  | { kind: 'legExtension'; pos: V3 }
  | { kind: 'legCurlLying'; pos: V3 }
  | { kind: 'legCurlSeated'; pos: V3 }
  | { kind: 'smith'; pos: V3 }
  | { kind: 'squatRack'; pos: V3 }
  | { kind: 'calfStanding'; pos: V3 }
  | { kind: 'calfSeated'; pos: V3 }
  | { kind: 'preacher'; pos: V3 }
  | { kind: 'pecDeck'; pos: V3; reverse?: boolean }
  | { kind: 'rowMachine'; pos: V3 }
  | { kind: 'crossoverFrame'; pos: V3 }
  | { kind: 'mat'; pos: V3; yaw?: number }
  | { kind: 'step'; pos: V3 };

export interface CameraDef {
  target: V3;
  distance: number;
  /** ângulo de visão padrão */
  view?: 'front' | 'side' | 'diag' | 'back';
  /** lado da câmera lateral (+1 = vê o lado esquerdo do personagem) */
  sideSign?: 1 | -1;
  height?: number; // elevação extra da câmera
}

export interface AnalysisDef {
  path?: PointRef; // trajetória exibida
  pathLabel?: string;
  angles?: AngleDef[];
  torque?: TorqueDef;
  muscle?: { id: MuscleId; side: 'L' | 'R' };
}

export interface FaultDef {
  id: string;
  title: string; // nome curto do erro
  description: string; // o que está acontecendo na animação
  why: string; // por que é problemático
  fix: string; // como corrigir
  /** modificações por keyframe */
  keys: Record<string, (p: Pose) => Pose>;
  segs?: Record<number, Partial<SegmentDef>>;
  /** alternativas plausíveis (distratores) para o modo "Identifique o erro" */
  distractors: string[];
  difficulty: 1 | 2 | 3;
}

export interface Exercise {
  id: string;
  name: string;
  aka?: string[];
  group: GroupId;
  equipment: EquipmentId[];
  equipmentLabel: string;
  difficulty: 1 | 2 | 3;
  summary: string; // uma frase
  primary: MuscleRole[];
  secondary: MuscleRole[];
  stabilizers: MuscleRole[];
  joints: string[];
  jointActions: JointAction[];
  biomechanics: {
    overview: string;
    momentArm: string;
    resistanceCurve: string;
    stretch: string;
    extra?: string[];
  };
  setup: string[]; // preparação
  steps: string[]; // execução
  breathing: string;
  errors: ErrorItem[];
  tips: string[];
  variations: Variation[];
  pros: string[];
  cons: string[];
  safety: string[];
  refs: string[];
  anim: AnimDef;
  scene: PropSpec[];
  camera: CameraDef;
  analysis: AnalysisDef;
  faults?: FaultDef[];
}

/** Parte "física" do exercício: animação, cena, câmera, análise e variantes com erro. */
export type ExerciseMotion = Pick<Exercise, 'anim' | 'scene' | 'camera' | 'analysis' | 'faults'>;

/** Parte textual/didática do exercício. */
export type ExerciseContent = Omit<Exercise, 'anim' | 'scene' | 'camera' | 'analysis' | 'faults'>;
