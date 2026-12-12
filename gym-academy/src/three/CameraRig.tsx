import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Vector3 } from 'three';
import type { OrbitControls as OrbitImpl } from 'three-stdlib';
import type { V3 } from '../engine/types';

export type ViewName = 'front' | 'side' | 'diag' | 'back' | 'top';

/** Posição da câmera para um ângulo pré-definido. */
export function viewPosition(view: ViewName, target: V3, distance: number, sideSign: 1 | -1 = 1, height = 0): Vector3 {
  const az =
    view === 'front' ? 0 : view === 'side' ? (Math.PI / 2) * sideSign : view === 'diag' ? (Math.PI / 4) * sideSign : view === 'back' ? Math.PI : 0;
  const elev = view === 'top' ? 1.15 : 0.16;
  const r = distance;
  return new Vector3(
    target[0] + Math.sin(az) * Math.cos(elev) * r,
    target[1] + Math.sin(elev) * r + height,
    target[2] + Math.cos(az) * Math.cos(elev) * r,
  );
}

export function CameraRig({
  view, target, distance, sideSign = 1, height = 0, nonce = 0, minDistance = 1.2, maxDistance = 9, autoRotate = false, locked = false,
}: { view: ViewName; target: V3; distance: number; sideSign?: 1 | -1; height?: number; nonce?: number; minDistance?: number; maxDistance?: number; autoRotate?: boolean; locked?: boolean }) {
  const controls = useRef<OrbitImpl>(null);
  const { camera } = useThree();
  const anim = useRef<{ pos: Vector3; tgt: Vector3 } | null>(null);
  const first = useRef(true);

  useEffect(() => {
    const pos = viewPosition(view, target, distance, sideSign, height);
    const tgt = new Vector3(...target);
    if (first.current) {
      camera.position.copy(pos);
      controls.current?.target.copy(tgt);
      camera.lookAt(tgt);
      first.current = false;
      return;
    }
    anim.current = { pos, tgt };
  }, [view, target[0], target[1], target[2], distance, sideSign, height, nonce]);

  useFrame(() => {
    const a = anim.current;
    const c = controls.current;
    if (!a || !c) return;
    camera.position.lerp(a.pos, 0.12);
    c.target.lerp(a.tgt, 0.12);
    c.update();
    if (camera.position.distanceTo(a.pos) < 0.005) anim.current = null;
  });

  return (
    <OrbitControls
      ref={controls as any}
      makeDefault
      enableDamping
      dampingFactor={0.12}
      minDistance={minDistance}
      maxDistance={maxDistance}
      maxPolarAngle={Math.PI * 0.53}
      autoRotate={autoRotate}
      autoRotateSpeed={0.6}
      enabled={!locked}
      onStart={() => { anim.current = null; }}
    />
  );
}
