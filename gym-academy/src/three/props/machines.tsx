import { useMemo, useRef } from 'react';
import { Group, Mesh, Vector3 } from 'three';
import { usePlayer, useRigUpdate } from '../PlayerContext';
import { mats } from '../materials';
import { Box, Pad, StackTower, Tube, UNIT_CYL, setRod } from './common';
import type { V3 } from '../../engine/types';

const _a = new Vector3();
const _b = new Vector3();
const _c = new Vector3();
const _d = new Vector3();

const add = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];

/* ------------------------------------------------------------------ bancos */

/** Banco: plano, inclinado (back = ângulo do encosto), declinado ou assento com encosto. */
export function Bench({ pos, length = 1.2, back, seat, decline, yaw = 0 }: { pos: V3; length?: number; back?: number; seat?: boolean; decline?: number; yaw?: number }) {
  const h = pos[1];
  if (back !== undefined) {
    // pos = dobradiça entre assento e encosto (superfície superior)
    const a = (back * Math.PI) / 180;
    const bl = 0.82;
    const backCenter: V3 = [0, Math.sin(a) * bl * 0.5 + 0.0, -Math.cos(a) * bl * 0.5];
    return (
      <group position={pos} rotation={[0, yaw, 0]}>
        <Pad p={[0, -0.03, 0.19]} s={[0.3, 0.06, 0.38]} rot={[0.08, 0, 0]} />
        <Pad p={[backCenter[0], backCenter[1] - 0.03 * Math.cos(a), backCenter[2] - 0.03 * Math.sin(a)]} s={[0.3, 0.06, bl]} rot={[a, 0, 0]} />
        <Tube a={[0, -0.08, 0.3]} b={[0, -h, 0.42]} r={0.03} />
        <Tube a={[0, -0.08, -0.05]} b={[0, -h, -0.45]} r={0.03} />
        <Tube a={[0, -0.08, -0.05]} b={[0, Math.sin(a) * 0.45 - 0.1, -Math.cos(a) * 0.45]} r={0.025} />
        <Box p={[0, -h + 0.02, 0.42]} s={[0.42, 0.04, 0.06]} />
        <Box p={[0, -h + 0.02, -0.45]} s={[0.42, 0.04, 0.06]} />
        {seat && <Pad p={[0, -0.35, 0.45]} s={[0.25, 0.05, 0.12]} />}
      </group>
    );
  }
  if (decline !== undefined) {
    const a = (decline * Math.PI) / 180;
    return (
      <group position={pos} rotation={[0, yaw, 0]}>
        <group rotation={[-a, 0, 0]}>
          <Pad p={[0, -0.03, 0]} s={[0.3, 0.06, length]} />
          <Box p={[0, -0.09, 0]} s={[0.12, 0.06, length * 0.9]} mat={mats.steel} />
        </group>
        <Tube a={[0, -0.1, -0.4]} b={[0, -h, -0.45]} r={0.03} />
        <Tube a={[0, -0.1, 0.35]} b={[0, -h, 0.55]} r={0.03} />
        <Box p={[0, -h + 0.02, -0.45]} s={[0.42, 0.04, 0.06]} />
        <Box p={[0, -h + 0.02, 0.55]} s={[0.42, 0.04, 0.06]} />
        {/* apoio para as pernas */}
        <Tube a={[0, Math.sin(a) * 0.55 - 0.05, 0.62]} b={[0, Math.sin(a) * 0.55 + 0.1, 0.74]} r={0.025} />
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={UNIT_CYL} material={mats.pad} position={[s * 0.12, Math.sin(a) * 0.55 + 0.12, 0.76]} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 0.2, 0.05]} castShadow />
        ))}
      </group>
    );
  }
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <Pad p={[0, -0.03, 0]} s={[0.3, 0.06, length]} />
      <Box p={[0, -0.09, 0]} s={[0.12, 0.06, length * 0.9]} mat={mats.steel} />
      <Tube a={[0, -0.1, length * 0.38]} b={[0, -h, length * 0.42]} r={0.03} />
      <Tube a={[0, -0.1, -length * 0.38]} b={[0, -h, -length * 0.42]} r={0.03} />
      <Box p={[0, -h + 0.02, length * 0.42]} s={[0.42, 0.04, 0.06]} />
      <Box p={[0, -h + 0.02, -length * 0.42]} s={[0.42, 0.04, 0.06]} />
    </group>
  );
}

/* ---------------------------------------------------------- estações simples */

export function PullupBar({ pos, width = 1.2 }: { pos: V3; width?: number }) {
  const w = width / 2;
  return (
    <group>
      <Tube a={add(pos, -w - 0.1, 0, 0)} b={add(pos, w + 0.1, 0, 0)} r={0.016} mat={mats.chrome} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube a={[pos[0] + s * (w + 0.12), 0, pos[2] - 0.05]} b={[pos[0] + s * (w + 0.12), pos[1] + 0.12, pos[2] - 0.05]} r={0.04} />
          <Tube a={[pos[0] + s * (w + 0.12), 0, pos[2] - 0.75]} b={[pos[0] + s * (w + 0.12), pos[1] + 0.12, pos[2] - 0.75]} r={0.04} />
          <Tube a={[pos[0] + s * (w + 0.12), pos[1] + 0.12, pos[2] - 0.75]} b={[pos[0] + s * (w + 0.12), pos[1] + 0.12, pos[2] - 0.05]} r={0.04} />
          <Box p={[pos[0] + s * (w + 0.12), 0.02, pos[2] - 0.4]} s={[0.12, 0.04, 0.9]} />
        </group>
      ))}
      <Tube a={[pos[0] - w - 0.12, pos[1] + 0.12, pos[2] - 0.75]} b={[pos[0] + w + 0.12, pos[1] + 0.12, pos[2] - 0.75]} r={0.04} />
    </group>
  );
}

export function Mat({ pos, yaw = 0 }: { pos: V3; yaw?: number }) {
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <Box p={[0, 0.008, 0]} s={[0.62, 0.016, 1.8]} mat={mats.accent} round={0.006} shadow={false} />
    </group>
  );
}

export function Step({ pos }: { pos: V3 }) {
  return <Box p={[pos[0], pos[1] / 2, pos[2]]} s={[0.7, pos[1], 0.3]} mat={mats.rubber} round={0.01} />;
}

export function CrossoverFrame({ pos }: { pos: V3 }) {
  return (
    <group position={pos}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <StackTower base={[s * 1.25, 0, -0.15]} yaw={s * -0.25} height={2.25} />
          <Tube a={[s * 1.25, 0, 0.18]} b={[s * 1.25, 2.3, 0.18]} r={0.035} />
        </group>
      ))}
      <Tube a={[-1.25, 2.3, 0.18]} b={[1.25, 2.3, 0.18]} r={0.04} />
      <Tube a={[-1.25, 2.3, -0.15]} b={[1.25, 2.3, -0.15]} r={0.04} />
    </group>
  );
}

export function SquatRack({ pos }: { pos: V3 }) {
  return (
    <group position={pos}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube a={[s * 0.6, 0, -0.25]} b={[s * 0.6, 2.2, -0.25]} r={0.04} />
          <Tube a={[s * 0.6, 0, 0.35]} b={[s * 0.6, 2.2, 0.35]} r={0.04} />
          <Box p={[s * 0.6, 0.02, 0.05]} s={[0.1, 0.04, 0.8]} />
          <Tube a={[s * 0.6, 0.5, -0.25]} b={[s * 0.6, 0.5, 0.35]} r={0.025} mat={mats.chrome} />
          <Box p={[s * 0.6, 1.3, -0.17]} s={[0.07, 0.07, 0.1]} mat={mats.accent} />
        </group>
      ))}
      <Tube a={[-0.6, 2.2, -0.25]} b={[0.6, 2.2, -0.25]} r={0.04} />
      <Tube a={[-0.6, 2.2, 0.35]} b={[0.6, 2.2, 0.35]} r={0.04} />
    </group>
  );
}

/* ------------------------------------------------------- polias guiadas */

export function LatMachine({ pos }: { pos: V3 }) {
  // pos = centro do assento (superfície)
  const [x, y, z] = pos;
  return (
    <group>
      <Pad p={[x, y - 0.03, z]} s={[0.38, 0.06, 0.38]} />
      <Tube a={[x, y - 0.06, z]} b={[x, 0.02, z + 0.1]} r={0.04} />
      <Box p={[x, 0.02, z + 0.25]} s={[0.5, 0.04, 0.8]} />
      {/* rolos para as coxas */}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={UNIT_CYL} material={mats.pad} position={[x + s * 0.14, y + 0.2, z + 0.26]} rotation={[0, 0, Math.PI / 2]} scale={[0.055, 0.2, 0.055]} castShadow />
      ))}
      <Tube a={[x, y + 0.2, z + 0.26]} b={[x, y + 0.2, z + 0.55]} r={0.025} />
      <Tube a={[x, 0.02, z + 0.62]} b={[x, 2.35, z + 0.62]} r={0.05} />
      <Tube a={[x, 2.35, z + 0.62]} b={[x, 2.35, z - 0.05]} r={0.045} />
      <StackTower base={[x, 0, z + 0.85]} height={2.3} yaw={Math.PI} />
    </group>
  );
}

export function RowStation({ pos }: { pos: V3 }) {
  // pos = centro do assento; o cabo sai de uma polia baixa à frente (+Z)
  const [x, y, z] = pos;
  return (
    <group>
      <Pad p={[x, y - 0.03, z]} s={[0.32, 0.06, 0.5]} />
      <Box p={[x, (y - 0.06) / 2, z + 0.35]} s={[0.16, y - 0.06, 1.4]} mat={mats.steel} />
      <Box p={[x, 0.02, z + 0.35]} s={[0.4, 0.04, 1.6]} />
      {/* apoio para os pés */}
      <Box p={[x, 0.22, z + 0.82]} s={[0.5, 0.32, 0.04]} rot={[-0.35, 0, 0]} mat={mats.steelLight} />
      <StackTower base={[x, 0, z + 1.25]} height={2.1} yaw={Math.PI} />
    </group>
  );
}

/* ---------------------------------------------- máquinas com alavancas móveis */

export function LegExtension({ pos }: { pos: V3 }) {
  const player = usePlayer();
  const lever = useRef<Mesh>(null);
  const lever2 = useRef<Mesh>(null);
  const roller = useRef<Mesh>(null);
  const stack = useRef<Group | null>(null);
  const [x, y, z] = pos;
  useRigUpdate(() => {
    const sk = player.skel;
    sk.point('kneeL', _a).add(sk.point('kneeR', _b)).multiplyScalar(0.5);
    sk.point('shinFrontL', _c).add(sk.point('shinFrontR', _d)).multiplyScalar(0.5);
    _c.y -= 0.02;
    _c.z += 0.03;
    setRod(lever.current, new Vector3(0.28, _a.y, _a.z), new Vector3(0.28, _c.y, _c.z), 0.025);
    setRod(lever2.current, new Vector3(0.28, _c.y, _c.z), new Vector3(-0.0, _c.y, _c.z), 0.018);
    roller.current?.position.set(0, _c.y, _c.z);
    const ang = Math.atan2(_c.z - _a.z, _a.y - _c.y);
    if (stack.current) stack.current.position.y = Math.max(0, ang) * 0.32;
  });
  return (
    <group>
      <Pad p={[x, y - 0.03, z]} s={[0.42, 0.07, 0.5]} />
      <Pad p={[x, y + 0.36, z - 0.3]} s={[0.4, 0.62, 0.07]} rot={[-0.18, 0, 0]} />
      <Box p={[x, (y - 0.07) / 2, z - 0.05]} s={[0.12, y - 0.07, 0.6]} />
      <Box p={[x, 0.02, z]} s={[0.55, 0.04, 0.9]} />
      <Tube a={[0.28, y - 0.05, z + 0.25]} b={[0.28, y + 0.05, z + 0.25]} r={0.05} mat={mats.accent} />
      {/* pegadores laterais */}
      {[-1, 1].map((s) => (
        <Tube key={s} a={[s * 0.24, y + 0.02, z - 0.05]} b={[s * 0.3, y + 0.02, z + 0.1]} r={0.016} mat={mats.chrome} />
      ))}
      <mesh ref={lever} geometry={UNIT_CYL} material={mats.steel} castShadow />
      <mesh ref={lever2} geometry={UNIT_CYL} material={mats.steel} castShadow />
      <mesh ref={roller} geometry={UNIT_CYL} material={mats.pad} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 0.36, 0.05]} castShadow />
      <StackTower base={[-0.55, 0, z - 0.1]} yaw={Math.PI / 2} height={1.5} stackRef={(g) => { stack.current = g; }} />
    </group>
  );
}

export function LegCurlSeated({ pos }: { pos: V3 }) {
  const player = usePlayer();
  const lever = useRef<Mesh>(null);
  const lever2 = useRef<Mesh>(null);
  const roller = useRef<Mesh>(null);
  const thighPad = useRef<Group>(null);
  const stack = useRef<Group | null>(null);
  const [x, y, z] = pos;
  useRigUpdate(() => {
    const sk = player.skel;
    sk.point('kneeL', _a).add(sk.point('kneeR', _b)).multiplyScalar(0.5);
    sk.point('shinBackL', _c).add(sk.point('shinBackR', _d)).multiplyScalar(0.5);
    _c.z -= 0.035;
    setRod(lever.current, new Vector3(0.28, _a.y, _a.z), new Vector3(0.28, _c.y, _c.z), 0.025);
    setRod(lever2.current, new Vector3(0.28, _c.y, _c.z), new Vector3(0, _c.y, _c.z), 0.018);
    roller.current?.position.set(0, _c.y, _c.z);
    sk.point('kneeTopL', _b).add(sk.point('kneeTopR', _d)).multiplyScalar(0.5);
    thighPad.current?.position.set(0, _b.y + 0.06, _b.z - 0.02);
    const ang = Math.atan2(_a.z - _c.z, _a.y - _c.y);
    if (stack.current) stack.current.position.y = Math.max(0, ang + 0.3) * 0.3;
  });
  return (
    <group>
      <Pad p={[x, y - 0.03, z]} s={[0.42, 0.07, 0.5]} />
      <Pad p={[x, y + 0.36, z - 0.3]} s={[0.4, 0.62, 0.07]} rot={[-0.22, 0, 0]} />
      <Box p={[x, (y - 0.07) / 2, z - 0.05]} s={[0.12, y - 0.07, 0.6]} />
      <Box p={[x, 0.02, z]} s={[0.55, 0.04, 0.9]} />
      <group ref={thighPad}>
        <mesh geometry={UNIT_CYL} material={mats.pad} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 0.38, 0.05]} castShadow />
      </group>
      <mesh ref={lever} geometry={UNIT_CYL} material={mats.steel} castShadow />
      <mesh ref={lever2} geometry={UNIT_CYL} material={mats.steel} castShadow />
      <mesh ref={roller} geometry={UNIT_CYL} material={mats.pad} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 0.36, 0.05]} castShadow />
      <StackTower base={[-0.55, 0, z - 0.1]} yaw={Math.PI / 2} height={1.5} stackRef={(g) => { stack.current = g; }} />
    </group>
  );
}

export function LegCurlLying({ pos }: { pos: V3 }) {
  const player = usePlayer();
  const lever = useRef<Mesh>(null);
  const lever2 = useRef<Mesh>(null);
  const roller = useRef<Mesh>(null);
  const [x, y, z] = pos;
  useRigUpdate(() => {
    const sk = player.skel;
    sk.point('kneeL', _a).add(sk.point('kneeR', _b)).multiplyScalar(0.5);
    sk.point('shinBackL', _c).add(sk.point('shinBackR', _d)).multiplyScalar(0.5);
    _c.y += 0.035;
    setRod(lever.current, new Vector3(0.3, _a.y, _a.z), new Vector3(0.3, _c.y, _c.z), 0.025);
    setRod(lever2.current, new Vector3(0.3, _c.y, _c.z), new Vector3(0, _c.y, _c.z), 0.018);
    roller.current?.position.set(0, _c.y, _c.z);
  });
  // pos = topo do apoio do quadril; o banco se estende para -Z (tronco) e +Z (coxas)
  return (
    <group>
      <Pad p={[x, y - 0.04, z - 0.55]} s={[0.36, 0.07, 0.75]} rot={[-0.1, 0, 0]} />
      <Pad p={[x, y - 0.01, z + 0.12]} s={[0.36, 0.09, 0.62]} rot={[0.12, 0, 0]} />
      <Box p={[x, (y - 0.08) / 2, z - 0.2]} s={[0.14, y - 0.08, 1.2]} />
      <Box p={[x, 0.02, z - 0.2]} s={[0.55, 0.04, 1.5]} />
      {/* pegadores à frente */}
      {[-1, 1].map((s) => (
        <Tube key={s} a={[s * 0.18, y - 0.12, z - 0.95]} b={[s * 0.24, y + 0.05, z - 0.98]} r={0.016} mat={mats.chrome} />
      ))}
      <mesh ref={lever} geometry={UNIT_CYL} material={mats.steel} castShadow />
      <mesh ref={lever2} geometry={UNIT_CYL} material={mats.steel} castShadow />
      <mesh ref={roller} geometry={UNIT_CYL} material={mats.pad} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 0.36, 0.05]} castShadow />
      <StackTower base={[-0.55, 0, z + 0.4]} yaw={Math.PI / 2} height={1.4} />
    </group>
  );
}

export function LegPress({ pos, angle = 45 }: { pos: V3; angle?: number }) {
  const player = usePlayer();
  const sled = useRef<Group>(null);
  const a = (angle * Math.PI) / 180;
  const dir = useMemo(() => new Vector3(0, Math.sin(a), Math.cos(a)), [a]);
  const [x, y, z] = pos;
  useRigUpdate(() => {
    const sk = player.skel;
    sk.point('soleL', _a).add(sk.point('soleR', _b)).multiplyScalar(0.5);
    sled.current?.position.copy(_a).addScaledVector(dir, 0.0);
  });
  // pos = junção assento/encosto
  const railStart: V3 = [0, y - 0.05, z + 0.4];
  const railEnd: V3 = [0, railStart[1] + Math.sin(a) * 2.0, railStart[2] + Math.cos(a) * 2.0];
  return (
    <group>
      {/* assento e encosto reclinados */}
      <Pad p={[x, y - 0.02, z + 0.16]} s={[0.5, 0.08, 0.42]} rot={[-0.35, 0, 0]} />
      <Pad p={[x, y + 0.3, z - 0.26]} s={[0.5, 0.08, 0.75]} rot={[-(Math.PI / 2 - 0.62), 0, 0]} />
      <Box p={[x, (y - 0.06) / 2, z]} s={[0.6, y - 0.06, 0.9]} />
      {/* pegadores */}
      {[-1, 1].map((s) => (
        <Tube key={s} a={[s * 0.3, y + 0.05, z + 0.1]} b={[s * 0.3, y + 0.05, z + 0.35]} r={0.018} mat={mats.chrome} />
      ))}
      {/* trilhos a 45° */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube a={[s * 0.42, railStart[1], railStart[2]]} b={[s * 0.42, railEnd[1], railEnd[2]]} r={0.04} />
          <Tube a={[s * 0.42, railEnd[1], railEnd[2]]} b={[s * 0.42, 0, railEnd[2]]} r={0.04} />
          <Tube a={[s * 0.42, railStart[1], railStart[2]]} b={[s * 0.42, 0, railStart[2]]} r={0.04} />
        </group>
      ))}
      <Box p={[0, 0.02, (railStart[2] + railEnd[2]) / 2]} s={[1, 0.04, railEnd[2] - railStart[2] + 0.3]} />
      <group ref={sled} rotation={[-(Math.PI / 2 - a), 0, 0]}>
        {/* plataforma: face voltada para o assento */}
        <Box p={[0, 0, 0.03]} s={[0.78, 0.62, 0.05]} mat={mats.steelLight} rot={[Math.PI / 2, 0, 0]} />
        <Box p={[0, 0, 0.065]} s={[0.84, 0.66, 0.025]} mat={mats.steel} rot={[Math.PI / 2, 0, 0]} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh geometry={UNIT_CYL} material={mats.chrome} position={[s * 0.5, 0.15, 0.12]} rotation={[0, 0, Math.PI / 2]} scale={[0.025, 0.2, 0.025]} />
            <mesh geometry={UNIT_CYL} material={mats.plateBlue} position={[s * 0.52, 0.15, 0.12]} rotation={[0, 0, Math.PI / 2]} scale={[0.225, 0.05, 0.225]} castShadow />
            <mesh geometry={UNIT_CYL} material={mats.plateGreen} position={[s * 0.57, 0.15, 0.12]} rotation={[0, 0, Math.PI / 2]} scale={[0.225, 0.035, 0.225]} castShadow />
          </group>
        ))}
      </group>
    </group>
  );
}

export function Smith({ pos }: { pos: V3 }) {
  const player = usePlayer();
  const bar = useRef<Group>(null);
  const [x, , z] = pos;
  useRigUpdate(() => {
    player.skel.point('barBack', _a);
    bar.current?.position.set(x, _a.y, z);
  });
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube a={[x + s * 0.68, 0, z]} b={[x + s * 0.68, 2.25, z]} r={0.022} mat={mats.chrome} />
          <Tube a={[x + s * 0.8, 0, z - 0.3]} b={[x + s * 0.8, 2.3, z - 0.3]} r={0.045} />
          <Tube a={[x + s * 0.8, 0, z + 0.35]} b={[x + s * 0.8, 2.3, z + 0.35]} r={0.045} />
          <Box p={[x + s * 0.8, 0.02, z]} s={[0.12, 0.04, 0.9]} />
          <Tube a={[x + s * 0.8, 2.3, z - 0.3]} b={[x + s * 0.8, 2.3, z + 0.35]} r={0.045} />
          <Tube a={[x + s * 0.8, 0.45, z - 0.3]} b={[x + s * 0.8, 0.45, z + 0.35]} r={0.03} mat={mats.accent} />
        </group>
      ))}
      <Tube a={[x - 0.8, 2.3, z - 0.3]} b={[x + 0.8, 2.3, z - 0.3]} r={0.045} />
      <group ref={bar}>
        <mesh geometry={UNIT_CYL} material={mats.chrome} rotation={[0, 0, Math.PI / 2]} scale={[0.016, 1.9, 0.016]} castShadow />
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh geometry={UNIT_CYL} material={mats.steel} position={[s * 0.68, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 0.1, 0.05]} />
            <mesh geometry={UNIT_CYL} material={mats.plateBlue} position={[s * 0.8, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.225, 0.05, 0.225]} castShadow />
          </group>
        ))}
      </group>
    </group>
  );
}

export function CalfStanding({ pos }: { pos: V3 }) {
  const player = usePlayer();
  const pads = useRef<Group>(null);
  const stack = useRef<Group | null>(null);
  const base = useRef<number | null>(null);
  const [x, , z] = pos;
  useRigUpdate(() => {
    player.skel.point('shoulders', _a);
    if (base.current === null) base.current = _a.y;
    pads.current?.position.set(x, _a.y + 0.07, _a.z);
    if (stack.current) stack.current.position.y = Math.max(0, _a.y - base.current) * 1.2;
  });
  return (
    <group>
      <Box p={[x, 0.05, z + 0.07]} s={[0.6, 0.1, 0.22]} mat={mats.rubber} round={0.01} />
      <Box p={[x, 0.02, z - 0.1]} s={[0.8, 0.04, 0.9]} />
      <Tube a={[x - 0.35, 0, z - 0.4]} b={[x - 0.35, 2.1, z - 0.4]} r={0.045} />
      <Tube a={[x + 0.35, 0, z - 0.4]} b={[x + 0.35, 2.1, z - 0.4]} r={0.045} />
      <Tube a={[x - 0.35, 2.1, z - 0.4]} b={[x + 0.35, 2.1, z - 0.4]} r={0.045} />
      <group ref={pads}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Pad p={[s * 0.15, 0, 0]} s={[0.12, 0.08, 0.2]} />
            <Tube a={[s * 0.15, 0.02, -0.1]} b={[s * 0.3, 0.02, -0.4 - 0.0]} r={0.025} />
          </group>
        ))}
      </group>
      <StackTower base={[x, 0, z - 0.75]} height={2.1} stackRef={(g) => { stack.current = g; }} />
    </group>
  );
}

export function CalfSeated({ pos }: { pos: V3 }) {
  const player = usePlayer();
  const pad = useRef<Group>(null);
  const [x, y, z] = pos;
  useRigUpdate(() => {
    player.skel.point('kneeTopL', _a).add(player.skel.point('kneeTopR', _b)).multiplyScalar(0.5);
    pad.current?.position.set(x, _a.y + 0.05, _a.z - 0.02);
  });
  return (
    <group>
      <Pad p={[x, y - 0.03, z]} s={[0.4, 0.07, 0.38]} />
      <Box p={[x, (y - 0.07) / 2, z + 0.15]} s={[0.12, y - 0.07, 0.75]} />
      <Box p={[x, 0.02, z + 0.2]} s={[0.55, 0.04, 1.0]} />
      <Box p={[x, 0.08, z + 0.5]} s={[0.5, 0.08, 0.16]} mat={mats.rubber} round={0.01} />
      <group ref={pad}>
        <Pad p={[0, 0, 0]} s={[0.42, 0.07, 0.16]} />
        <Tube a={[0.25, 0, 0]} b={[0.25, -0.3, 0.12]} r={0.025} />
        <mesh geometry={UNIT_CYL} material={mats.chrome} position={[0.36, -0.1, 0.05]} rotation={[0, 0, Math.PI / 2]} scale={[0.025, 0.2, 0.025]} />
        <mesh geometry={UNIT_CYL} material={mats.plateGreen} position={[0.4, -0.1, 0.05]} rotation={[0, 0, Math.PI / 2]} scale={[0.225, 0.035, 0.225]} castShadow />
      </group>
    </group>
  );
}

export function Preacher({ pos }: { pos: V3 }) {
  // pos = borda superior do apoio dos braços
  const [x, y, z] = pos;
  return (
    <group>
      <group position={[x, y, z]} rotation={[0.8, 0, 0]}>
        <Pad p={[0, -0.04, 0.2]} s={[0.46, 0.06, 0.4]} />
      </group>
      <Tube a={[x, y - 0.25, z + 0.12]} b={[x, 0.02, z + 0.05]} r={0.04} />
      <Pad p={[x, 0.59, z - 0.14]} s={[0.36, 0.07, 0.3]} />
      <Tube a={[x, 0.55, z - 0.14]} b={[x, 0.02, z - 0.1]} r={0.04} />
      <Box p={[x, 0.02, z + 0.05]} s={[0.5, 0.04, 0.8]} />
      {/* apoio da barra */}
      {[-1, 1].map((s) => (
        <Tube key={s} a={[x + s * 0.3, y - 0.3, z + 0.22]} b={[x + s * 0.32, y - 0.2, z + 0.3]} r={0.015} mat={mats.chrome} />
      ))}
    </group>
  );
}

export function PecDeck({ pos, reverse = false }: { pos: V3; reverse?: boolean }) {
  const player = usePlayer();
  const armL = useRef<Mesh>(null);
  const armR = useRef<Mesh>(null);
  const gripL = useRef<Mesh>(null);
  const gripR = useRef<Mesh>(null);
  const colL = useRef<Mesh>(null);
  const colR = useRef<Mesh>(null);
  const [x, y, z] = pos;
  useRigUpdate(() => {
    const sk = player.skel;
    for (const s of ['L', 'R'] as const) {
      const sh = sk.point(s === 'L' ? 'shoulderL' : 'shoulderR', _a);
      const hand = sk.point(s === 'L' ? 'handL' : 'handR', _b);
      const pivot = _c.set(sh.x, hand.y + 0.0, sh.z);
      setRod(s === 'L' ? armL.current : armR.current, pivot, hand, 0.02);
      setRod(s === 'L' ? colL.current : colR.current, new Vector3(sh.x, hand.y, sh.z), new Vector3(sh.x, 1.95, sh.z), 0.03);
      setRod(s === 'L' ? gripL.current : gripR.current, new Vector3(hand.x, hand.y - 0.1, hand.z), new Vector3(hand.x, hand.y + 0.1, hand.z), 0.017);
    }
  });
  const back = reverse ? 1 : -1; // encosto atrás (normal) ou almofada no peito (inverso)
  return (
    <group>
      <Pad p={[x, y - 0.03, z]} s={[0.4, 0.07, 0.38]} />
      <Box p={[x, (y - 0.07) / 2, z]} s={[0.12, y - 0.07, 0.3]} />
      <Pad p={[x, y + 0.42, z + back * 0.24]} s={[0.36, 0.7, 0.07]} />
      <Tube a={[x, 0.02, z + back * 0.32]} b={[x, 2.0, z + back * 0.32]} r={0.05} />
      <Tube a={[x - 0.35, 2.0, z + back * 0.32]} b={[x + 0.35, 2.0, z + back * 0.32]} r={0.045} />
      <Box p={[x, 0.02, z]} s={[0.6, 0.04, 1.0]} />
      <mesh ref={armL} geometry={UNIT_CYL} material={mats.steel} castShadow />
      <mesh ref={armR} geometry={UNIT_CYL} material={mats.steel} castShadow />
      <mesh ref={colL} geometry={UNIT_CYL} material={mats.steelLight} castShadow />
      <mesh ref={colR} geometry={UNIT_CYL} material={mats.steelLight} castShadow />
      <mesh ref={gripL} geometry={UNIT_CYL} material={mats.pad} castShadow />
      <mesh ref={gripR} geometry={UNIT_CYL} material={mats.pad} castShadow />
      <StackTower base={[x, 0, z + back * 0.62]} height={2.0} yaw={reverse ? Math.PI : 0} />
    </group>
  );
}

export function RowMachine({ pos }: { pos: V3 }) {
  const player = usePlayer();
  const levL = useRef<Mesh>(null);
  const levR = useRef<Mesh>(null);
  const gL = useRef<Mesh>(null);
  const gR = useRef<Mesh>(null);
  const [x, y, z] = pos;
  const pivotY = 1.75;
  const pivotZ = z + 0.65;
  useRigUpdate(() => {
    const sk = player.skel;
    for (const s of ['L', 'R'] as const) {
      const h = sk.point(s === 'L' ? 'handL' : 'handR', _a);
      const piv = new Vector3(h.x * 1.05, pivotY, pivotZ);
      setRod(s === 'L' ? levL.current : levR.current, piv, h, 0.026);
      setRod(s === 'L' ? gL.current : gR.current, new Vector3(h.x, h.y - 0.09, h.z), new Vector3(h.x, h.y + 0.09, h.z), 0.017);
    }
  });
  return (
    <group>
      <Pad p={[x, y - 0.03, z]} s={[0.4, 0.07, 0.38]} />
      <Box p={[x, (y - 0.07) / 2, z]} s={[0.12, y - 0.07, 0.3]} />
      {/* apoio de peito */}
      <Pad p={[x, y + 0.42, z + 0.36]} s={[0.36, 0.5, 0.08]} rot={[0.12, 0, 0]} />
      <Tube a={[x, y + 0.3, z + 0.42]} b={[x, 0.02, z + 0.5]} r={0.04} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube a={[x + s * 0.4, 0.02, pivotZ + 0.1]} b={[x + s * 0.4, pivotY + 0.05, pivotZ + 0.1]} r={0.045} />
          <Tube a={[x + s * 0.4, pivotY, pivotZ + 0.1]} b={[x + s * 0.28, pivotY, pivotZ]} r={0.035} />
          <mesh geometry={UNIT_CYL} material={mats.plateBlack} position={[x + s * 0.48, 0.65, pivotZ - 0.25]} rotation={[0, 0, Math.PI / 2]} scale={[0.225, 0.05, 0.225]} castShadow />
        </group>
      ))}
      <Box p={[x, 0.02, z + 0.4]} s={[1.0, 0.04, 1.2]} />
      <mesh ref={levL} geometry={UNIT_CYL} material={mats.steelLight} castShadow />
      <mesh ref={levR} geometry={UNIT_CYL} material={mats.steelLight} castShadow />
      <mesh ref={gL} geometry={UNIT_CYL} material={mats.pad} />
      <mesh ref={gR} geometry={UNIT_CYL} material={mats.pad} />
    </group>
  );
}
