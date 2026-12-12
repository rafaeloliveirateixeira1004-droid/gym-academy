import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../src/data/exercises';
import { CONTENT } from '../src/data/exercises/content';
import { MOTIONS } from '../src/data/motion';
import { REF_BY_ID } from '../src/data/references';
import { MUSCLE_BY_ID } from '../src/data/muscles';
import { MUSCLE_GEO } from '../src/engine/muscleGeo';

describe('integridade dos dados', () => {
  it('todo movimento tem conteúdo e vice-versa', () => {
    expect(Object.keys(CONTENT).sort()).toEqual(Object.keys(MOTIONS).sort());
    expect(EXERCISES.length).toBeGreaterThanOrEqual(39);
  });

  it('cada exercício tem ficha completa', () => {
    for (const e of EXERCISES) {
      const ctx = e.id;
      expect(e.name, ctx).not.toBe(e.id);
      expect(e.summary.length, ctx).toBeGreaterThan(40);
      expect(e.primary.length, ctx).toBeGreaterThan(0);
      expect(e.joints.length, ctx).toBeGreaterThan(0);
      expect(e.jointActions.length, ctx).toBeGreaterThan(0);
      expect(e.setup.length, ctx).toBeGreaterThan(1);
      expect(e.steps.length, ctx).toBeGreaterThan(2);
      expect(e.errors.length, ctx).toBeGreaterThan(1);
      expect(e.safety.length, ctx).toBeGreaterThan(0);
      expect(e.refs.length, ctx).toBeGreaterThan(0);
      expect(e.biomechanics.momentArm.length, ctx).toBeGreaterThan(30);
      expect(e.equipment.length, ctx).toBeGreaterThan(0);
    }
  });

  it('referências e músculos citados existem', () => {
    for (const e of EXERCISES) {
      for (const r of e.refs) expect(REF_BY_ID[r], `${e.id} → ${r}`).toBeTruthy();
      for (const m of [...e.primary, ...e.secondary, ...e.stabilizers]) {
        expect(MUSCLE_BY_ID[m.muscle], `${e.id} → ${m.muscle}`).toBeTruthy();
        expect(MUSCLE_GEO.some((g) => g.id === m.muscle), `${e.id} → geo ${m.muscle}`).toBe(true);
      }
      if (e.analysis.muscle) expect(MUSCLE_BY_ID[e.analysis.muscle.id]).toBeTruthy();
    }
  });

  it('erros técnicos (faults) têm alternativas', () => {
    for (const e of EXERCISES) for (const f of e.faults ?? []) {
      expect(f.distractors.length, `${e.id}:${f.id}`).toBeGreaterThanOrEqual(2);
      expect(Object.keys(f.keys).length + Object.keys(f.segs ?? {}).length, `${e.id}:${f.id}`).toBeGreaterThan(0);
    }
  });
});
