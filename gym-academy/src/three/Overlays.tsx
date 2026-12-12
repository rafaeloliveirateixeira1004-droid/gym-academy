import { useMemo, useRef } from 'react';
import { Line } from '@react-three/drei';
import { Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three';
import type { Samples } from '../engine/analysis';
import { momentArm, type MomentInfo } from '../engine/analysis';
import type { TorqueDef } from '../engine/types';
import { usePlayer, useRigUpdate } from './PlayerContext';
import { UNIT_CYL, setRod } from './props/common';

const dot = new SphereGeometry(1, 12, 10);
const matYellow = new MeshBasicMaterial({ color: '#ffd23f', depthTest: false, transparent: true });
const matForce = new MeshBasicMaterial({ color: '#ff5b4a', depthTest: false, transparent: true, opacity: 0.9 });
const matJoint = new MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true });

/** Trajetória da carga ao longo de um ciclo (pré-calculada). */
export function Trajectory({ samples, color = '#5ee6c9' }: { samples: Samples; color?: string }) {
  const pts = useMemo(() => {
    const p = samples.path.map((v) => new Vector3(...v));
    if (p.length) p.push(p[0].clone());
    return p;
  }, [samples]);
  if (pts.length < 2) return null;
  return <Line points={pts} color={color} lineWidth={2.5} transparent opacity={0.9} depthTest={false} renderOrder={10} />;
}

/** Braço de momento externo ao vivo: linha de força e distância perpendicular até a articulação. */
export function MomentArmOverlay({ def }: { def: TorqueDef }) {
  const player = usePlayer();
  const info = useRef<MomentInfo | null>(null);
  const arm = useRef<Mesh>(null);
  const force = useRef<Mesh>(null);
  const jDot = useRef<Mesh>(null);
  const lDot = useRef<Mesh>(null);
  const a = useMemo(() => new Vector3(), []);
  const b = useMemo(() => new Vector3(), []);

  useRigUpdate(() => {
    const m = (info.current = momentArm(player.skel, def, info.current ?? undefined));
    setRod(arm.current, m.joint, m.foot, 0.006);
    if (def.direction.kind === 'gravity') {
      // linha de ação vertical passando pela carga (prolongada para cima e para baixo)
      a.copy(m.load).addScaledVector(m.dir, -0.45);
      b.copy(m.load).addScaledVector(m.dir, 0.45);
    } else {
      // linha de ação do cabo: da pegada até a polia (prolongada além da mão)
      a.copy(m.load).addScaledVector(m.dir, -0.3);
      b.set(...def.direction.pulley);
    }
    // garante que a perpendicular caia sobre a linha desenhada
    if (m.foot.distanceTo(m.load) > 0.4) {
      const t = m.foot.clone().sub(m.load).dot(m.dir);
      if (t < 0) a.copy(m.foot).addScaledVector(m.dir, -0.1);
      else if (def.direction.kind === 'gravity') b.copy(m.foot).addScaledVector(m.dir, 0.1);
    }
    setRod(force.current, a, b, 0.004);
    jDot.current?.position.copy(m.joint);
    lDot.current?.position.copy(m.load);
  }, [def]);

  return (
    <group renderOrder={20}>
      <mesh ref={arm} geometry={UNIT_CYL} material={matYellow} renderOrder={20} />
      <mesh ref={force} geometry={UNIT_CYL} material={matForce} renderOrder={20} />
      <mesh ref={jDot} geometry={dot} material={matJoint} scale={0.018} renderOrder={21} />
      <mesh ref={lDot} geometry={dot} material={matForce} scale={0.016} renderOrder={21} />
    </group>
  );
}
