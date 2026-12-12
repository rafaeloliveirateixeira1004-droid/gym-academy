import { Suspense, useMemo, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Exercise } from '../data/types';
import type { ExercisePlayer } from '../engine/player';
import type { Samples } from '../engine/analysis';
import type { MuscleId } from '../engine/muscleGeo';
import { PlayerCtx } from './PlayerContext';
import { Mannequin, type Role } from './Mannequin';
import { SceneProps } from './props/SceneProps';
import { Lighting, StageRoom } from './Environment';
import { CameraRig, type ViewName } from './CameraRig';
import { MomentArmOverlay, Trajectory } from './Overlays';

export interface StageOptions {
  view: ViewName;
  viewNonce?: number;
  trajectory?: boolean;
  moment?: boolean;
  ghost?: boolean;
  plain?: boolean;
  focus?: MuscleId | null;
  shadows?: boolean;
  autoRotate?: boolean;
  distanceScale?: number;
  /** sem controles de órbita (usado em miniaturas/hero) */
  locked?: boolean;
}

export function rolesOf(ex: Exercise): Partial<Record<MuscleId, Role>> {
  const r: Partial<Record<MuscleId, Role>> = {};
  for (const m of ex.stabilizers) r[m.muscle] = 'stabilizer';
  for (const m of ex.secondary) r[m.muscle] = 'secondary';
  for (const m of ex.primary) r[m.muscle] = 'primary';
  return r;
}

function Ticker({ player }: { player: ExercisePlayer }) {
  useFrame((_, dt) => player.tick(dt));
  return null;
}

export function ExerciseStage({
  ex, player, samples, opts, onMuscleClick, onMuscleHover, children, background = '#15171b',
}: {
  children?: ReactNode;
  background?: string;
  ex: Exercise;
  player: ExercisePlayer;
  samples?: Samples | null;
  opts: StageOptions;
  onMuscleClick?: (id: MuscleId) => void;
  onMuscleHover?: (id: MuscleId | null) => void;
}) {
  const roles = useMemo(() => rolesOf(ex), [ex]);
  const cam = ex.camera;
  return (
    <Canvas
      shadows={opts.shadows !== false}
      dpr={[1, 2]}
      camera={{ fov: 36, near: 0.05, far: 60, position: [3, 1.6, 3] }}
      gl={{ antialias: true, preserveDrawingBuffer: false }}
      onPointerMissed={() => onMuscleHover?.(null)}
    >
      <color attach="background" args={[background]} />
      <fog attach="fog" args={[background, 7, 16]} />
      <PlayerCtx.Provider value={player}>
        <Ticker player={player} />
        <Lighting shadows={opts.shadows !== false} />
        <StageRoom />
        <Suspense fallback={null}>
          <Mannequin roles={roles} focus={opts.focus} plain={opts.plain} onMuscleClick={onMuscleClick} onMuscleHover={onMuscleHover} />
          {opts.ghost && player.ghostTl && <Mannequin ghost />}
          <SceneProps props={ex.scene} />
          {opts.trajectory && samples && <Trajectory samples={samples} />}
          {opts.moment && ex.analysis.torque && <MomentArmOverlay def={ex.analysis.torque} />}
          {children}
        </Suspense>
        <CameraRig
          view={opts.view}
          nonce={opts.viewNonce}
          target={cam.target}
          distance={cam.distance * (opts.distanceScale ?? 1)}
          sideSign={cam.sideSign ?? 1}
          height={cam.height ?? 0}
          autoRotate={opts.autoRotate}
          locked={opts.locked}
        />
      </PlayerCtx.Provider>
    </Canvas>
  );
}
