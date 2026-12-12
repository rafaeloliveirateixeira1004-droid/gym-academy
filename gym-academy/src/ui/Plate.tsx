import type { Rank } from '../game/levels';

const PLATE: Record<Rank['plate'], { fill: string; ink: string }> = {
  green: { fill: '#2b9a55', ink: '#eafff1' },
  yellow: { fill: '#e9ae0b', ink: '#231a00' },
  blue: { fill: '#2c67d6', ink: '#eef4ff' },
  red: { fill: '#d8322a', ink: '#fff1ef' },
  black: { fill: '#1a1a1c', ink: '#f2c94c' },
};

/** Distintivo de nível em forma de anilha olímpica. */
export function PlateBadge({ level, plate, size = 44 }: { level: number; plate: Rank['plate']; size?: number }) {
  const c = PLATE[plate];
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="plate-badge" aria-label={`Nível ${level}`}>
      <circle cx="24" cy="24" r="23" fill={c.fill} />
      <circle cx="24" cy="24" r="23" fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="2" />
      <circle cx="24" cy="24" r="17.5" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1" />
      <circle cx="24" cy="24" r="16" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="1" />
      <circle cx="24" cy="24" r="4.2" fill="#0d0f12" stroke="rgba(255,255,255,.25)" strokeWidth="1" />
      <text x="24" y="16.5" textAnchor="middle" fontSize="7" fontWeight="800" fill={c.ink} fontFamily="'Big Shoulders Display', sans-serif" letterSpacing=".5">NÍVEL</text>
      <text x="24" y="40" textAnchor="middle" fontSize="11" fontWeight="900" fill={c.ink} fontFamily="'Big Shoulders Display', sans-serif">{level}</text>
    </svg>
  );
}

export const PLATE_COLORS = PLATE;
