import { Skeleton } from './skeleton';
import { Timeline, type SegmentInfo } from './anim';
import type { AnimDef } from './types';

export interface PlayerUIState {
  time: number;
  duration: number;
  playing: boolean;
  speed: number;
  segment: SegmentInfo;
  cycles: number;
}

/**
 * Controla o tempo da demonstração e resolve o esqueleto a cada quadro.
 * Componentes 3D registram callbacks de atualização (sem re-render do React).
 */
export class ExercisePlayer {
  tl: Timeline;
  readonly skel = new Skeleton();
  ghostTl: Timeline | null = null;
  readonly ghostSkel = new Skeleton();
  time = 0;
  speed = 1;
  playing = true;
  cycles = 0;
  private updaters = new Set<() => void>();
  private uiListeners = new Set<(s: PlayerUIState) => void>();
  private lastUi = 0;
  private lastSeg = -1;

  constructor(anim: AnimDef, ghost?: AnimDef | null) {
    this.tl = new Timeline(anim);
    if (ghost) this.ghostTl = new Timeline(ghost);
    this.evaluate();
  }

  setAnim(anim: AnimDef, ghost?: AnimDef | null) {
    this.tl = new Timeline(anim);
    this.ghostTl = ghost ? new Timeline(ghost) : null;
    this.time = 0;
    this.cycles = 0;
    this.evaluate();
    this.emitUi(true);
  }

  setGhost(ghost: AnimDef | null) {
    this.ghostTl = ghost ? new Timeline(ghost) : null;
    this.evaluate();
  }

  onUpdate(fn: () => void) {
    this.updaters.add(fn);
    return () => {
      this.updaters.delete(fn);
    };
  }

  onUi(fn: (s: PlayerUIState) => void) {
    this.uiListeners.add(fn);
    fn(this.uiState());
    return () => {
      this.uiListeners.delete(fn);
    };
  }

  uiState(): PlayerUIState {
    return {
      time: this.tl.wrap(this.time),
      duration: this.tl.duration,
      playing: this.playing,
      speed: this.speed,
      segment: this.tl.segmentAt(this.time),
      cycles: this.cycles,
    };
  }

  private emitUi(force = false) {
    const now = performance.now();
    const seg = this.tl.segmentAt(this.time).index;
    if (!force && now - this.lastUi < 66 && seg === this.lastSeg) return;
    this.lastUi = now;
    this.lastSeg = seg;
    const s = this.uiState();
    for (const l of this.uiListeners) l(s);
  }

  tick(dt: number) {
    if (this.playing) {
      const before = this.time;
      this.time += Math.min(dt, 0.1) * this.speed;
      if (Math.floor(this.time / this.tl.duration) > Math.floor(before / this.tl.duration)) this.cycles++;
    }
    this.evaluate();
    this.emitUi();
  }

  evaluate() {
    this.skel.solve(this.tl.poseAt(this.time));
    if (this.ghostTl) {
      // o "fantasma" acompanha a mesma fração do ciclo
      const f = this.tl.wrap(this.time) / this.tl.duration;
      this.ghostSkel.solve(this.ghostTl.poseAt(f * this.ghostTl.duration));
    }
    for (const u of this.updaters) u();
  }

  setTime(t: number) {
    this.time = t;
    this.evaluate();
    this.emitUi(true);
  }

  setPlaying(p: boolean) {
    this.playing = p;
    this.emitUi(true);
  }

  setSpeed(s: number) {
    this.speed = s;
    this.emitUi(true);
  }

  /** Avança até o próximo keyframe (para estudo quadro a quadro). */
  stepKey(dir: 1 | -1) {
    const t = this.tl.wrap(this.time);
    const marks = this.tl.segments.map((s) => s.start).concat([this.tl.duration]);
    let target: number;
    if (dir > 0) target = marks.find((m) => m > t + 1e-3) ?? 0;
    else target = [...marks].reverse().find((m) => m < t - 1e-3) ?? marks[marks.length - 2];
    this.playing = false;
    this.setTime(target % this.tl.duration);
  }
}
