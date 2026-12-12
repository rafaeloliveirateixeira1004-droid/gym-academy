/**
 * Geometria dos músculos do manequim anatômico.
 *
 * Cada músculo é formado por uma ou mais "faixas" (strips). Cada faixa segue um caminho
 * origem -> pontos de passagem -> inserção, com pontos presos aos ossos do esqueleto.
 * Como os pontos acompanham os ossos, o músculo se ALONGA e ENCURTA de verdade durante
 * o movimento (inspirado nos "via points" de modelos musculoesqueléticos como o OpenSim).
 *
 * Coordenadas locais dadas para o lado ESQUERDO (+X). O lado direito é espelhado.
 */
import type { BoneName } from './skeleton';
import type { V3 } from './types';

export type MuscleId =
  | 'peitoral_clav' | 'peitoral_est'
  | 'deltoide_ant' | 'deltoide_lat' | 'deltoide_post'
  | 'trapezio_sup' | 'trapezio_med' | 'trapezio_inf'
  | 'latissimo' | 'redondo_maior' | 'manguito' | 'serratil'
  | 'biceps' | 'braquial' | 'braquiorradial'
  | 'triceps_longa' | 'triceps_lateral'
  | 'antebraco_flex' | 'antebraco_ext'
  | 'reto_abdominal' | 'obliquos' | 'eretores'
  | 'gluteo_max' | 'gluteo_med' | 'iliopsoas' | 'adutores'
  | 'reto_femoral' | 'vasto_lateral' | 'vasto_medial'
  | 'isquiotibiais' | 'gastrocnemio' | 'soleo' | 'tibial_anterior';

/** Osso "genérico": os nomes com sufixo de lado são resolvidos para L/R. */
type GBone =
  | 'pelvis' | 'lumbar' | 'thorax' | 'neck' | 'head'
  | 'scap' | 'upperArm' | 'forearm' | 'hand' | 'thigh' | 'shin' | 'foot';

export interface PathPoint {
  bone: GBone;
  p: V3;
}

export interface StripDef {
  path: PathPoint[];
  r: number; // raio do ventre muscular (m)
  flat?: number; // razão profundidade/largura da seção (1 = redonda)
  /** eixo local (do osso indicado) usado como "normal da superfície" da faixa */
  normal?: { bone: GBone; axis: V3 };
  /** posição do ventre ao longo da faixa (0..1); padrão 0.5 */
  belly?: number;
}

export interface MuscleGeoDef {
  id: MuscleId;
  strips: StripDef[];
}

const P = (bone: GBone, x: number, y: number, z: number): PathPoint => ({ bone, p: [x, y, z] });

export const MUSCLE_GEO: MuscleGeoDef[] = [
  {
    id: 'peitoral_clav',
    strips: [
      {
        path: [P('thorax', 0.045, 0.275, 0.1), P('thorax', 0.125, 0.26, 0.095), P('upperArm', 0.015, -0.075, 0.03)],
        r: 0.024, flat: 0.38, normal: { bone: 'thorax', axis: [0, 0.3, 1] },
      },
    ],
  },
  {
    id: 'peitoral_est',
    strips: [
      {
        path: [P('thorax', 0.02, 0.21, 0.125), P('thorax', 0.11, 0.2, 0.11), P('upperArm', 0.01, -0.085, 0.03)],
        r: 0.034, flat: 0.36, normal: { bone: 'thorax', axis: [0, 0, 1] },
      },
      {
        path: [P('thorax', 0.03, 0.105, 0.118), P('thorax', 0.12, 0.14, 0.098), P('upperArm', 0.0, -0.095, 0.025)],
        r: 0.032, flat: 0.36, normal: { bone: 'thorax', axis: [0, -0.2, 1] },
      },
    ],
  },
  {
    id: 'deltoide_ant',
    strips: [
      {
        path: [P('scap', -0.02, 0.04, 0.035), P('upperArm', 0.012, -0.02, 0.052), P('upperArm', 0.03, -0.13, 0.022)],
        r: 0.024, flat: 0.62, normal: { bone: 'upperArm', axis: [0.5, 0, 0.85] }, belly: 0.4,
      },
    ],
  },
  {
    id: 'deltoide_lat',
    strips: [
      {
        path: [P('scap', 0.02, 0.042, 0.0), P('upperArm', 0.054, -0.02, 0.0), P('upperArm', 0.035, -0.135, 0.0)],
        r: 0.027, flat: 0.62, normal: { bone: 'upperArm', axis: [1, 0, 0] }, belly: 0.4,
      },
    ],
  },
  {
    id: 'deltoide_post',
    strips: [
      {
        path: [P('scap', -0.035, 0.035, -0.07), P('upperArm', 0.02, -0.02, -0.052), P('upperArm', 0.03, -0.13, -0.02)],
        r: 0.024, flat: 0.62, normal: { bone: 'upperArm', axis: [0.5, 0, -0.85] }, belly: 0.4,
      },
    ],
  },
  {
    id: 'trapezio_sup',
    strips: [
      {
        path: [P('neck', 0.0, 0.07, -0.05), P('thorax', 0.085, 0.315, -0.055), P('scap', 0.0, 0.045, -0.03)],
        r: 0.026, flat: 0.42, normal: { bone: 'thorax', axis: [0, 0.7, -0.7] },
      },
    ],
  },
  {
    id: 'trapezio_med',
    strips: [
      {
        path: [P('thorax', 0.0, 0.25, -0.118), P('thorax', 0.06, 0.24, -0.118), P('scap', -0.085, 0.005, -0.095)],
        r: 0.028, flat: 0.3, normal: { bone: 'thorax', axis: [0, 0, -1] },
      },
    ],
  },
  {
    id: 'trapezio_inf',
    strips: [
      {
        path: [P('thorax', 0.0, 0.07, -0.118), P('thorax', 0.05, 0.15, -0.12), P('scap', -0.095, -0.01, -0.1)],
        r: 0.022, flat: 0.3, normal: { bone: 'thorax', axis: [0, 0, -1] },
      },
    ],
  },
  {
    id: 'latissimo',
    strips: [
      {
        path: [P('thorax', 0.02, 0.13, -0.118), P('thorax', 0.12, 0.12, -0.095), P('upperArm', -0.012, -0.075, 0.0)],
        r: 0.032, flat: 0.32, normal: { bone: 'thorax', axis: [0.5, 0, -0.85] },
      },
      {
        path: [P('lumbar', 0.03, 0.08, -0.1), P('thorax', 0.135, 0.06, -0.072), P('upperArm', -0.012, -0.07, 0.006)],
        r: 0.036, flat: 0.32, normal: { bone: 'thorax', axis: [0.6, 0, -0.8] },
      },
      {
        path: [P('pelvis', 0.11, 0.085, -0.06), P('thorax', 0.145, 0.02, -0.045), P('upperArm', -0.012, -0.065, 0.012)],
        r: 0.03, flat: 0.32, normal: { bone: 'thorax', axis: [0.85, 0, -0.5] },
      },
    ],
  },
  {
    id: 'redondo_maior',
    strips: [
      {
        path: [P('scap', -0.08, -0.11, -0.08), P('upperArm', -0.015, -0.06, -0.01)],
        r: 0.019, flat: 0.7,
      },
    ],
  },
  {
    id: 'manguito',
    strips: [
      {
        path: [P('scap', -0.085, -0.045, -0.092), P('scap', -0.02, -0.015, -0.065), P('upperArm', 0.022, -0.015, -0.032)],
        r: 0.022, flat: 0.45, normal: { bone: 'thorax', axis: [0, 0, -1] },
      },
    ],
  },
  {
    id: 'serratil',
    strips: [
      {
        path: [P('thorax', 0.115, 0.07, 0.085), P('thorax', 0.148, 0.11, 0.0), P('scap', -0.07, -0.085, -0.07)],
        r: 0.018, flat: 0.4, normal: { bone: 'thorax', axis: [1, 0, 0.2] },
      },
      {
        path: [P('thorax', 0.105, 0.125, 0.1), P('thorax', 0.152, 0.16, 0.02), P('scap', -0.07, -0.045, -0.07)],
        r: 0.016, flat: 0.4, normal: { bone: 'thorax', axis: [1, 0, 0.2] },
      },
    ],
  },
  {
    id: 'biceps',
    strips: [
      {
        path: [P('scap', 0.0, 0.025, 0.01), P('upperArm', 0.014, -0.06, 0.036), P('upperArm', 0.006, -0.2, 0.047), P('forearm', 0.0, -0.045, 0.02)],
        r: 0.021, flat: 0.9, normal: { bone: 'upperArm', axis: [0, 0, 1] }, belly: 0.55,
      },
      {
        path: [P('scap', -0.03, 0.0, 0.045), P('upperArm', -0.012, -0.07, 0.036), P('upperArm', -0.006, -0.2, 0.046), P('forearm', 0.0, -0.045, 0.02)],
        r: 0.019, flat: 0.9, normal: { bone: 'upperArm', axis: [0, 0, 1] }, belly: 0.55,
      },
    ],
  },
  {
    id: 'braquial',
    strips: [
      {
        path: [P('upperArm', 0.02, -0.13, 0.022), P('upperArm', 0.022, -0.255, 0.03), P('forearm', 0.005, -0.035, 0.014)],
        r: 0.019, flat: 0.8,
      },
    ],
  },
  {
    id: 'braquiorradial',
    strips: [
      {
        path: [P('upperArm', 0.032, -0.2, 0.01), P('forearm', 0.036, -0.05, 0.022), P('forearm', 0.028, -0.235, 0.008)],
        r: 0.017, flat: 0.8, belly: 0.35,
      },
    ],
  },
  {
    id: 'triceps_longa',
    strips: [
      {
        path: [P('scap', 0.0, -0.03, -0.025), P('upperArm', -0.006, -0.085, -0.042), P('upperArm', -0.002, -0.24, -0.046), P('forearm', 0.0, 0.016, -0.03)],
        r: 0.023, flat: 0.85, normal: { bone: 'upperArm', axis: [0, 0, -1] },
      },
    ],
  },
  {
    id: 'triceps_lateral',
    strips: [
      {
        path: [P('upperArm', 0.026, -0.06, -0.026), P('upperArm', 0.021, -0.2, -0.042), P('forearm', 0.004, 0.016, -0.03)],
        r: 0.021, flat: 0.8, normal: { bone: 'upperArm', axis: [0.6, 0, -0.8] },
      },
      {
        path: [P('upperArm', -0.022, -0.14, -0.02), P('upperArm', -0.016, -0.25, -0.035), P('forearm', -0.004, 0.016, -0.03)],
        r: 0.016, flat: 0.8, normal: { bone: 'upperArm', axis: [-0.6, 0, -0.8] },
      },
    ],
  },
  {
    id: 'antebraco_flex',
    strips: [
      {
        path: [P('upperArm', -0.036, -0.28, 0.01), P('forearm', -0.02, -0.06, 0.03), P('forearm', -0.008, -0.23, 0.02)],
        r: 0.02, flat: 0.75, belly: 0.35,
      },
    ],
  },
  {
    id: 'antebraco_ext',
    strips: [
      {
        path: [P('upperArm', 0.036, -0.28, -0.005), P('forearm', 0.024, -0.06, -0.024), P('forearm', 0.01, -0.23, -0.02)],
        r: 0.018, flat: 0.75, belly: 0.35,
      },
    ],
  },
  {
    id: 'reto_abdominal',
    strips: [
      {
        path: [P('pelvis', 0.028, -0.035, 0.1), P('lumbar', 0.034, 0.04, 0.125), P('lumbar', 0.042, 0.13, 0.126), P('thorax', 0.05, 0.12, 0.118)],
        r: 0.032, flat: 0.3, normal: { bone: 'lumbar', axis: [0, 0, 1] },
      },
    ],
  },
  {
    id: 'obliquos',
    strips: [
      {
        path: [P('thorax', 0.128, 0.085, 0.06), P('lumbar', 0.118, 0.1, 0.06), P('pelvis', 0.1, 0.06, 0.075)],
        r: 0.036, flat: 0.32, normal: { bone: 'lumbar', axis: [0.75, 0, 0.65] },
      },
    ],
  },
  {
    id: 'eretores',
    strips: [
      {
        path: [P('pelvis', 0.03, 0.02, -0.1), P('lumbar', 0.035, 0.06, -0.098), P('thorax', 0.034, 0.02, -0.112), P('thorax', 0.03, 0.22, -0.108)],
        r: 0.023, flat: 0.62, normal: { bone: 'thorax', axis: [0, 0, -1] },
      },
    ],
  },
  {
    id: 'gluteo_max',
    strips: [
      {
        path: [P('pelvis', 0.03, 0.035, -0.11), P('pelvis', 0.1, -0.06, -0.112), P('thigh', 0.05, -0.12, -0.03)],
        r: 0.048, flat: 0.5, normal: { bone: 'pelvis', axis: [0.3, 0, -0.95] },
      },
      {
        path: [P('pelvis', 0.09, 0.085, -0.08), P('pelvis', 0.135, -0.01, -0.082), P('thigh', 0.062, -0.08, -0.012)],
        r: 0.04, flat: 0.5, normal: { bone: 'pelvis', axis: [0.6, 0, -0.8] },
      },
    ],
  },
  {
    id: 'gluteo_med',
    strips: [
      {
        path: [P('pelvis', 0.135, 0.085, -0.01), P('pelvis', 0.152, 0.01, -0.01), P('thigh', 0.066, -0.02, 0.0)],
        r: 0.034, flat: 0.5, normal: { bone: 'pelvis', axis: [1, 0, 0] },
      },
    ],
  },
  {
    id: 'iliopsoas',
    strips: [
      {
        path: [P('lumbar', 0.035, 0.1, 0.02), P('pelvis', 0.07, -0.03, 0.078), P('thigh', -0.02, -0.07, 0.012)],
        r: 0.024, flat: 0.7,
      },
    ],
  },
  {
    id: 'adutores',
    strips: [
      {
        path: [P('pelvis', 0.025, -0.09, 0.03), P('thigh', -0.045, -0.12, 0.0), P('thigh', -0.036, -0.32, -0.015)],
        r: 0.042, flat: 0.6, normal: { bone: 'thigh', axis: [-1, 0, 0] },
      },
    ],
  },
  {
    id: 'reto_femoral',
    strips: [
      {
        path: [P('pelvis', 0.08, -0.01, 0.075), P('thigh', 0.0, -0.08, 0.066), P('thigh', 0.0, -0.4, 0.07), P('shin', 0.0, -0.07, 0.046)],
        r: 0.034, flat: 0.75, normal: { bone: 'thigh', axis: [0, 0, 1] },
      },
    ],
  },
  {
    id: 'vasto_lateral',
    strips: [
      {
        path: [P('thigh', 0.062, -0.07, 0.01), P('thigh', 0.064, -0.25, 0.03), P('thigh', 0.036, -0.4, 0.06), P('shin', 0.01, -0.065, 0.046)],
        r: 0.042, flat: 0.7, normal: { bone: 'thigh', axis: [0.8, 0, 0.6] }, belly: 0.4,
      },
    ],
  },
  {
    id: 'vasto_medial',
    strips: [
      {
        path: [P('thigh', -0.03, -0.15, 0.035), P('thigh', -0.048, -0.36, 0.046), P('shin', -0.006, -0.065, 0.046)],
        r: 0.037, flat: 0.75, normal: { bone: 'thigh', axis: [-0.7, 0, 0.7] }, belly: 0.62,
      },
    ],
  },
  {
    id: 'isquiotibiais',
    strips: [
      {
        path: [P('pelvis', 0.075, -0.1, -0.07), P('thigh', 0.035, -0.2, -0.062), P('thigh', 0.046, -0.4, -0.046), P('shin', 0.046, -0.04, -0.02)],
        r: 0.034, flat: 0.8, normal: { bone: 'thigh', axis: [0, 0, -1] },
      },
      {
        path: [P('pelvis', 0.06, -0.1, -0.072), P('thigh', -0.012, -0.2, -0.062), P('thigh', -0.036, -0.4, -0.046), P('shin', -0.04, -0.07, -0.002)],
        r: 0.034, flat: 0.8, normal: { bone: 'thigh', axis: [0, 0, -1] },
      },
    ],
  },
  {
    id: 'gastrocnemio',
    strips: [
      {
        path: [P('thigh', -0.034, -0.42, -0.036), P('shin', -0.03, -0.09, -0.066), P('shin', -0.01, -0.27, -0.05), P('foot', 0.0, -0.035, -0.062)],
        r: 0.034, flat: 0.7, normal: { bone: 'shin', axis: [-0.3, 0, -1] }, belly: 0.33,
      },
      {
        path: [P('thigh', 0.034, -0.42, -0.036), P('shin', 0.03, -0.09, -0.06), P('shin', 0.01, -0.27, -0.05), P('foot', 0.0, -0.035, -0.062)],
        r: 0.029, flat: 0.7, normal: { bone: 'shin', axis: [0.3, 0, -1] }, belly: 0.3,
      },
    ],
  },
  {
    id: 'soleo',
    strips: [
      {
        path: [P('shin', 0.0, -0.1, -0.035), P('shin', 0.0, -0.3, -0.056), P('foot', 0.0, -0.035, -0.058)],
        r: 0.04, flat: 0.55, normal: { bone: 'shin', axis: [0, 0, -1] }, belly: 0.55,
      },
    ],
  },
  {
    id: 'tibial_anterior',
    strips: [
      {
        path: [P('shin', 0.026, -0.06, 0.036), P('shin', 0.02, -0.33, 0.036), P('foot', 0.0, -0.045, 0.06)],
        r: 0.018, flat: 0.8, belly: 0.35,
      },
    ],
  },
];

const SIDED: GBone[] = ['scap', 'upperArm', 'forearm', 'hand', 'thigh', 'shin', 'foot'];

/** Resolve um osso genérico para o nome real (com lado) e espelha a coordenada X no lado direito. */
export function resolvePoint(pt: PathPoint, side: 'L' | 'R'): { bone: BoneName; p: V3 } {
  const bone = (SIDED.includes(pt.bone) ? `${pt.bone}${side}` : pt.bone) as BoneName;
  const p: V3 = side === 'L' ? pt.p : [-pt.p[0], pt.p[1], pt.p[2]];
  return { bone, p };
}

export function resolveAxis(axis: V3, side: 'L' | 'R'): V3 {
  return side === 'L' ? axis : [-axis[0], axis[1], axis[2]];
}

export function resolveBone(b: GBone, side: 'L' | 'R'): BoneName {
  return (SIDED.includes(b) ? `${b}${side}` : b) as BoneName;
}
