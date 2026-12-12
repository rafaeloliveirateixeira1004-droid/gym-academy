import { useMemo, useRef } from 'react';
import { Group, Mesh, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { usePlayer, useRigUpdate } from '../PlayerContext';
import { mats, plateMaterial, C3 } from '../materials';
import { PULLEY, StackTower, UNIT_CYL, setRod } from './common';
import type { PointRef, V3 } from '../../engine/types';

const X = new Vector3(1, 0, 0);
const _fadeA = new Vector3();
const _fadeB = new Vector3();
const Y = new Vector3(0, 1, 0);
const _a = new Vector3();
const _b = new Vector3();
const _c = new Vector3();
const _q = new Quaternion();

const PLATE_SPEC: Record<number, { r: number; w: number; color: string }> = {
  25: { r: 0.225, w: 0.06, color: C3.plateRed },
  20: { r: 0.225, w: 0.052, color: C3.plateBlue },
  15: { r: 0.225, w: 0.042, color: C3.plateYellow },
  10: { r: 0.225, w: 0.034, color: C3.plateGreen },
  5: { r: 0.12, w: 0.026, color: C3.plateBlack },
  2.5: { r: 0.1, w: 0.02, color: C3.plateBlack },
};

void plateMaterial;

/** Barra olímpica (ou W) presa às mãos ou às costas. */
export function Barbell({ attach, ez = false, plates, length }: { attach: 'hands' | 'barBack'; ez?: boolean; plates?: number[]; length?: number }) {
  const player = usePlayer();
  const g = useRef<Group>(null);
  const L = length ?? (ez ? 1.2 : 2.2);
  const pl = plates ?? (ez ? [5] : [20, 10]);
  const sleeveStart = ez ? 0.42 : 0.66;

  useRigUpdate(() => {
    const sk = player.skel;
    if (!g.current) return;
    if (attach === 'hands') {
      sk.point('handL', _a);
      sk.point('handR', _b);
      // a barra passa pelo centro da pegada
      g.current.position.copy(_a).add(_b).multiplyScalar(0.5);
      _c.subVectors(_a, _b);
      if (_c.lengthSq() < 0.01) _c.set(1, 0, 0);
      _q.setFromUnitVectors(X, _c.normalize());
      g.current.quaternion.copy(_q);
    } else {
      sk.point('barBack', _a);
      sk.point('shoulderL', _b);
      sk.point('shoulderR', _c);
      g.current.position.copy(_a);
      _c.subVectors(_b, _c).normalize();
      _q.setFromUnitVectors(X, _c);
      g.current.quaternion.copy(_q);
    }
  });

  // anilhas ficam translúcidas quando a câmera olha ao longo da barra (vista lateral)
  const plateMatsLocal = useMemo(() => {
    const m: Record<string, MeshStandardMaterial> = {};
    for (const c of [C3.plateRed, C3.plateBlue, C3.plateYellow, C3.plateGreen, C3.plateBlack]) {
      m[c] = new MeshStandardMaterial({ color: c, roughness: 0.55, transparent: true, opacity: 1 });
    }
    return m;
  }, []);
  // chamada a cada renderização de cada anilha, com a câmera daquele render
  const fade = (mesh: Mesh, camera: import('three').Camera) => {
    if (!g.current) return;
    const axis = _fadeA.set(1, 0, 0).applyQuaternion(g.current.quaternion);
    const toCam = _fadeB.copy(camera.position).sub(g.current.position).normalize();
    const al = Math.abs(axis.dot(toCam));
    const op = al > 0.72 ? Math.max(0.16, 1 - (al - 0.72) * 3.2) : 1;
    const mm = mesh.material as MeshStandardMaterial;
    mm.opacity = op;
    mm.depthWrite = op > 0.95;
  };

  const platesMeshes = useMemo(() => {
    const out: { x: number; r: number; w: number; color: string }[] = [];
    for (const s of [1, -1]) {
      let x = sleeveStart + 0.04;
      for (const kg of pl) {
        const spec = PLATE_SPEC[kg];
        out.push({ x: s * (x + spec.w / 2), r: spec.r, w: spec.w, color: spec.color });
        x += spec.w + 0.004;
      }
    }
    return out;
  }, [pl.join(','), sleeveStart]);

  return (
    <group ref={g}>
      {ez ? (
        <EzShaft half={sleeveStart} />
      ) : (
        <mesh geometry={UNIT_CYL} material={mats.chrome} rotation={[0, 0, Math.PI / 2]} scale={[0.014, sleeveStart * 2, 0.014]} castShadow />
      )}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh geometry={UNIT_CYL} material={mats.chrome} position={[s * (sleeveStart + 0.02), 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.04, 0.04, 0.04]} />
          <mesh geometry={UNIT_CYL} material={mats.chrome} position={[s * (sleeveStart + (L / 2 - sleeveStart) / 2), 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.025, L / 2 - sleeveStart, 0.025]} castShadow />
        </group>
      ))}
      {platesMeshes.map((p, i) => (
        <mesh
          key={i}
          geometry={UNIT_CYL}
          material={plateMatsLocal[p.color]}
          position={[p.x, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          scale={[p.r, p.w, p.r]}
          castShadow
          onBeforeRender={function (this: Mesh, _r, _s, cam) { fade(this, cam); }}
        />
      ))}
    </group>
  );
}

/** Haste da barra W (ondulada no centro). */
function EzShaft({ half }: { half: number }) {
  const pts: V3[] = [
    [-half, 0, 0], [-0.2, 0, 0], [-0.15, 0, -0.025], [-0.08, 0, 0.0], [0.08, 0, 0.0], [0.15, 0, -0.025], [0.2, 0, 0], [half, 0, 0],
  ];
  return (
    <group>
      {pts.slice(0, -1).map((p, i) => (
        <RodStatic key={i} a={p} b={pts[i + 1]} r={0.014} />
      ))}
    </group>
  );
}

function RodStatic({ a, b, r }: { a: V3; b: V3; r: number }) {
  const ref = useRef<Mesh>(null);
  const va = useMemo(() => new Vector3(...a), [a]);
  const vb = useMemo(() => new Vector3(...b), [b]);
  return <mesh ref={(m) => { (ref as any).current = m; setRod(m, va, vb, r); }} geometry={UNIT_CYL} material={mats.chrome} castShadow />;
}

/** Halter hexagonal. */
function DumbbellMesh({ head = 0.07 }: { head?: number }) {
  return (
    <group>
      <mesh geometry={UNIT_CYL} material={mats.chrome} rotation={[0, 0, Math.PI / 2]} scale={[0.016, 0.15, 0.016]} castShadow />
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh geometry={HEX} material={mats.rubber} position={[s * 0.11, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[head, 0.07, head]} castShadow />
          <mesh geometry={UNIT_CYL} material={mats.chrome} position={[s * 0.077, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.024, 0.006, 0.024]} />
        </group>
      ))}
    </group>
  );
}
import { CylinderGeometry } from 'three';
const HEX = new CylinderGeometry(1, 1, 1, 6, 1);

/** Halteres presos às mãos (o cabo atravessa a palma ao longo do eixo X local da mão). */
export function Dumbbells({ hands, mass = 12 }: { hands: 'both' | 'L' | 'R'; mass?: number }) {
  const player = usePlayer();
  const refs = { L: useRef<Group>(null), R: useRef<Group>(null) };
  const head = 0.05 + Math.min(mass, 40) * 0.0012;
  useRigUpdate(() => {
    const sk = player.skel;
    for (const s of ['L', 'R'] as const) {
      const g = refs[s].current;
      if (!g) continue;
      sk.point(s === 'L' ? 'handL' : 'handR', _a);
      g.position.copy(_a);
      sk.bones[s === 'L' ? 'handL' : 'handR'].matrixWorld.decompose(_b, _q, _c);
      g.quaternion.copy(_q);
    }
  });
  return (
    <>
      {(hands === 'both' || hands === 'L') && (
        <group ref={refs.L}>
          <DumbbellMesh head={head} />
        </group>
      )}
      {(hands === 'both' || hands === 'R') && (
        <group ref={refs.R}>
          <DumbbellMesh head={head} />
        </group>
      )}
    </>
  );
}

/** Um halter segurado pelas duas mãos (ex.: tríceps francês, pullover): pende na vertical pela gravidade. */
export function DumbbellSingle({ mass = 16 }: { mass?: number }) {
  const player = usePlayer();
  const g = useRef<Group>(null);
  const head = 0.05 + Math.min(mass, 40) * 0.0012;
  useRigUpdate(() => {
    const sk = player.skel;
    if (!g.current) return;
    sk.point('hands', _a);
    // as palmas sustentam o disco superior; o halter pende abaixo das mãos
    g.current.position.copy(_a).add(_b.set(0, -0.11, 0));
    _q.setFromUnitVectors(X, _c.set(0, 1, 0));
    g.current.quaternion.copy(_q);
  });
  return (
    <group ref={g}>
      <DumbbellMesh head={head} />
    </group>
  );
}

/** Cabo de polia com torre de pesos e diferentes pegadores. */
export function Cable({
  pulley, attach, handle, column, columnYaw = 0, frame = true,
}: { pulley: V3; attach: PointRef; handle: 'rope' | 'bar' | 'single' | 'vbar' | 'lat'; column?: V3; columnYaw?: number; frame?: boolean }) {
  const player = usePlayer();
  const cable = useRef<Mesh>(null);
  const h1 = useRef<Mesh>(null);
  const h2 = useRef<Mesh>(null);
  const h3 = useRef<Mesh>(null);
  const h4 = useRef<Mesh>(null);
  const k1 = useRef<Mesh>(null);
  const k2 = useRef<Mesh>(null);
  const stack = useRef<Group | null>(null);
  const minLen = useRef(Infinity);
  const P = useMemo(() => new Vector3(...pulley), [pulley]);
  const _hL = useMemo(() => new Vector3(), []);
  const _hR = useMemo(() => new Vector3(), []);
  const _j = useMemo(() => new Vector3(), []);
  const _t = useMemo(() => new Vector3(), []);

  useRigUpdate(() => {
    const sk = player.skel;
    sk.point('handL', _hL);
    sk.point('handR', _hR);
    let len = 0;
    if (handle === 'single') {
      sk.point(attach, _j);
      setRod(cable.current, P, _j, 0.005);
      len = P.distanceTo(_j);
      // alça em D: perpendicular ao cabo
      sk.bones[attach === 'handL' ? 'handL' : 'handR'].matrixWorld.decompose(_t, _q, _c);
      const ax = _a.set(1, 0, 0).applyQuaternion(_q);
      setRod(h1.current, _b.copy(_j).addScaledVector(ax, -0.06), _c.copy(_j).addScaledVector(ax, 0.06), 0.014);
    } else if (handle === 'rope') {
      _j.copy(_hL).add(_hR).multiplyScalar(0.5);
      _t.copy(P).sub(_j).normalize();
      _j.addScaledVector(_t, 0.16);
      setRod(cable.current, P, _j, 0.005);
      setRod(h1.current, _j, _hL, 0.014);
      setRod(h2.current, _j, _hR, 0.014);
      k1.current?.position.copy(_hL).addScaledVector(_c.copy(_hL).sub(_j).normalize(), 0.04);
      k2.current?.position.copy(_hR).addScaledVector(_c.copy(_hR).sub(_j).normalize(), 0.04);
      len = P.distanceTo(_j);
    } else if (handle === 'bar' || handle === 'lat') {
      _j.copy(_hL).add(_hR).multiplyScalar(0.5);
      const half = handle === 'lat' ? 0.62 : 0.3;
      _t.copy(_hL).sub(_hR).normalize();
      const ends = [_a.copy(_j).addScaledVector(_t, half), _b.copy(_j).addScaledVector(_t, -half)];
      setRod(h1.current, ends[0], ends[1], 0.014);
      if (handle === 'lat') {
        // pontas curvadas para baixo
        setRod(h3.current, ends[0], _c.copy(ends[0]).add(new Vector3(0, -0.07, 0)).addScaledVector(_t, 0.04), 0.014);
        setRod(h4.current, ends[1], _c.copy(ends[1]).add(new Vector3(0, -0.07, 0)).addScaledVector(_t, -0.04), 0.014);
      }
      setRod(cable.current, P, _j, 0.005);
      len = P.distanceTo(_j);
    } else if (handle === 'vbar') {
      _j.copy(_hL).add(_hR).multiplyScalar(0.5);
      _t.copy(P).sub(_j).normalize();
      const apex = _c.copy(_j).addScaledVector(_t, 0.18);
      setRod(h1.current, apex, _hL, 0.012);
      setRod(h2.current, apex, _hR, 0.012);
      setRod(cable.current, P, apex, 0.005);
      len = P.distanceTo(apex);
    }
    minLen.current = Math.min(minLen.current, len);
    if (stack.current) stack.current.position.y = Math.min(0.9, Math.max(0, len - minLen.current));
  });

  return (
    <group>
      <mesh ref={cable} geometry={UNIT_CYL} material={mats.cable} castShadow />
      <mesh geometry={PULLEY} material={mats.chrome} position={pulley} rotation={[0, Math.PI / 2, 0]} />
      <mesh ref={h1} geometry={UNIT_CYL} material={handle === 'rope' ? mats.rope : mats.chrome} castShadow />
      {(handle === 'rope' || handle === 'vbar') && <mesh ref={h2} geometry={UNIT_CYL} material={handle === 'rope' ? mats.rope : mats.chrome} castShadow />}
      {handle === 'lat' && (
        <>
          <mesh ref={h3} geometry={UNIT_CYL} material={mats.chrome} />
          <mesh ref={h4} geometry={UNIT_CYL} material={mats.chrome} />
        </>
      )}
      {handle === 'rope' && (
        <>
          <mesh ref={k1} geometry={UNIT_CYL} material={mats.rubber} scale={[0.024, 0.04, 0.024]} />
          <mesh ref={k2} geometry={UNIT_CYL} material={mats.rubber} scale={[0.024, 0.04, 0.024]} />
        </>
      )}
      {column && frame && (
        <StackTower base={column} yaw={columnYaw} height={Math.max(2.0, pulley[1] + 0.15)} stackRef={(g) => { stack.current = g; }} />
      )}
    </group>
  );
}

export { Y as UP_AXIS };
