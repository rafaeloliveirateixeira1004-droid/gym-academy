/** Progressão: XP necessário cresce de forma suave a cada nível. */
export interface Rank {
  minLevel: number;
  title: string;
  plate: 'green' | 'yellow' | 'blue' | 'red' | 'black';
}

export const RANKS: Rank[] = [
  { minLevel: 1, title: 'Novato', plate: 'green' },
  { minLevel: 3, title: 'Iniciante', plate: 'green' },
  { minLevel: 5, title: 'Praticante', plate: 'yellow' },
  { minLevel: 8, title: 'Intermediário', plate: 'yellow' },
  { minLevel: 12, title: 'Avançado', plate: 'blue' },
  { minLevel: 16, title: 'Especialista em Técnica', plate: 'blue' },
  { minLevel: 20, title: 'Mestre da Biomecânica', plate: 'red' },
  { minLevel: 25, title: 'Lenda do Ferro', plate: 'black' },
];

/** XP total necessário para alcançar o nível n (n ≥ 1). */
export const xpForLevel = (n: number) => (n <= 1 ? 0 : Math.round(40 * (n - 1) + 12 * (n - 1) * (n - 1)));

export function levelFromXp(xp: number) {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  const cur = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const rank = [...RANKS].reverse().find((r) => level >= r.minLevel)!;
  const nextRank = RANKS.find((r) => r.minLevel > level) ?? null;
  return { level, rank, nextRank, into: xp - cur, need: next - cur, ratio: (xp - cur) / (next - cur) };
}
