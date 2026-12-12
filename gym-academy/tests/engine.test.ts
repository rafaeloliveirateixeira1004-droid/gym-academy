import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Skeleton } from '../src/engine/skeleton';
import { Timeline } from '../src/engine/anim';
import { sampleTimeline } from '../src/engine/analysis';
import { EXERCISES, EXERCISE_BY_ID } from '../src/data/exercises';

describe('animações', () => {
  it('todas as timelines têm duração positiva e segmentos contínuos', () => {
    for (const e of EXERCISES) {
      const tl = new Timeline(e.anim);
      expect(tl.duration, e.id).toBeGreaterThan(1);
      let t = 0;
      for (const s of tl.segments) {
        expect(Math.abs(s.start - t), e.id).toBeLessThan(1e-9);
        t = s.end;
      }
      if (e.id === 'prancha') {
        expect(e.anim.segments.some((s) => s.phase === 'isometric')).toBe(true); // exercício isométrico
        continue;
      }
      expect(e.anim.segments.some((s) => s.phase === 'concentric'), e.id).toBe(true);
      expect(e.anim.segments.some((s) => s.phase === 'eccentric'), e.id).toBe(true);
    }
  });

  it('o esqueleto resolve todas as poses sem valores inválidos', () => {
    const sk = new Skeleton();
    const p = new Vector3();
    for (const e of EXERCISES) {
      const tl = new Timeline(e.anim);
      for (let i = 0; i < 12; i++) {
        sk.solve(tl.poseAt((i / 12) * tl.duration));
        for (const ref of ['handL', 'handR', 'ankleL', 'ankleR', 'head', 'pelvis'] as const) {
          sk.point(ref, p);
          expect(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z), `${e.id} ${ref}`).toBe(true);
        }
        // nada atravessa o chão de forma grosseira
        sk.point('head', p);
        expect(p.y, `${e.id} cabeça`).toBeGreaterThan(0.05);
      }
    }
  });

  it('IK: as mãos alcançam a barra no supino (comprimento dos ossos preservado)', () => {
    const sk = new Skeleton();
    const tl = new Timeline(EXERCISE_BY_ID['supino-reto'].anim);
    sk.solve(tl.poseAt(0));
    const s = sk.point('shoulderL', new Vector3());
    const el = sk.point('elbowL', new Vector3());
    const w = sk.point('wristL', new Vector3());
    expect(s.distanceTo(el)).toBeCloseTo(0.29, 2);
    expect(el.distanceTo(w)).toBeCloseTo(0.255, 2);
  });
});

describe('análise biomecânica', () => {
  it('rosca direta: torque externo no cotovelo é máximo perto de 90° de flexão', () => {
    const ex = EXERCISE_BY_ID['rosca-direta'];
    const s = sampleTimeline(new Timeline(ex.anim), { angles: ex.analysis.angles, torque: ex.analysis.torque, n: 200 });
    const i = s.torque.indexOf(Math.max(...s.torque));
    expect(s.angles.elbow[i]).toBeGreaterThan(70);
    expect(s.angles.elbow[i]).toBeLessThan(110);
  });

  it('rosca Scott: pico de torque acontece com o cotovelo mais estendido que na rosca direta', () => {
    const peak = (id: string) => {
      const ex = EXERCISE_BY_ID[id];
      const s = sampleTimeline(new Timeline(ex.anim), { angles: ex.analysis.angles, torque: ex.analysis.torque, n: 200 });
      return s.angles.elbow[s.torque.indexOf(Math.max(...s.torque))];
    };
    expect(peak('rosca-scott')).toBeLessThan(peak('rosca-direta') - 15);
  });

  it('cadeira flexora alonga mais os isquiotibiais que a mesa flexora', () => {
    const range = (id: string) => {
      const ex = EXERCISE_BY_ID[id];
      const s = sampleTimeline(new Timeline(ex.anim), { muscle: { id: 'isquiotibiais', side: 'L' }, n: 80 });
      return Math.max(...s.muscleLenAbs);
    };
    expect(range('cadeira-flexora')).toBeGreaterThan(range('mesa-flexora'));
  });

  it('panturrilha em pé alonga mais o gastrocnêmio que a sentada', () => {
    const mx = (id: string) => Math.max(...sampleTimeline(new Timeline(EXERCISE_BY_ID[id].anim), { muscle: { id: 'gastrocnemio', side: 'L' }, n: 60 }).muscleLenAbs);
    expect(mx('panturrilha-em-pe')).toBeGreaterThan(mx('panturrilha-sentado'));
  });

  it('tríceps francês alonga mais a cabeça longa que o tríceps na corda', () => {
    const mx = (id: string) => Math.max(...sampleTimeline(new Timeline(EXERCISE_BY_ID[id].anim), { muscle: { id: 'triceps_longa', side: 'L' }, n: 60 }).muscleLenAbs);
    expect(mx('triceps-frances')).toBeGreaterThan(mx('triceps-corda'));
  });
});
