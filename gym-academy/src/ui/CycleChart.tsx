import { useEffect, useState } from 'react';
import type { ExercisePlayer } from '../engine/player';
import { PHASE_LABEL } from './DemoPlayer';

export interface Series {
  label: string;
  values: number[]; // 0..1
  color: string;
  dashed?: boolean;
}

/**
 * Gráfico de um ciclo do movimento (eixo x = tempo do ciclo), com as fases ao fundo
 * e um cursor sincronizado com a demonstração 3D.
 */
export function CycleChart({ player, series, height = 130, yLabels = ['mín', 'máx'], caption }: {
  player: ExercisePlayer;
  series: Series[];
  height?: number;
  yLabels?: [string, string] | string[];
  caption?: string;
}) {
  const [t, setT] = useState(0);
  useEffect(() => player.onUi((s) => setT(s.time / s.duration)), [player]);
  const W = 320;
  const H = height;
  const pad = { l: 30, r: 8, t: 18, b: 18 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const d = player.tl.duration;
  const path = (v: number[]) =>
    v.map((y, i) => `${i ? 'L' : 'M'}${(pad.l + (i / (v.length - 1)) * iw).toFixed(1)} ${(pad.t + (1 - y) * ih).toFixed(1)}`).join(' ');
  return (
    <figure className="cchart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={caption ?? series.map((s) => s.label).join(', ')}>
        {player.tl.segments.map((s) => (
          <g key={s.index}>
            <rect x={pad.l + (s.start / d) * iw} y={pad.t} width={((s.end - s.start) / d) * iw} height={ih} className={`cc-band ph-${s.phase}`} />
            {(s.end - s.start) / d > 0.16 && (
              <text x={pad.l + ((s.start + s.end) / 2 / d) * iw} y={pad.t - 5} className="cc-ph" textAnchor="middle">
                {PHASE_LABEL[s.phase]}
              </text>
            )}
          </g>
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={pad.t + ih} y2={pad.t + ih} className="cc-axis" />
        <line x1={pad.l} x2={pad.l} y1={pad.t} y2={pad.t + ih} className="cc-axis" />
        <text x={pad.l - 4} y={pad.t + 8} className="cc-y" textAnchor="end">{yLabels[1]}</text>
        <text x={pad.l - 4} y={pad.t + ih} className="cc-y" textAnchor="end">{yLabels[0]}</text>
        {series.map((s) => (
          <path key={s.label} d={path(s.values)} fill="none" stroke={s.color} strokeWidth={2.2} strokeDasharray={s.dashed ? '5 4' : undefined} strokeLinejoin="round" />
        ))}
        <line x1={pad.l + t * iw} x2={pad.l + t * iw} y1={pad.t - 2} y2={pad.t + ih + 2} className="cc-head" />
        {series.map((s) => {
          const i = Math.min(s.values.length - 1, Math.floor(t * s.values.length));
          return <circle key={s.label} cx={pad.l + t * iw} cy={pad.t + (1 - s.values[i]) * ih} r={3.6} fill={s.color} stroke="#0f1114" strokeWidth={1.4} />;
        })}
        <text x={W - pad.r} y={H - 4} className="cc-y" textAnchor="end">tempo do ciclo →</text>
      </svg>
      <figcaption>
        {series.map((s) => (
          <span key={s.label} className="cc-key">
            <i style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
        {caption && <small>{caption}</small>}
      </figcaption>
    </figure>
  );
}
