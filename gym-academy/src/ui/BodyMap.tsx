import { memo } from 'react';
import type { MuscleId } from '../engine/muscleGeo';

/**
 * Mapa muscular 2D (vistas anterior e posterior), desenhado em SVG.
 * Serve como miniatura nos cards e como seletor no atlas. Os desenhos são de um lado
 * do corpo e espelhados para o outro.
 */
export type MapRole = 'primary' | 'secondary' | 'stabilizer' | 'focus';

type Shape = { m: MuscleId; d: string };

// silhueta (lado esquerdo do desenho, espelhada)
const SIL = [
  'M60 6 C52 6 48 12 48 19 C48 26 52 31 56 32 L55 36 C49 38 42 40 37 42 C30 44 27 50 27 58 C26 70 27 82 27 94 C25 108 23 122 22 136 C21 142 20 148 21 153 C23 155 26 154 27 150 C28 144 29 138 30 132 C31 120 33 108 35 98 C36 90 37 80 38 72 C39 84 40 96 41 108 C41 116 40 124 39 132 C37 150 37 168 39 184 C40 192 40 200 39 210 C39 220 40 230 42 240 C42 246 40 250 42 252 L54 252 C55 248 53 244 53 240 C54 228 55 216 55 204 C55 196 55 190 56 184 C57 170 58 156 59 142 L60 140 Z',
];

const FRONT: Shape[] = [
  { m: 'trapezio_sup', d: 'M55 34 L41 41 L52 41 Z' },
  { m: 'deltoide_ant', d: 'M43 43 C37 43 33 48 32 55 C32 60 33 63 34 65 C36 58 39 52 46 47 Z' },
  { m: 'deltoide_lat', d: 'M38 42 C31 43 28 49 28 57 C28 61 29 64 30 66 L33 64 C32 58 33 50 41 43 Z' },
  { m: 'peitoral_clav', d: 'M59 45 L47 45 C43 46 40 49 40 53 L59 53 Z' },
  { m: 'peitoral_est', d: 'M59 54 L40 54 C39 61 42 68 49 71 C53 72 57 72 59 71 Z' },
  { m: 'serratil', d: 'M40 67 L45 71 L41 75 L45 79 L41 83 L38 80 C38 75 39 71 40 67 Z' },
  { m: 'reto_abdominal', d: 'M59 74 L51 74 C50 88 50 104 52 120 L59 125 Z' },
  { m: 'obliquos', d: 'M50 74 C45 76 42 78 41 82 C40 94 41 106 44 116 L52 121 C50 104 49 88 50 74 Z' },
  { m: 'biceps', d: 'M33 64 C30 72 30 82 31 92 C33 94 35 94 36 92 C37 84 37 74 36 66 Z' },
  { m: 'braquial', d: 'M30 78 C28 85 28 92 29 97 L31 96 C30 90 30 84 30 78 Z' },
  { m: 'braquiorradial', d: 'M29 98 C26 106 24 116 23 126 L26 127 C27 117 29 107 32 99 Z' },
  { m: 'antebraco_flex', d: 'M32 99 C30 110 28 122 27 134 L30 135 C31 123 33 111 35 100 Z' },
  { m: 'iliopsoas', d: 'M52 121 L46 119 C46 124 48 129 52 133 Z' },
  { m: 'reto_femoral', d: 'M48 134 C45 148 45 164 48 178 C50 179 51 178 52 177 C53 163 53 148 51 135 Z' },
  { m: 'vasto_lateral', d: 'M44 126 C39 140 38 158 40 176 C41 182 43 184 45 183 C44 168 44 150 47 132 Z' },
  { m: 'vasto_medial', d: 'M53 162 C50 169 50 178 52 184 C55 185 57 182 57 176 C57 170 56 165 53 162 Z' },
  { m: 'adutores', d: 'M59 138 L53 134 C52 144 53 154 55 162 L58 170 Z' },
  { m: 'tibial_anterior', d: 'M45 194 C43 206 43 220 45 234 L48 234 C48 220 48 206 48 194 Z' },
  { m: 'gastrocnemio', d: 'M41 194 C39 204 39 214 41 222 L43 221 C42 212 42 202 43 194 Z' },
  { m: 'soleo', d: 'M53 205 C54 214 54 224 53 232 L51 232 C51 224 51 214 51 206 Z' },
];

const BACK: Shape[] = [
  { m: 'trapezio_sup', d: 'M55 33 L59 33 L59 43 L40 43 C46 40 51 37 55 33 Z' },
  { m: 'trapezio_med', d: 'M59 43 L40 43 L44 49 L59 57 Z' },
  { m: 'trapezio_inf', d: 'M59 58 L47 52 C49 60 53 68 59 78 Z' },
  { m: 'deltoide_post', d: 'M41 43 C35 43 31 47 30 54 C29 59 30 63 31 65 C34 58 38 52 45 48 Z' },
  { m: 'deltoide_lat', d: 'M37 42 C31 43 28 49 28 56 L29 63 C30 54 33 47 40 43 Z' },
  { m: 'manguito', d: 'M46 50 L42 54 C42 59 45 63 50 64 L53 59 Z' },
  { m: 'redondo_maior', d: 'M42 61 L38 65 L46 69 L50 65 Z' },
  { m: 'latissimo', d: 'M50 66 L39 67 C38 80 42 95 50 106 L59 109 L59 80 C55 76 52 71 50 66 Z' },
  { m: 'eretores', d: 'M59 82 L55 82 C54 96 54 110 56 124 L59 124 Z' },
  { m: 'triceps_longa', d: 'M34 64 C32 73 32 83 33 92 L36 92 C37 83 37 73 36 65 Z' },
  { m: 'triceps_lateral', d: 'M30 65 C28 74 28 84 30 94 L33 93 C31 84 31 74 33 64 Z' },
  { m: 'antebraco_ext', d: 'M28 99 C26 110 24 122 24 134 L29 135 C29 123 31 111 33 100 Z' },
  { m: 'gluteo_med', d: 'M44 114 C40 118 39 125 41 130 L50 125 L53 115 Z' },
  { m: 'gluteo_max', d: 'M59 122 L50 123 C43 127 40 136 43 145 C49 150 55 149 59 147 Z' },
  { m: 'isquiotibiais', d: 'M43 150 C41 160 42 172 45 184 L55 184 C57 172 57 160 56 150 C52 152 47 152 43 150 Z' },
  { m: 'adutores', d: 'M57 149 L59 150 L59 170 L57 166 Z' },
  { m: 'gastrocnemio', d: 'M42 192 C38 202 40 214 45 220 L55 220 C58 210 57 200 54 192 C50 190 46 190 42 192 Z' },
  { m: 'soleo', d: 'M44 220 C44 228 46 234 48 238 L53 238 C55 232 56 226 55 220 Z' },
];

const COLORS: Record<MapRole, string> = {
  primary: 'var(--role-primary)',
  secondary: 'var(--role-secondary)',
  stabilizer: 'var(--role-stab)',
  focus: '#ffffff',
};

export interface BodyMapProps {
  roles?: Partial<Record<MuscleId, MapRole>>;
  views?: ('front' | 'back')[];
  selected?: MuscleId | null;
  onSelect?: (m: MuscleId) => void;
  onHover?: (m: MuscleId | null) => void;
  className?: string;
  labels?: boolean;
}

function Figure({ shapes, roles, selected, onSelect, onHover, label }: {
  shapes: Shape[];
  roles: Partial<Record<MuscleId, MapRole>>;
  selected?: MuscleId | null;
  onSelect?: (m: MuscleId) => void;
  onHover?: (m: MuscleId | null) => void;
  label?: string;
}) {
  const interactive = !!onSelect;
  const render = (mirror: boolean) =>
    shapes.map((s, i) => {
      const role = selected === s.m ? 'focus' : roles[s.m];
      return (
        <path
          key={`${mirror ? 'r' : 'l'}${i}`}
          d={s.d}
          className={`bm-m${interactive ? ' bm-i' : ''}${role ? ' bm-on' : ''}${selected === s.m ? ' bm-sel' : ''}`}
          style={role ? { fill: COLORS[role] } : undefined}
          onClick={interactive ? () => onSelect!(s.m) : undefined}
          onMouseEnter={onHover ? () => onHover(s.m) : undefined}
          onMouseLeave={onHover ? () => onHover(null) : undefined}
        >
          {interactive && <title>{s.m}</title>}
        </path>
      );
    });
  return (
    <svg viewBox="14 2 92 256" className="bm-fig" role={interactive ? 'group' : 'img'} aria-label={label}>
      <g className="bm-sil">
        {SIL.map((d, i) => (
          <g key={i}>
            <path d={d} />
            <path d={d} transform="translate(120 0) scale(-1 1)" />
          </g>
        ))}
      </g>
      <g>{render(false)}</g>
      <g transform="translate(120 0) scale(-1 1)">{render(true)}</g>
    </svg>
  );
}

export const BodyMap = memo(function BodyMap({ roles = {}, views = ['front', 'back'], selected, onSelect, onHover, className, labels }: BodyMapProps) {
  return (
    <div className={`bodymap ${className ?? ''}`}>
      {views.includes('front') && (
        <div className="bm-view">
          <Figure shapes={FRONT} roles={roles} selected={selected} onSelect={onSelect} onHover={onHover} label="Vista anterior" />
          {labels && <span className="bm-label">Anterior</span>}
        </div>
      )}
      {views.includes('back') && (
        <div className="bm-view">
          <Figure shapes={BACK} roles={roles} selected={selected} onSelect={onSelect} onHover={onHover} label="Vista posterior" />
          {labels && <span className="bm-label">Posterior</span>}
        </div>
      )}
    </div>
  );
});

/** Quais vistas mostram um músculo (para o atlas decidir o que destacar). */
export const MAP_VIEWS: Record<MuscleId, ('front' | 'back')[]> = (() => {
  const out = {} as Record<MuscleId, ('front' | 'back')[]>;
  for (const s of FRONT) (out[s.m] ??= []).includes('front') || out[s.m].push('front');
  for (const s of BACK) (out[s.m] ??= []).includes('back') || out[s.m].push('back');
  return out;
})();
