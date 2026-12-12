import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from 'three';

const SEG = 18; // anéis ao longo do músculo
const RAD = 10; // vértices por anel

const _t = new Vector3();
const _n = new Vector3();
const _b = new Vector3();
const _p = new Vector3();
const _tmp = new Vector3();

/**
 * Geometria de um "fuso" muscular atualizada a cada quadro.
 * Segue uma curva suave pelos pontos de origem, passagem e inserção,
 * com seção elíptica e perfil de raio (tendões finos, ventre espesso).
 */
export class MuscleTubeGeometry extends BufferGeometry {
  private pos: Float32Array;
  private nor: Float32Array;
  private curve = new CatmullRomCurve3([new Vector3(), new Vector3(0, 1, 0)], false, 'centripetal');
  private samples: Vector3[] = Array.from({ length: SEG + 1 }, () => new Vector3());
  restLength = 0;
  length = 0;

  constructor() {
    super();
    const verts = (SEG + 1) * (RAD + 1);
    this.pos = new Float32Array(verts * 3);
    this.nor = new Float32Array(verts * 3);
    const idx: number[] = [];
    for (let i = 0; i < SEG; i++) {
      for (let j = 0; j < RAD; j++) {
        const a = i * (RAD + 1) + j;
        const b = (i + 1) * (RAD + 1) + j;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    this.setIndex(idx);
    this.setAttribute('position', new BufferAttribute(this.pos, 3));
    this.setAttribute('normal', new BufferAttribute(this.nor, 3));
  }

  update(points: Vector3[], radius: number, flat: number, normalRef: Vector3, belly = 0.5) {
    if (points.length === 2) {
      // linha reta: duplica pontos intermediários para a spline
      this.curve.points = [points[0], points[0].clone().lerp(points[1], 0.5), points[1]];
    } else {
      this.curve.points = points;
    }
    let len = 0;
    for (let i = 0; i <= SEG; i++) {
      this.curve.getPoint(i / SEG, this.samples[i]);
      if (i > 0) len += this.samples[i].distanceTo(this.samples[i - 1]);
    }
    this.length = len;
    if (this.restLength === 0) this.restLength = len;
    // conservação aproximada de volume: músculo encurtado fica mais "cheio"
    const bulge = Math.min(1.32, Math.max(0.86, Math.sqrt(this.restLength / Math.max(len, 1e-4))));

    const pos = this.pos;
    const nor = this.nor;
    for (let i = 0; i <= SEG; i++) {
      const s = i / SEG;
      const prev = this.samples[Math.max(0, i - 1)];
      const next = this.samples[Math.min(SEG, i + 1)];
      _t.subVectors(next, prev).normalize();
      _n.copy(normalRef).addScaledVector(_t, -normalRef.dot(_t));
      if (_n.lengthSq() < 1e-6) {
        _n.set(0, 1, 0).addScaledVector(_t, -_t.y);
        if (_n.lengthSq() < 1e-6) _n.set(1, 0, 0);
      }
      _n.normalize();
      _b.crossVectors(_t, _n).normalize();
      // perfil: tendões finos nas pontas e ventre deslocável
      const w = s < belly ? (0.5 * s) / belly : 0.5 + (0.5 * (s - belly)) / (1 - belly);
      const prof = 0.1 + 0.9 * Math.pow(Math.sin(Math.PI * w), 0.75);
      const ra = radius * prof * bulge; // largura
      const rb = radius * flat * prof * bulge; // profundidade (na direção da normal)
      const c = this.samples[i];
      for (let j = 0; j <= RAD; j++) {
        const th = (j / RAD) * Math.PI * 2;
        const cs = Math.cos(th);
        const sn = Math.sin(th);
        _p.copy(c).addScaledVector(_b, ra * cs).addScaledVector(_n, rb * sn);
        const k = (i * (RAD + 1) + j) * 3;
        pos[k] = _p.x;
        pos[k + 1] = _p.y;
        pos[k + 2] = _p.z;
        _tmp.copy(_b).multiplyScalar(rb * cs).addScaledVector(_n, ra * sn).normalize();
        nor[k] = _tmp.x;
        nor[k + 1] = _tmp.y;
        nor[k + 2] = _tmp.z;
      }
    }
    (this.attributes.position as BufferAttribute).needsUpdate = true;
    (this.attributes.normal as BufferAttribute).needsUpdate = true;
    this.computeBoundingSphere();
  }
}
