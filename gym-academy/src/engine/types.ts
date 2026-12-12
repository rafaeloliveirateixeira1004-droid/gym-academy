/**
 * Tipos do motor de animação biomecânica.
 *
 * Convenções (sistema de coordenadas do three.js, Y para cima):
 *  - O personagem em pé olha para +Z. O lado ESQUERDO do personagem fica em +X.
 *  - Ângulos em graus nos dados; convertidos para radianos no solver.
 *  - Ombro: sistema inspirado na recomendação ISB (Wu et al., 2005):
 *      plane = plano de elevação (0 = flexão/plano sagital, 90 = abdução/plano frontal)
 *      elev  = elevação do úmero (0 = braço pendente, 90 = horizontal, 180 = acima da cabeça;
 *              valores negativos com plane 0 = extensão do ombro)
 *      rot   = rotação axial (positivo = rotação interna)
 */

export type V3 = [number, number, number];

/** Espaço de referência de um alvo de cinemática inversa. */
export type TargetSpace =
  | 'world' // coordenadas absolutas da cena
  | 'root' // eixos do mundo, origem na pelve
  | 'shoulder' // eixos do mundo, origem na articulação do ombro do próprio braço
  | 'thorax'; // referencial local do tórax (acompanha a inclinação do tronco)

export interface ArmFK {
  mode: 'fk';
  plane: number;
  elev: number;
  rot: number;
  elbow: number; // flexão do cotovelo
  pron?: number; // 0 = supinado, 90 = neutro, 180 = pronado
  wrist?: number; // flexão do punho (+) / extensão (-)
}

export interface ArmIK {
  mode: 'ik';
  target: V3; // ponto de pegada (centro da mão)
  space?: TargetSpace;
  pole: V3; // direção para onde o cotovelo aponta (eixos do mundo)
  pron?: number;
}

export type ArmPose = ArmFK | ArmIK;

export interface LegFK {
  mode: 'fk';
  plane: number; // 0 = flexão sagital; 90 = abdução
  elev: number; // flexão do quadril (negativo = extensão)
  rot: number; // rotação interna (+)
  knee: number; // flexão do joelho
  ankle: number; // dorsiflexão (+) / flexão plantar (-)
}

export interface LegIK {
  mode: 'ik';
  /** Ponto de contato do pé com o apoio (ver `contact`). */
  target: V3;
  space?: TargetSpace;
  pole: V3; // direção para onde o joelho aponta
  /** Qual parte do pé fica no alvo: tornozelo, antepé (bola do pé) ou centro da sola. */
  contact?: 'ankle' | 'ball' | 'sole';
  footPitch?: number; // flexão plantar do pé em relação ao mundo (+ = ponta para baixo)
  footYaw?: number; // rotação da ponta do pé para fora (+)
  /** Inclinação do apoio (ex.: plataforma do leg press), em graus sobre o eixo X. */
  footTilt?: number;
}

export type LegPose = LegFK | LegIK;

export type PointRef =
  | 'handL' | 'handR' | 'hands'
  | 'elbowL' | 'elbowR'
  | 'shoulderL' | 'shoulderR' | 'shoulders'
  | 'hipL' | 'hipR' | 'hips'
  | 'kneeL' | 'kneeR'
  | 'ankleL' | 'ankleR'
  | 'ballL' | 'ballR' | 'heelL' | 'heelR'
  | 'soleL' | 'soleR' | 'soles'
  | 'barBack' | 'sternum' | 'chin' | 'head' | 'pelvis' | 'neck'
  | 'shinFrontL' | 'shinFrontR' | 'shinBackL' | 'shinBackR'
  | 'kneeTopL' | 'kneeTopR'
  | 'forearmL' | 'forearmR' | 'upperArmL' | 'upperArmR'
  | 'wristL' | 'wristR';

export interface Balance {
  point: PointRef;
  /** valor alvo do eixo Z (ou X) no mundo para o ponto */
  target: number;
  axis?: 'z' | 'x';
}

/** Apoio do corpo sobre uma superfície (banco, assento, chão). */
export interface Support {
  /** ponto qualquer do plano de apoio */
  point: V3;
  /** normal do plano (padrão: para cima) */
  normal?: V3;
  /** quais regiões do corpo tocam o apoio */
  contact: 'back' | 'seat' | 'front' | 'backUpper';
}

export interface Pose {
  root: V3; // posição da origem da pelve no mundo
  pelvis: V3; // [inclinação (+ frente), giro, inclinação lateral] em graus
  lumbar: V3; // [flexão, inclinação lateral, rotação]
  thorax: V3;
  neck: V3;
  scapL?: [number, number]; // [elevação, protração] de -1 a 1
  scapR?: [number, number];
  armL: ArmPose;
  armR: ArmPose;
  legL: LegPose;
  legR: LegPose;
  balance?: Balance;
  support?: Support;
  /**
   * Ajusta a altura da pelve para que a perna esquerda (em IK) fique com esse
   * comprimento relativo (ex.: 0.995 = quase estendida). Útil em exercícios em pé
   * nos quais o tornozelo sobe e desce (panturrilha).
   */
  standOn?: number;
}

export type Phase = 'concentric' | 'eccentric' | 'isometric' | 'transition';
export type Breath = 'inspire' | 'expire' | 'hold' | 'natural';

export interface KeyDef {
  id: string;
  label: string; // ex.: "Posição inicial"
  pose: Pose;
}

export interface SegmentDef {
  from: string;
  to: string;
  dur: number; // segundos em velocidade 1x
  phase: Phase;
  breath: Breath;
  note?: string; // o que acontece nesse trecho
  ease?: 'inOut' | 'linear' | 'in' | 'out';
}

export interface AnimDef {
  keys: KeyDef[];
  segments: SegmentDef[];
}

/** Configuração para o cálculo de torque externo (braço de momento). */
export interface TorqueDef {
  joint: PointRef; // centro articular analisado (ex.: 'elbowR')
  jointLabel: string; // ex.: "cotovelo"
  load: PointRef; // ponto de aplicação da carga
  /** 'gravity' = carga vertical; 'cable' = linha do cabo até a polia */
  direction: { kind: 'gravity' } | { kind: 'cable'; pulley: V3 };
  loadLabel: string; // ex.: "halter"
}

/** Ângulo articular exibido ao vivo. */
export interface AngleDef {
  id: string;
  label: string;
  /** três pontos: o ângulo é medido no vértice `b`. */
  a: PointRef;
  b: PointRef;
  c: PointRef;
  /** "flexion" => 180 - ângulo interno; "raw" => ângulo interno */
  kind: 'flexion' | 'raw';
}
