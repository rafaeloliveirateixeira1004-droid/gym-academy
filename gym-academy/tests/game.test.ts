import { describe, expect, it } from 'vitest';
import { __all, buildRound, QUIZ_LEVELS, AUTHORED_COUNT } from '../src/game/questions';
import { CHALLENGES } from '../src/game/challenges';
import { STATIONS } from '../src/game/stations';
import { ACHIEVEMENTS, STATION_COUNT } from '../src/game/achievements';
import { levelFromXp, xpForLevel } from '../src/game/levels';
import { EXERCISE_BY_ID, EXERCISES } from '../src/data/exercises';
import { REF_BY_ID } from '../src/data/references';

describe('quiz', () => {
  it('todas as perguntas têm 3–4 alternativas distintas e uma resposta válida', () => {
    for (const seed of [1, 2, 3]) {
      for (const q of __all(seed)) {
        expect(q.options.length, q.id).toBeGreaterThanOrEqual(3);
        expect(new Set(q.options.map((o) => o.toLowerCase())).size, `${q.id}: ${q.options.join(' | ')}`).toBe(q.options.length);
        expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
        expect(q.answer, q.id).toBeLessThan(q.options.length);
        if (q.ref) expect(REF_BY_ID[q.ref], q.id).toBeTruthy();
        if (q.exId) expect(EXERCISE_BY_ID[q.exId], q.id).toBeTruthy();
      }
    }
    expect(AUTHORED_COUNT).toBeGreaterThanOrEqual(50);
  });

  it('cada nível monta uma rodada de 8 perguntas sem repetição', () => {
    for (const l of QUIZ_LEVELS) {
      const r = buildRound(l.level, 8, 42);
      expect(r.length).toBe(8);
      expect(new Set(r.map((q) => q.id)).size).toBe(8);
      expect(r.every((q) => q.level === l.level)).toBe(true);
    }
  });
});

describe('desafios, estações e conquistas', () => {
  it('cada desafio tem exatamente uma melhor alternativa', () => {
    for (const c of CHALLENGES) {
      expect(c.options.filter((o) => o.ok).length, c.id).toBe(1);
      expect(c.options.length, c.id).toBe(4);
      for (const r of c.refs ?? []) expect(REF_BY_ID[r], `${c.id} ${r}`).toBeTruthy();
      if (c.exId) expect(EXERCISE_BY_ID[c.exId], c.id).toBeTruthy();
    }
    for (const t of [1, 2, 3]) expect(CHALLENGES.filter((c) => c.tier === t).length).toBeGreaterThanOrEqual(2);
  });

  it('todas as estações apontam para exercícios existentes e todo exercício está em alguma estação', () => {
    expect(STATIONS.length).toBe(STATION_COUNT);
    const all = new Set<string>();
    for (const s of STATIONS) for (const e of s.exercises) {
      expect(EXERCISE_BY_ID[e], `${s.id} ${e}`).toBeTruthy();
      all.add(e);
    }
    for (const e of EXERCISES) expect(all.has(e.id), e.id).toBe(true);
  });

  it('níveis crescem e conquistas têm ids únicos', () => {
    for (let n = 2; n < 30; n++) expect(xpForLevel(n)).toBeGreaterThan(xpForLevel(n - 1));
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(xpForLevel(5)).level).toBe(5);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
  });
});
