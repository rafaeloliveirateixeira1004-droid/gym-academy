import { Object3D, Quaternion, Vector3, Matrix4 } from 'three';
import type { ArmPose, LegPose, Pose, PointRef, TargetSpace, V3 } from './types';

/** Dimensões do personagem (metros) — adulto de ~1,78 m. */
export const DIM = {
  hipX: 0.09,
  hipY: -0.05,
  hipZ: 0.02,
  lumbarBase: [0, 0.03, -0.03] as V3,
  lumbar: 0.15,
  thorax: 0.3,
  neck: 0.1,
  shoulderX: 0.185,
  shoulderY: 0.235,
  shoulderZ: -0.01,
  upperArm: 0.29,
  forearm: 0.255,
  grip: 0.085, // do punho ao centro da pegada
  thigh: 0.44,
  shin: 0.43,
  ankleH: 0.075, // altura do tornozelo acima da sola
  heel: 0.06,
  toe: 0.19,
  ball: 0.14, // distância do tornozelo à "bola" do pé (cabeças dos metatarsos)
};

/** Altura da origem da pelve com o personagem em pé. */
export const STAND_Y = DIM.ankleH + DIM.shin + DIM.thigh - DIM.hipY; // ≈ 0.995

export type BoneName =
  | 'pelvis' | 'lumbar' | 'thorax' | 'neck' | 'head'
  | 'scapL' | 'upperArmL' | 'forearmL' | 'handL'
  | 'scapR' | 'upperArmR' | 'forearmR' | 'handR'
  | 'thighL' | 'shinL' | 'footL'
  | 'thighR' | 'shinR' | 'footR';

export const BONE_NAMES: BoneName[] = [
  'pelvis', 'lumbar', 'thorax', 'neck', 'head',
  'scapL', 'upperArmL', 'forearmL', 'handL',
  'scapR', 'upperArmR', 'forearmR', 'handR',
  'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR',
];

const D2R = Math.PI / 180;
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);

// temporários reaproveitados (evita alocação a cada quadro)
const _q1 = new Quaternion();
const _q2 = new Quaternion();
const _q3 = new Quaternion();
const _v1 = new Vector3();
const _v2 = new Vector3();
const _v3 = new Vector3();
const _v4 = new Vector3();
const _m = new Matrix4();

function qAxis(out: Quaternion, axis: Vector3, deg: number) {
  return out.setFromAxisAngle(axis, deg * D2R);
}

/** Esqueleto virtual (sem malhas) resolvido a partir de uma Pose. */
export class Skeleton {
  readonly root = new Object3D();
  readonly bones = {} as Record<BoneName, Object3D>;
  private scapRest = { L: new Vector3(), R: new Vector3() };

  constructor() {
    const b = (name: BoneName, parent: Object3D, pos: V3) => {
      const o = new Object3D();
      o.name = name;
      o.position.set(...pos);
      parent.add(o);
      this.bones[name] = o;
      return o;
    };
    const pelvis = b('pelvis', this.root, [0, 0, 0]);
    const lumbar = b('lumbar', pelvis, DIM.lumbarBase);
    const thorax = b('thorax', lumbar, [0, DIM.lumbar, 0]);
    const neck = b('neck', thorax, [0, DIM.thorax, -0.01]);
    b('head', neck, [0, DIM.neck, 0.01]);
    for (const s of ['L', 'R'] as const) {
      const side = s === 'L' ? 1 : -1;
      const scap = b(`scap${s}` as BoneName, thorax, [side * DIM.shoulderX, DIM.shoulderY, DIM.shoulderZ]);
      this.scapRest[s].copy(scap.position);
      const ua = b(`upperArm${s}` as BoneName, scap, [0, 0, 0]);
      const fa = b(`forearm${s}` as BoneName, ua, [0, -DIM.upperArm, 0]);
      b(`hand${s}` as BoneName, fa, [0, -DIM.forearm, 0]);
      const th = b(`thigh${s}` as BoneName, pelvis, [side * DIM.hipX, DIM.hipY, DIM.hipZ]);
      const sh = b(`shin${s}` as BoneName, th, [0, -DIM.thigh, 0]);
      b(`foot${s}` as BoneName, sh, [0, -DIM.shin, 0]);
    }
    this.root.updateMatrixWorld(true);
  }

  /** Posição mundial de um ponto local de um osso. */
  boneWorld(name: BoneName, local: V3 | Vector3, out = new Vector3()): Vector3 {
    const o = this.bones[name];
    if (Array.isArray(local)) out.set(local[0], local[1], local[2]);
    else out.copy(local);
    return out.applyMatrix4(o.matrixWorld);
  }

  /** Resolve a pose completa: pelve, coluna, equilíbrio, pernas e braços. */
  solve(p: Pose) {
    const { bones } = this;
    this.root.position.set(0, 0, 0);
    bones.pelvis.position.set(...p.root);
    // pelve: giro (Y) * inclinação (X) * lateral (Z)
    bones.pelvis.quaternion
      .copy(qAxis(_q1, Y, p.pelvis[1]))
      .multiply(qAxis(_q2, X, p.pelvis[0]))
      .multiply(qAxis(_q3, Z, -p.pelvis[2]));
    setSpine(bones.lumbar, p.lumbar);
    setSpine(bones.thorax, p.thorax);
    setSpine(bones.neck, [p.neck[0] * 0.5, p.neck[1] * 0.5, p.neck[2] * 0.5]);
    setSpine(bones.head, [p.neck[0] * 0.5, p.neck[1] * 0.5, p.neck[2] * 0.5]);
    for (const s of ['L', 'R'] as const) {
      const side = s === 'L' ? 1 : -1;
      const sc = (s === 'L' ? p.scapL : p.scapR) ?? [0, 0];
      const scap = bones[`scap${s}` as BoneName];
      scap.position.copy(this.scapRest[s]);
      scap.position.y += sc[0] * 0.035;
      scap.position.z += sc[1] * 0.03;
      scap.position.x += side * sc[1] * 0.015;
    }
    this.root.updateMatrixWorld(true);

    if (p.balance) {
      const pt = this.point(p.balance.point, _v1);
      const axis = p.balance.axis ?? 'z';
      const delta = p.balance.target - (axis === 'z' ? pt.z : pt.x);
      if (axis === 'z') bones.pelvis.position.z += delta;
      else bones.pelvis.position.x += delta;
      this.root.updateMatrixWorld(true);
    }

    if (p.support) {
      const n = _v2.set(...(p.support.normal ?? [0, 1, 0])).normalize();
      const plane = _v3.set(...p.support.point);
      let minD = Infinity;
      for (const c of SUPPORT_POINTS[p.support.contact]) {
        const w = this.boneWorld(c.bone, c.p, _v1);
        const d = w.sub(plane).dot(n);
        if (d < minD) minD = d;
      }
      if (isFinite(minD)) {
        bones.pelvis.position.addScaledVector(n, -minD);
        this.root.updateMatrixWorld(true);
      }
    }

    if (p.standOn && p.legL.mode === 'ik') {
      const hip = _v1.setFromMatrixPosition(bones.thighL.matrixWorld);
      const ankle = this.ankleTarget(p.legL, hip, _v2);
      const L = (DIM.thigh + DIM.shin) * p.standOn;
      const dx = hip.x - ankle.x;
      const dz = hip.z - ankle.z;
      const dy = Math.sqrt(Math.max(0, L * L - dx * dx - dz * dz));
      bones.pelvis.position.y += ankle.y + dy - hip.y;
      this.root.updateMatrixWorld(true);
    }

    this.solveLeg('L', p.legL, p);
    this.solveLeg('R', p.legR, p);
    this.solveArm('L', p.armL, p);
    this.solveArm('R', p.armR, p);
    this.root.updateMatrixWorld(true);
  }

  private resolveTarget(t: V3, space: TargetSpace | undefined, origin: () => Vector3, out: Vector3) {
    out.set(t[0], t[1], t[2]);
    if (space === 'root') out.add(this.bones.pelvis.position);
    else if (space === 'shoulder') out.add(origin());
    else if (space === 'thorax') out.applyMatrix4(this.bones.thorax.matrixWorld);
    return out;
  }

  /** Converte o vetor de polo para o mundo quando o alvo está no referencial do tórax. */
  private resolvePole(pole: V3, space: TargetSpace | undefined, out: Vector3) {
    out.set(pole[0], pole[1], pole[2]);
    if (space === 'thorax') {
      const q = new Quaternion();
      this.bones.thorax.getWorldQuaternion(q);
      out.applyQuaternion(q);
    }
    return out;
  }

  private solveArm(s: 'L' | 'R', a: ArmPose, _p: Pose) {
    const side = s === 'L' ? 1 : -1;
    const ua = this.bones[`upperArm${s}` as BoneName];
    const fa = this.bones[`forearm${s}` as BoneName];
    const hand = this.bones[`hand${s}` as BoneName];
    if (a.mode === 'fk') {
      ua.quaternion
        .copy(qAxis(_q1, Y, a.plane * side))
        .multiply(qAxis(_q2, X, -a.elev))
        .multiply(qAxis(_q3, Y, -a.rot * side));
      fa.quaternion.copy(qAxis(_q1, X, -a.elbow));
    } else {
      const shoulder = new Vector3().setFromMatrixPosition(ua.matrixWorld);
      const target = this.resolveTarget(a.target, a.space, () => shoulder, _v4);
      const L1 = DIM.upperArm;
      const L2 = DIM.forearm + DIM.grip;
      const r = solveTwoBone(shoulder, target, L1, L2, this.resolvePole(a.pole, a.space, _v3), -1);
      setBoneWorldQuat(ua, r.basis);
      fa.quaternion.copy(qAxis(_q1, X, -r.flex));
    }
    // mão: pronação em torno do eixo do antebraço, depois flexão do punho
    const pron = a.pron ?? 0;
    const wrist = a.mode === 'fk' ? a.wrist ?? 0 : 0;
    hand.quaternion.copy(qAxis(_q1, Y, -side * pron)).multiply(qAxis(_q2, X, -wrist));
    ua.updateMatrixWorld(true);
  }

  private solveLeg(s: 'L' | 'R', l: LegPose, _p: Pose) {
    const side = s === 'L' ? 1 : -1;
    const th = this.bones[`thigh${s}` as BoneName];
    const sh = this.bones[`shin${s}` as BoneName];
    const ft = this.bones[`foot${s}` as BoneName];
    if (l.mode === 'fk') {
      th.quaternion
        .copy(qAxis(_q1, Y, l.plane * side))
        .multiply(qAxis(_q2, X, -l.elev))
        .multiply(qAxis(_q3, Y, -l.rot * side));
      sh.quaternion.copy(qAxis(_q1, X, l.knee));
      ft.quaternion.copy(qAxis(_q1, X, -l.ankle));
      th.updateMatrixWorld(true);
      return;
    }
    const hip = new Vector3().setFromMatrixPosition(th.matrixWorld);
    const footQ = footQuat(l, side);
    const ankle = this.ankleTarget(l, hip, _v2, side);
    const r = solveTwoBone(hip, ankle, DIM.thigh, DIM.shin, this.resolvePole(l.pole, l.space, _v3), 1);
    setBoneWorldQuat(th, r.basis);
    sh.quaternion.copy(qAxis(_q1, X, r.flex));
    th.updateMatrixWorld(true);
    // pé: orientação mundial -> local
    const parentQ = new Quaternion();
    sh.getWorldQuaternion(parentQ);
    ft.quaternion.copy(parentQ.invert().multiply(footQ));
  }

  /** Posição mundial do tornozelo implicada pelo ponto de contato da perna em IK. */
  private ankleTarget(l: import('./types').LegIK, hip: Vector3, out: Vector3, side = 1): Vector3 {
    const contact = this.resolveTarget(l.target, l.space, () => hip, _v4);
    out.copy(contact);
    const c = l.contact ?? 'ankle';
    if (c !== 'ankle') {
      const local = c === 'ball' ? _v3.set(0, -DIM.ankleH, DIM.ball) : _v3.set(0, -DIM.ankleH, 0.05);
      local.applyQuaternion(footQuat(l, side));
      out.sub(local);
    }
    return out;
  }

  // ---------------------------------------------------------------- pontos
  point(ref: PointRef, out = new Vector3()): Vector3 {
    const B = this.bones;
    const pos = (n: BoneName, o: Vector3) => o.setFromMatrixPosition(B[n].matrixWorld);
    switch (ref) {
      case 'handL': return this.boneWorld('handL', [0, -DIM.grip, 0], out);
      case 'handR': return this.boneWorld('handR', [0, -DIM.grip, 0], out);
      case 'hands': {
        this.boneWorld('handL', [0, -DIM.grip, 0], out);
        return out.add(this.boneWorld('handR', [0, -DIM.grip, 0], _v1)).multiplyScalar(0.5);
      }
      case 'wristL': return pos('handL', out);
      case 'wristR': return pos('handR', out);
      case 'elbowL': return pos('forearmL', out);
      case 'elbowR': return pos('forearmR', out);
      case 'shoulderL': return pos('upperArmL', out);
      case 'shoulderR': return pos('upperArmR', out);
      case 'shoulders': return pos('upperArmL', out).add(pos('upperArmR', _v1)).multiplyScalar(0.5);
      case 'hipL': return pos('thighL', out);
      case 'hipR': return pos('thighR', out);
      case 'hips': return pos('thighL', out).add(pos('thighR', _v1)).multiplyScalar(0.5);
      case 'kneeL': return pos('shinL', out);
      case 'kneeR': return pos('shinR', out);
      case 'ankleL': return pos('footL', out);
      case 'ankleR': return pos('footR', out);
      case 'ballL': return this.boneWorld('footL', [0, -DIM.ankleH, DIM.ball], out);
      case 'ballR': return this.boneWorld('footR', [0, -DIM.ankleH, DIM.ball], out);
      case 'heelL': return this.boneWorld('footL', [0, -DIM.ankleH, -DIM.heel], out);
      case 'heelR': return this.boneWorld('footR', [0, -DIM.ankleH, -DIM.heel], out);
      case 'soleL': return this.boneWorld('footL', [0, -DIM.ankleH, 0.05], out);
      case 'soleR': return this.boneWorld('footR', [0, -DIM.ankleH, 0.05], out);
      case 'soles': {
        this.boneWorld('footL', [0, -DIM.ankleH, 0.05], out);
        return out.add(this.boneWorld('footR', [0, -DIM.ankleH, 0.05], _v1)).multiplyScalar(0.5);
      }
      case 'barBack': return this.boneWorld('thorax', [0, DIM.thorax - 0.035, -0.115], out);
      case 'sternum': return this.boneWorld('thorax', [0, 0.17, 0.125], out);
      case 'chin': return this.boneWorld('head', [0, 0.02, 0.09], out);
      case 'head': return this.boneWorld('head', [0, 0.1, 0.01], out);
      case 'neck': return pos('neck', out);
      case 'pelvis': return pos('pelvis', out);
      case 'shinFrontL': return this.boneWorld('shinL', [0, -0.38, 0.06], out);
      case 'shinFrontR': return this.boneWorld('shinR', [0, -0.38, 0.06], out);
      case 'shinBackL': return this.boneWorld('shinL', [0, -0.36, -0.07], out);
      case 'shinBackR': return this.boneWorld('shinR', [0, -0.36, -0.07], out);
      case 'kneeTopL': return this.boneWorld('thighL', [0, -0.36, 0.075], out);
      case 'kneeTopR': return this.boneWorld('thighR', [0, -0.36, 0.075], out);
      case 'forearmL': return this.boneWorld('forearmL', [0, -0.1, 0], out);
      case 'forearmR': return this.boneWorld('forearmR', [0, -0.1, 0], out);
      case 'upperArmL': return this.boneWorld('upperArmL', [0, -0.2, 0], out);
      case 'upperArmR': return this.boneWorld('upperArmR', [0, -0.2, 0], out);
    }
  }

  /** Copia o estado mundial dos ossos (para o renderizador). */
  snapshot(out: RigSnapshot): RigSnapshot {
    for (const n of BONE_NAMES) {
      const o = this.bones[n];
      o.matrixWorld.decompose(_v1, _q1, _v2);
      out.pos[n].copy(_v1);
      out.quat[n].copy(_q1);
    }
    return out;
  }
}

/** Pontos de contato (superfície da pele) usados pelo apoio. */
const SUPPORT_POINTS: Record<'back' | 'seat' | 'front' | 'backUpper', { bone: BoneName; p: V3 }[]> = {
  back: [
    { bone: 'pelvis', p: [0, -0.03, -0.115] },
    { bone: 'thorax', p: [0, 0.1, -0.122] },
    { bone: 'thorax', p: [0, 0.22, -0.115] },
  ],
  backUpper: [
    { bone: 'thorax', p: [0, 0.12, -0.122] },
    { bone: 'thorax', p: [0, 0.22, -0.115] },
  ],
  seat: [
    { bone: 'pelvis', p: [0.07, -0.115, -0.035] },
    { bone: 'pelvis', p: [-0.07, -0.115, -0.035] },
  ],
  front: [
    { bone: 'pelvis', p: [0, -0.06, 0.11] },
    { bone: 'thorax', p: [0, 0.16, 0.13] },
  ],
};

export interface RigSnapshot {
  pos: Record<BoneName, Vector3>;
  quat: Record<BoneName, Quaternion>;
}

export function createSnapshot(): RigSnapshot {
  const pos = {} as Record<BoneName, Vector3>;
  const quat = {} as Record<BoneName, Quaternion>;
  for (const n of BONE_NAMES) {
    pos[n] = new Vector3();
    quat[n] = new Quaternion();
  }
  return { pos, quat };
}

function footQuat(l: import('./types').LegIK, side: number): Quaternion {
  return new Quaternion()
    .copy(qAxis(new Quaternion(), X, l.footTilt ?? 0))
    .multiply(qAxis(new Quaternion(), Y, (l.footYaw ?? 0) * side))
    .multiply(qAxis(new Quaternion(), X, l.footPitch ?? 0));
}

function setSpine(o: Object3D, a: V3) {
  o.quaternion
    .copy(qAxis(_q1, X, a[0]))
    .multiply(qAxis(_q2, Z, -a[1]))
    .multiply(qAxis(_q3, Y, a[2]));
}

/** Define a orientação mundial de um osso convertendo-a para o espaço local do pai. */
function setBoneWorldQuat(o: Object3D, worldQ: Quaternion) {
  const parentQ = new Quaternion();
  o.parent!.getWorldQuaternion(parentQ);
  o.quaternion.copy(parentQ.invert().multiply(worldQ));
}

/**
 * Cinemática inversa analítica de duas barras (lei dos cossenos).
 * `bendSign` = -1 para cotovelo (o antebraço flexiona para +Z local),
 *              +1 para joelho (a perna flexiona para -Z local).
 * Retorna a orientação mundial do segmento proximal e o ângulo de flexão (graus).
 */
export function solveTwoBone(
  root: Vector3,
  target: Vector3,
  L1: number,
  L2: number,
  pole: Vector3,
  bendSign: 1 | -1,
): { basis: Quaternion; flex: number; mid: Vector3 } {
  const toT = new Vector3().subVectors(target, root);
  let d = toT.length();
  const u = d > 1e-6 ? toT.clone().divideScalar(d) : new Vector3(0, -1, 0);
  d = Math.min(Math.max(d, Math.abs(L1 - L2) + 1e-4), (L1 + L2) * 0.9995);
  const cosA = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  // componente do polo perpendicular à direção raiz->alvo
  const w = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u)));
  if (w.lengthSq() < 1e-8) {
    w.set(0, 0, 1).sub(u.clone().multiplyScalar(u.z));
    if (w.lengthSq() < 1e-8) w.set(1, 0, 0);
  }
  w.normalize();
  const mid = root.clone().add(u.clone().multiplyScalar(L1 * cosA)).add(w.clone().multiplyScalar(L1 * sinA));
  const end = root.clone().add(u.clone().multiplyScalar(d));
  const cosB = (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2);
  const flex = 180 - Math.acos(Math.min(1, Math.max(-1, cosB))) / D2R;

  const yAxis = mid.clone().sub(root).normalize().negate();
  const dDist = end.clone().sub(mid).normalize();
  let zAxis = dDist.clone().sub(yAxis.clone().multiplyScalar(dDist.dot(yAxis)));
  if (zAxis.lengthSq() < 1e-6) {
    // membro estendido: usa o polo para definir o plano
    zAxis = w.clone().multiplyScalar(bendSign === -1 ? -1 : 1);
  } else {
    zAxis.normalize();
    if (bendSign === 1) zAxis.negate();
  }
  const xAxis = new Vector3().crossVectors(yAxis, zAxis).normalize();
  zAxis = new Vector3().crossVectors(xAxis, yAxis).normalize();
  _m.makeBasis(xAxis, yAxis, zAxis);
  const basis = new Quaternion().setFromRotationMatrix(_m);
  return { basis, flex, mid };
}
