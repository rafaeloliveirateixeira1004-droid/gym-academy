import { useMemo } from 'react';
import {
  BoxGeometry, CylinderGeometry, Material, Mesh, Quaternion, TorusGeometry, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { V3 } from '../../engine/types';
import { mats } from '../materials';

export const UNIT_CYL = new CylinderGeometry(1, 1, 1, 16, 1);
export const UNIT_CYL_LO = new CylinderGeometry(1, 1, 1, 8, 1);
export const UNIT_BOX = new BoxGeometry(1, 1, 1);
export const PULLEY = new TorusGeometry(0.05, 0.016, 8, 20);
export const roundBox = (w: number, h: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, r);

const UP = new Vector3(0, 1, 0);
const _d = new Vector3();
const _q = new Quaternion();

/** Posiciona um cilindro unitário entre a e b (atualização imperativa). */
export function setRod(mesh: Mesh | null | undefined, a: Vector3, b: Vector3, r: number) {
  if (!mesh) return;
  _d.subVectors(b, a);
  const len = _d.length();
  mesh.position.copy(a).addScaledVector(_d, 0.5);
  if (len > 1e-6) _q.setFromUnitVectors(UP, _d.divideScalar(len));
  mesh.quaternion.copy(_q);
  mesh.scale.set(r, Math.max(len, 1e-4), r);
}

export function Box({ p, s, mat = mats.steel, rot, round, shadow = true }: { p: V3; s: V3; mat?: Material; rot?: V3; round?: number; shadow?: boolean }) {
  const geo = useMemo(() => (round ? roundBox(s[0], s[1], s[2], round) : null), [round, s[0], s[1], s[2]]);
  if (geo)
    return <mesh geometry={geo} material={mat} position={p} rotation={rot ?? [0, 0, 0]} castShadow={shadow} receiveShadow />;
  return <mesh geometry={UNIT_BOX} material={mat} position={p} scale={s} rotation={rot ?? [0, 0, 0]} castShadow={shadow} receiveShadow />;
}

/** Tubo estático entre dois pontos. */
export function Tube({ a, b, r = 0.025, mat = mats.steel, lo }: { a: V3; b: V3; r?: number; mat?: Material; lo?: boolean }) {
  const t = useMemo(() => {
    const va = new Vector3(...a);
    const vb = new Vector3(...b);
    const d = vb.clone().sub(va);
    const len = d.length();
    const q = new Quaternion().setFromUnitVectors(UP, d.clone().normalize());
    return { pos: va.clone().addScaledVector(d, 0.5), q, len };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);
  return (
    <mesh
      geometry={lo ? UNIT_CYL_LO : UNIT_CYL}
      material={mat}
      position={t.pos}
      quaternion={t.q}
      scale={[r, t.len, r]}
      castShadow
      receiveShadow
    />
  );
}

/** Coluna de pesos (torre) com placas e pino. */
export function StackTower({ base, height = 2.1, yaw = 0, stackRef }: { base: V3; height?: number; yaw?: number; stackRef?: (g: import('three').Group | null) => void }) {
  return (
    <group position={base} rotation={[0, yaw, 0]}>
      <Box p={[0, height / 2, -0.1]} s={[0.42, height, 0.06]} mat={mats.steel} />
      <Box p={[-0.19, height / 2, 0.02]} s={[0.05, height, 0.05]} mat={mats.steel} />
      <Box p={[0.19, height / 2, 0.02]} s={[0.05, height, 0.05]} mat={mats.steel} />
      <Tube a={[-0.07, 0.05, 0.02]} b={[-0.07, height - 0.1, 0.02]} r={0.008} mat={mats.chrome} />
      <Tube a={[0.07, 0.05, 0.02]} b={[0.07, height - 0.1, 0.02]} r={0.008} mat={mats.chrome} />
      <Box p={[0, 0.03, 0.0]} s={[0.46, 0.06, 0.3]} mat={mats.rubber} />
      <group ref={stackRef}>
        {Array.from({ length: 12 }, (_, i) => (
          <Box key={i} p={[0, 0.08 + i * 0.032, 0.02]} s={[0.3, 0.028, 0.12]} mat={i === 11 ? mats.accent : mats.stack} />
        ))}
        <Tube a={[0, 0.07, 0.02]} b={[0, 0.5, 0.02]} r={0.006} mat={mats.chrome} />
      </group>
      <Box p={[0, height - 0.02, 0]} s={[0.46, 0.06, 0.3]} mat={mats.steelLight} />
    </group>
  );
}

/** Anilha (disco) com cores olímpicas. */
export function Plate({ x, r, w, mat }: { x: number; r: number; w: number; mat: Material }) {
  return <mesh geometry={UNIT_CYL} material={mat} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[r, w, r]} castShadow />;
}

export function Pad({ p, s, rot }: { p: V3; s: V3; rot?: V3 }) {
  return <Box p={p} s={s} rot={rot} mat={mats.pad} round={Math.min(0.03, s[1] / 2.2)} />;
}
