import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { DoubleSide, EdgesGeometry, PlaneGeometry } from 'three';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, XCircle } from 'lucide-react';
import { EXERCISE_BY_ID } from '../data/exercises';
import type { Exercise } from '../data/types';
import { ExercisePlayer } from '../engine/player';
import { angleAt, sampleTimeline } from '../engine/analysis';
import { Skeleton } from '../engine/skeleton';
import { stripLength } from '../engine/analysis';
import type { MuscleId } from '../engine/muscleGeo';
import { ExerciseStage } from '../three/ExerciseStage';
import type { ViewName } from '../three/CameraRig';
import { IDLE_ANIM } from '../data/idle';
import { REF_BY_ID } from '../data/references';
import { useGame } from '../app/store';
import { go, hrefOf } from '../app/route';
import { PHASE_LABEL } from '../ui/DemoPlayer';

// ------------------------------------------------------------------ utilidades
function Cite({ id }: { id: string }) {
  const r = REF_BY_ID[id];
  if (!r) return null;
  return <span className="cite" title={`${r.title} — ${r.source}`}>({r.cite})</span>;
}

function LiveStage({ ex, view = 'side', children, playing = true, onPlayer, distanceScale, height = 380 }: {
  ex: Exercise;
  view?: ViewName;
  children?: ReactNode;
  playing?: boolean;
  onPlayer?: (p: ExercisePlayer) => void;
  distanceScale?: number;
  height?: number;
}) {
  const player = useMemo(() => new ExercisePlayer(ex.anim), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [phase, setPhase] = useState('');
  useEffect(() => {
    player.setAnim(ex.anim);
    return player.onUi((s) => setPhase(PHASE_LABEL[s.segment.phase]));
  }, [player, ex]);
  useEffect(() => player.setPlaying(playing), [player, playing]);
  useEffect(() => onPlayer?.(player), [player, onPlayer]);
  return (
    <div className="live-stage" style={{ height }}>
      <ExerciseStage ex={ex} player={player} opts={{ view, distanceScale }}>{children}</ExerciseStage>
      {playing && <span className="live-tag">{ex.name} · {phase}</span>}
    </div>
  );
}

interface Check {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

function QuickCheck({ lessonId, checks }: { lessonId: string; checks: Check[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(checks.map(() => null));
  const done = useGame((s) => s.lessons.includes(lessonId));
  const markLesson = useGame((s) => s.markLesson);
  const answer = useGame((s) => s.answer);
  const allRight = picked.every((p, i) => p === checks[i].answer);
  useEffect(() => {
    if (allRight) markLesson(lessonId);
  }, [allRight, lessonId, markLesson]);
  return (
    <section className="qcheck">
      <h3 className="h-sec">Verificação rápida {done && <CheckCircle2 size={18} className="ok" />}</h3>
      {checks.map((c, i) => (
        <div key={i} className="qc-item">
          <p className="qc-q">{c.q}</p>
          <div className="qc-opts">
            {c.options.map((o, k) => {
              const st = picked[i] === null ? '' : k === c.answer && picked[i] === k ? 'right' : k === picked[i] ? 'wrong' : '';
              return (
                <button
                  key={k}
                  className={`qc-opt ${st}`}
                  onClick={() => {
                    const n = [...picked];
                    n[i] = k;
                    setPicked(n);
                    answer(k === c.answer);
                  }}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {picked[i] !== null && (
            <p className={`qc-fb ${picked[i] === c.answer ? 'ok' : 'no'}`}>
              {picked[i] === c.answer ? 'Isso! ' : 'Tente de novo. '}
              {picked[i] === c.answer && c.explain}
            </p>
          )}
        </div>
      ))}
      {allRight && <p className="qc-done"><CheckCircle2 size={16} /> Lição concluída{done ? '' : ' — +30 XP'}.</p>}
    </section>
  );
}

// ------------------------------------------------------------------ lição 1: planos e eixos
const PLANES = [
  { id: 'sagital', label: 'Sagital', axis: 'Eixo laterolateral', ex: 'rosca-direta', view: 'diag' as ViewName, color: '#ff5446', moves: 'Flexão e extensão (cotovelo na rosca, joelho e quadril no agachamento, ombro na elevação frontal).' },
  { id: 'frontal', label: 'Frontal', axis: 'Eixo anteroposterior', ex: 'elevacao-lateral', view: 'diag' as ViewName, color: '#4f8dff', moves: 'Abdução e adução (elevação lateral, puxada com pegada aberta), inclinação lateral do tronco.' },
  { id: 'transverso', label: 'Transverso', axis: 'Eixo longitudinal', ex: 'peck-deck', view: 'top' as ViewName, color: '#f0b40c', moves: 'Rotações e movimentos horizontais (adução horizontal no voador, abdução horizontal no crucifixo inverso).' },
];

const PLANE_EDGES = new EdgesGeometry(new PlaneGeometry(1.9, 2.0));

function PlaneMesh({ id, color }: { id: string; color: string }) {
  const rot: [number, number, number] = id === 'sagital' ? [0, Math.PI / 2, 0] : id === 'frontal' ? [0, 0, 0] : [-Math.PI / 2, 0, 0];
  const pos: [number, number, number] = id === 'transverso' ? [0, 1.32, 0.05] : [0, 1.0, 0];
  return (
    <group position={pos} rotation={rot}>
      <mesh renderOrder={5}>
        <planeGeometry args={[1.9, 2.0]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} side={DoubleSide} depthWrite={false} />
      </mesh>
      <lineSegments renderOrder={6} geometry={PLANE_EDGES}>
        <lineBasicMaterial color={color} />
      </lineSegments>
    </group>
  );
}

function LessonPlanos() {
  const [p, setP] = useState(PLANES[0]);
  const ex = EXERCISE_BY_ID[p.ex];
  return (
    <>
      <p>
        Para descrever um movimento sem ambiguidade, a cinesiologia usa três <b>planos</b> imaginários que cortam o corpo na posição anatômica, e
        um <b>eixo</b> perpendicular a cada plano, em torno do qual a articulação gira.
      </p>
      <div className="seg-ctl plane-pick">
        {PLANES.map((x) => (
          <button key={x.id} className={x.id === p.id ? 'on' : ''} onClick={() => setP(x)} style={{ ['--pc' as string]: x.color }}>
            <i className="pdot" /> {x.label}
          </button>
        ))}
      </div>
      <div className="lesson-split">
        <LiveStage ex={ex} view={p.view} distanceScale={1.15}>
          <PlaneMesh id={p.id} color={p.color} />
        </LiveStage>
        <div className="lesson-side">
          <h4 className="h-sec" style={{ color: p.color }}>Plano {p.label}</h4>
          <p><b>{p.axis}.</b> {p.moves}</p>
          <p className="muted small">Na demonstração: <a className="link" href={hrefOf.ex(ex.id)}>{ex.name}</a>.</p>
          <table className="tbl">
            <thead><tr><th>Plano</th><th>Divide o corpo em</th><th>Eixo</th></tr></thead>
            <tbody>
              <tr><td>Sagital</td><td>Direita e esquerda</td><td>Laterolateral</td></tr>
              <tr><td>Frontal</td><td>Frente e costas</td><td>Anteroposterior</td></tr>
              <tr><td>Transverso</td><td>Superior e inferior</td><td>Longitudinal</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <p>
        Muitos exercícios são <b>multiplanares</b>: no supino inclinado, o ombro combina flexão (sagital) e adução horizontal (transverso). Saber o
        plano ajuda a entender por que um exercício trabalha um músculo e não outro: o deltoide lateral, por exemplo, é o principal abdutor — por isso
        é tão exigido no plano frontal.
      </p>
    </>
  );
}

// ------------------------------------------------------------------ lição 2: torque
function TorqueLab() {
  const [theta, setTheta] = useState(90);
  const [kg, setKg] = useState(10);
  const [mode, setMode] = useState<'gravity' | 'cable'>('gravity');
  const L = 0.32; // m, cotovelo → mão
  const pulley = { x: 0.55, y: -0.85 }; // polia baixa à frente (relativa ao cotovelo, m)
  const g = 9.81;
  const hand = (t: number) => ({ x: L * Math.sin((t * Math.PI) / 180), y: -L * Math.cos((t * Math.PI) / 180) });
  const arm = (t: number) => {
    const h = hand(t);
    if (mode === 'gravity') return Math.abs(h.x);
    const dx = pulley.x - h.x;
    const dy = pulley.y - h.y;
    const n = Math.hypot(dx, dy);
    return Math.abs(h.x * (dy / n) - h.y * (dx / n));
  };
  const d = arm(theta);
  const torque = kg * g * d;
  const curve = Array.from({ length: 76 }, (_, i) => i * 2).map((t) => ({ t, v: arm(t) }));
  const maxV = Math.max(...curve.map((c) => c.v));
  const h = hand(theta);
  // desenho
  const S = 300;
  const ox = 120;
  const oy = 150;
  const px = (x: number) => ox + x * S;
  const py = (y: number) => oy - y * S;
  let foot = { x: h.x, y: 0 };
  if (mode === 'gravity') foot = { x: h.x, y: 0 };
  else {
    const dx = pulley.x - h.x;
    const dy = pulley.y - h.y;
    const n = Math.hypot(dx, dy);
    const ux = dx / n;
    const uy = dy / n;
    const tproj = -(h.x * ux + h.y * uy);
    foot = { x: h.x + ux * tproj, y: h.y + uy * tproj };
  }
  return (
    <div className="torque-lab">
      <svg viewBox="0 0 420 300" className="tl-svg" role="img" aria-label="Simulador de braço de momento no cotovelo">
        <rect x="0" y="0" width="420" height="300" fill="#15181c" rx="10" />
        {/* braço (fixo, vertical para cima) */}
        <line x1={px(0)} y1={py(0)} x2={px(0)} y2={py(0.3)} stroke="#c8bcae" strokeWidth="16" strokeLinecap="round" />
        <circle cx={px(0)} cy={py(0.3)} r="10" fill="#c8bcae" />
        {/* antebraço */}
        <line x1={px(0)} y1={py(0)} x2={px(h.x)} y2={py(h.y)} stroke="#e7d7c6" strokeWidth="13" strokeLinecap="round" />
        <circle cx={px(0)} cy={py(0)} r="7" fill="#fff" />
        {/* linha de força */}
        {mode === 'gravity' ? (
          <line x1={px(h.x)} y1={py(h.y + 0.25)} x2={px(h.x)} y2={py(h.y - 0.3)} stroke="#ff5b4a" strokeWidth="2.5" strokeDasharray="6 5" />
        ) : (
          <>
            <line x1={px(h.x)} y1={py(h.y)} x2={px(pulley.x)} y2={py(pulley.y)} stroke="#ff5b4a" strokeWidth="2.5" />
            <line x1={px(h.x)} y1={py(h.y)} x2={px(foot.x - (pulley.x - h.x) * 0.6)} y2={py(foot.y - (pulley.y - h.y) * 0.6)} stroke="#ff5b4a" strokeWidth="1.5" strokeDasharray="5 5" />
            <circle cx={px(pulley.x)} cy={py(pulley.y)} r="9" fill="none" stroke="#c9ccd1" strokeWidth="3" />
          </>
        )}
        {/* braço de momento */}
        <line x1={px(0)} y1={py(0)} x2={px(foot.x)} y2={py(foot.y)} stroke="#ffd23f" strokeWidth="4" />
        {/* carga */}
        <rect x={px(h.x) - 16} y={py(h.y) - 8} width="32" height="16" rx="4" fill="#2c67d6" />
        <text x={px(h.x)} y={py(h.y) + 4} textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">{kg} kg</text>
        <text x="12" y="22" fill="#ffd23f" fontSize="13" fontWeight="700">braço de momento = {(d * 100).toFixed(1)} cm</text>
        <text x="12" y="40" fill="#ff8a7e" fontSize="13" fontWeight="700">torque ≈ {torque.toFixed(1)} N·m</text>
        <text x="12" y="290" fill="#6d747d" fontSize="10">Cotovelo (branco) · antebraço 32 cm · g = 9,81 m/s²</text>
      </svg>
      <div className="tl-ctl">
        <div className="seg-ctl">
          <button className={mode === 'gravity' ? 'on' : ''} onClick={() => setMode('gravity')}>Halter (gravidade)</button>
          <button className={mode === 'cable' ? 'on' : ''} onClick={() => setMode('cable')}>Cabo (polia baixa à frente)</button>
        </div>
        <label className="slider">
          <span>Flexão do cotovelo: <b>{theta}°</b></span>
          <input type="range" min={0} max={150} value={theta} onChange={(e) => setTheta(Number(e.target.value))} />
        </label>
        <label className="slider">
          <span>Carga: <b>{kg} kg</b></span>
          <input type="range" min={2} max={30} value={kg} onChange={(e) => setKg(Number(e.target.value))} />
        </label>
        <svg viewBox="0 0 300 110" className="tl-curve" role="img" aria-label="Torque ao longo da amplitude">
          <path d={curve.map((c, i) => `${i ? 'L' : 'M'}${20 + (c.t / 150) * 270} ${95 - (c.v / maxV) * 80}`).join(' ')} fill="none" stroke="#ffd23f" strokeWidth="2.5" />
          <line x1={20 + (theta / 150) * 270} x2={20 + (theta / 150) * 270} y1="10" y2="97" stroke="#fff" opacity="0.6" />
          <circle cx={20 + (theta / 150) * 270} cy={95 - (d / maxV) * 80} r="4" fill="#ffd23f" />
          <text x="20" y="108" fontSize="9" fill="#6d747d">0°</text>
          <text x="290" y="108" fontSize="9" fill="#6d747d" textAnchor="end">150° de flexão</text>
          <text x="20" y="9" fontSize="9" fill="#6d747d">torque relativo</text>
        </svg>
      </div>
    </div>
  );
}

function LessonTorque() {
  return (
    <>
      <p>
        <b>Torque</b> é a tendência de uma força fazer uma articulação girar. Ele depende da força e do <b>braço de momento</b> — a distância
        perpendicular entre o eixo da articulação e a linha de ação da força: <code>torque = força × braço de momento</code>.
      </p>
      <TorqueLab />
      <p>
        Com halter, a força é sempre vertical: o braço de momento é a distância <i>horizontal</i> até a carga, máxima com o antebraço na horizontal (90°).
        Com cabo, a força aponta para a polia; mudando a posição da polia, muda o ponto mais pesado do exercício. Nas demonstrações, o botão
        “Braço de momento” mostra esse cálculo feito sobre a pose 3D.
      </p>
      <p className="muted small">
        O músculo também tem seu próprio braço de momento (a distância entre o tendão e o eixo da articulação), que muda com o ângulo. Por isso a força que o
        músculo precisa produzir não depende só da carga externa.
      </p>
    </>
  );
}

// ------------------------------------------------------------------ lição 3: curvas
const CURVE_EX = [
  { id: 'rosca-direta', color: '#ff5446' },
  { id: 'rosca-scott', color: '#4f8dff' },
  { id: 'rosca-bayesiana', color: '#2fa45b' },
];

function LessonCurvas() {
  const data = useMemo(
    () =>
      CURVE_EX.map(({ id, color }) => {
        const ex = EXERCISE_BY_ID[id];
        const player = new ExercisePlayer(ex.anim);
        const s = sampleTimeline(player.tl, { angles: ex.analysis.angles, torque: ex.analysis.torque, n: 160 });
        const ang = s.angles.elbow;
        const pts: { a: number; v: number }[] = [];
        for (let i = 0; i < s.n; i++) {
          const seg = player.tl.segmentAt(s.t[i]);
          if (seg.phase === 'concentric') pts.push({ a: ang[i], v: s.torque[i] });
        }
        pts.sort((x, y) => x.a - y.a);
        return { ex, color, pts };
      }),
    [],
  );
  return (
    <>
      <p>
        A <b>curva de resistência</b> mostra como a exigência muda ao longo da amplitude. O gráfico abaixo foi calculado a partir das demonstrações 3D
        deste jogo: torque externo no cotovelo (relativo ao pico de cada exercício) em função da flexão do cotovelo, na fase de subida.
      </p>
      <figure className="cchart">
        <svg viewBox="0 0 340 170" role="img" aria-label="Curvas de resistência de três roscas">
          <line x1="34" x2="330" y1="150" y2="150" className="cc-axis" />
          <line x1="34" x2="34" y1="10" y2="150" className="cc-axis" />
          {[0, 30, 60, 90, 120, 150].map((a) => (
            <text key={a} x={34 + (a / 150) * 296} y="162" className="cc-y" textAnchor="middle">{a}°</text>
          ))}
          <text x="30" y="16" className="cc-y" textAnchor="end">pico</text>
          <text x="30" y="150" className="cc-y" textAnchor="end">0</text>
          {data.map((d) => (
            <path key={d.ex.id} d={d.pts.map((p, i) => `${i ? 'L' : 'M'}${34 + (p.a / 150) * 296} ${150 - p.v * 135}`).join(' ')} fill="none" stroke={d.color} strokeWidth="2.6" />
          ))}
        </svg>
        <figcaption>
          {data.map((d) => (
            <a key={d.ex.id} className="cc-key" href={hrefOf.ex(d.ex.id)}><i style={{ background: d.color }} />{d.ex.name}</a>
          ))}
          <small>Eixo x: flexão do cotovelo (0° = braço estendido).</small>
        </figcaption>
      </figure>
      <ul className="bullets">
        <li><b>Rosca direta em pé:</b> pico perto de 90°, leve no início e no fim.</li>
        <li><b>Rosca Scott:</b> com o braço apoiado à frente, o pico vem mais cedo — com o cotovelo mais estendido, o bíceps alongado.</li>
        <li><b>Rosca bayesiana (cabo):</b> o cabo vem de trás e já há tensão com o cotovelo estendido.</li>
      </ul>
      <p>
        Curvas diferentes não significam automaticamente resultados diferentes: Scott e bayesiana com perfis equiparados deram ganhos semelhantes <Cite id="attarieh2025" />,
        assim como elevação lateral com halter ou cabo <Cite id="larsen2025lr" />. A curva é uma ferramenta para escolher e combinar exercícios, não um ranking.
      </p>
    </>
  );
}

// ------------------------------------------------------------------ lição 4: comprimento muscular
const PAIRS: { title: string; muscle: MuscleId; a: string; b: string; ref: string; text: string }[] = [
  { title: 'Isquiotibiais', muscle: 'isquiotibiais', a: 'cadeira-flexora', b: 'mesa-flexora', ref: 'maeo2021', text: 'Sentado (quadril flexionado), os isquiotibiais ficam mais longos durante toda a flexão do joelho. A versão sentada gerou mais hipertrofia.' },
  { title: 'Tríceps — cabeça longa', muscle: 'triceps_longa', a: 'triceps-frances', b: 'triceps-corda', ref: 'maeo2023', text: 'Com o braço acima da cabeça, a cabeça longa é alongada no ombro. A extensão acima da cabeça gerou ~1,4× mais hipertrofia do tríceps.' },
  { title: 'Gastrocnêmio', muscle: 'gastrocnemio', a: 'panturrilha-em-pe', b: 'panturrilha-sentado', ref: 'kinoshita2023', text: 'Com o joelho estendido o gastrocnêmio fica longo; com o joelho a 90° ele “afrouxa”. Em pé, ele cresceu bem mais.' },
];

const idleLength = (m: MuscleId) => {
  const sk = new Skeleton();
  sk.solve(IDLE_ANIM.keys[0].pose);
  return stripLength(sk, m, 'L');
};

function LengthBars({ muscle, a, b }: { muscle: MuscleId; a: string; b: string }) {
  const rows = useMemo(() => {
    const ref = idleLength(muscle);
    return [a, b].map((id) => {
      const ex = EXERCISE_BY_ID[id];
      const p = new ExercisePlayer(ex.anim);
      const s = sampleTimeline(p.tl, { muscle: { id: muscle, side: 'L' }, n: 90 });
      const mn = Math.min(...s.muscleLenAbs) / ref;
      const mx = Math.max(...s.muscleLenAbs) / ref;
      return { ex, mn, mx };
    });
  }, [muscle, a, b]);
  const lo = Math.min(...rows.map((r) => r.mn)) - 0.04;
  const hi = Math.max(...rows.map((r) => r.mx)) + 0.04;
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  return (
    <div className="lenbars">
      {rows.map((r, i) => (
        <div key={r.ex.id} className="lenrow">
          <a href={hrefOf.ex(r.ex.id)} className="lenname">{r.ex.name}</a>
          <div className="lentrack">
            <span className="lenref" style={{ left: `${x(1)}%` }} title="Comprimento em pé, posição anatômica" />
            <span className={`lenrange c${i}`} style={{ left: `${x(r.mn)}%`, width: `${x(r.mx) - x(r.mn)}%` }} />
          </div>
          <span className="lenval">{Math.round(r.mn * 100)}–{Math.round(r.mx * 100)}%</span>
        </div>
      ))}
      <p className="muted small">Faixa de comprimento do músculo durante o exercício, calculada no modelo 3D, em % do comprimento na posição anatômica (traço branco).</p>
    </div>
  );
}

function LessonComprimento() {
  return (
    <>
      <p>
        Um músculo produz força em comprimentos diferentes ao longo do movimento. Músculos <b>biarticulares</b> cruzam duas articulações, então a
        posição de uma muda o comprimento do músculo na outra. Isso explica duas ideias clássicas:
      </p>
      <ul className="bullets">
        <li><b>Insuficiência ativa:</b> encurtado nas duas articulações, o músculo perde capacidade de gerar força (ex.: isquiotibiais no fim da mesa flexora).</li>
        <li><b>Insuficiência passiva:</b> alongado nas duas articulações, ele limita a amplitude (ex.: isquiotibiais ao flexionar o quadril com o joelho estendido).</li>
      </ul>
      <p>
        Estudos recentes sugerem que treinar com o músculo mais alongado tende a favorecer a hipertrofia em vários músculos <Cite id="wolf2023" />. Compare:
      </p>
      {PAIRS.map((p) => (
        <section key={p.title} className="pair">
          <h4 className="h-sec">{p.title} <Cite id={p.ref} /></h4>
          <LengthBars muscle={p.muscle} a={p.a} b={p.b} />
          <p>{p.text}</p>
        </section>
      ))}
      <p className="muted small">
        Isso não torna os exercícios “encurtados” inúteis: eles também geram resultados, e preferência, conforto e equipamentos disponíveis contam.
      </p>
    </>
  );
}

// ------------------------------------------------------------------ lição 5: amplitude
function LessonAmplitude() {
  const ex = EXERCISE_BY_ID['agachamento-livre'];
  const [player, setPlayer] = useState<ExercisePlayer | null>(null);
  const [depth, setDepth] = useState(0.5);
  const [angles, setAngles] = useState({ knee: 0, hip: 0 });
  useEffect(() => {
    if (!player) return;
    const seg = player.tl.segments.find((s) => s.phase === 'eccentric')!;
    player.setTime(seg.start + depth * (seg.end - seg.start) * 0.999);
    const sk = player.skel;
    setAngles({
      knee: angleAt(sk, { id: 'k', label: '', a: 'hipL', b: 'kneeL', c: 'ankleL', kind: 'flexion' }),
      hip: angleAt(sk, { id: 'h', label: '', a: 'shoulderL', b: 'hipL', c: 'kneeL', kind: 'flexion' }),
    });
  }, [player, depth]);
  return (
    <>
      <p>
        Amplitude de movimento é o quanto as articulações se movem. No agachamento, descer mais aumenta a flexão de joelhos e quadril — e o
        alongamento de glúteo máximo e adutores sob carga.
      </p>
      <div className="lesson-split">
        <LiveStage ex={ex} view="diag" playing={false} onPlayer={setPlayer} />
        <div className="lesson-side">
          <label className="slider">
            <span>Profundidade: <b>{Math.round(depth * 100)}%</b></span>
            <input type="range" min={0} max={100} value={Math.round(depth * 100)} onChange={(e) => setDepth(Number(e.target.value) / 100)} />
          </label>
          <div className="readouts-row">
            <div className="readout"><span>Flexão do joelho</span><b>{Math.round(angles.knee)}°</b></div>
            <div className="readout"><span>Flexão do quadril</span><b>{Math.round(angles.hip)}°</b></div>
          </div>
          <p className="small">
            Agachamento completo aumentou mais o volume de glúteo máximo e adutores que o meio agachamento, enquanto os vastos cresceram de forma parecida <Cite id="kubo2019" />.
            Agachar fundo com boa técnica e progressão não se mostrou mais lesivo ao joelho <Cite id="hartmann2013" />.
          </p>
        </div>
      </div>
      <ul className="bullets">
        <li>No geral, a amplitude completa teve vantagem pequena para hipertrofia; parciais feitas com o músculo <b>alongado</b> podem ser tão boas quanto <Cite id="wolf2023" /><Cite id="kassiano2023" />.</li>
        <li>Na cadeira extensora e na rosca, treinar a parte inicial (mais alongada) deu bons resultados <Cite id="pedrosa2022" /><Cite id="pedrosa2023" />.</li>
        <li>A amplitude ideal é individual: depende de mobilidade, anatomia, conforto e controle. Ganhe amplitude aos poucos.</li>
      </ul>
    </>
  );
}

// ------------------------------------------------------------------ lição 6: variáveis
const RIR = [
  { v: 0, label: 'Falha', desc: 'Não conseguiria fazer outra repetição com boa técnica.' },
  { v: 1, label: '1 em reserva', desc: 'Muito difícil; sobraria uma repetição.' },
  { v: 2, label: '2 em reserva', desc: 'Difícil; a velocidade já caiu bastante.' },
  { v: 3, label: '3 em reserva', desc: 'Desafiador, ainda com boa velocidade.' },
  { v: 4, label: '4+ em reserva', desc: 'Moderado; útil para aprender técnica e em aquecimentos.' },
];

function LessonVariaveis() {
  const [rir, setRir] = useState(2);
  const r = RIR[rir];
  return (
    <>
      <p>O treino de força é ajustado por algumas variáveis. A pesquisa dá faixas e tendências — não receitas iguais para todos <Cite id="acsm2026" />.</p>
      <div className="var-grid">
        <div className="var-card"><h4>Volume</h4><p>Séries por músculo por semana. Mais séries se associaram a mais hipertrofia, numa relação dose-resposta <Cite id="schoenfeld2017vol" />, até onde a recuperação permite.</p></div>
        <div className="var-card"><h4>Carga</h4><p>Com séries próximas da falha, cargas baixas, moderadas e altas deram hipertrofia semelhante; a força máxima melhora mais com cargas altas <Cite id="lopez2021" />.</p></div>
        <div className="var-card"><h4>Proximidade da falha</h4><p>Chegar à falha não mostrou vantagem clara sobre parar algumas repetições antes <Cite id="refalo2023" />.</p></div>
        <div className="var-card"><h4>Frequência</h4><p>Treinar cada músculo ≥2×/semana tendeu a favorecer a hipertrofia <Cite id="schoenfeld2016freq" />; é um jeito de distribuir o volume.</p></div>
        <div className="var-card"><h4>Progressão</h4><p>Aumentar carga, repetições ou séries de forma gradual, conforme a resposta individual <Cite id="acsm2009" />.</p></div>
        <div className="var-card"><h4>Saúde</h4><p>A OMS recomenda fortalecimento muscular em 2 ou mais dias por semana para adultos <Cite id="who2020" />.</p></div>
      </div>
      <div className="rir">
        <h4 className="h-sec">Repetições em reserva (RIR)</h4>
        <p className="small muted">Uma forma prática de estimar o esforço: quantas repetições ainda daria para fazer com boa técnica?</p>
        <input type="range" min={0} max={4} value={rir} onChange={(e) => setRir(Number(e.target.value))} aria-label="Repetições em reserva" />
        <div className="rir-out"><b>{r.label}</b><span>{r.desc}</span></div>
      </div>
    </>
  );
}

// ------------------------------------------------------------------ lição 7: estabilidade e respiração
function LessonEstabilidade() {
  return (
    <>
      <p>
        Todo exercício tem músculos que <b>movem</b> (agonistas e sinergistas) e músculos que <b>seguram</b> (estabilizadores). No agachamento, o abdômen
        e os eretores da coluna mantêm o tronco rígido; no supino, o manguito rotador centraliza a cabeça do úmero.
      </p>
      <table className="tbl">
        <thead><tr><th></th><th>Cadeia cinética fechada</th><th>Cadeia cinética aberta</th></tr></thead>
        <tbody>
          <tr><td>O que é</td><td>Mãos ou pés fixos; o corpo se move</td><td>Mãos ou pés livres; o segmento se move</td></tr>
          <tr><td>Exemplos</td><td>Agachamento, leg press, barra fixa, flexão</td><td>Cadeira extensora, rosca, elevação lateral</td></tr>
          <tr><td>Característica</td><td>Várias articulações coordenadas; mais vastos</td><td>Isola melhor um músculo; mais reto femoral na extensora</td></tr>
        </tbody>
      </table>
      <p className="muted small">Comparação de EMG entre agachamento, leg press e cadeira extensora <Cite id="escamilla1998" />.</p>
      <h4 className="h-sec">Respiração e bracing</h4>
      <p>
        Com cargas altas, inspirar e “travar” o tronco antes da repetição aumenta a pressão intra-abdominal e a rigidez do tronco. Uma breve manobra de
        Valsalva é praticamente inevitável com cargas muito altas, mas eleva a pressão arterial — pessoas com risco cardiovascular devem ter orientação
        médica e evitar apneias longas <Cite id="hackett2013" />. Com cargas leves e moderadas, a regra prática é expirar no esforço.
      </p>
      <p>
        Máquinas reduzem a demanda de estabilização; pesos livres aumentam. Com a mesma carga relativa, o agachamento livre teve mais atividade de
        estabilizadores que o Smith <Cite id="schwanbeck2009" />, e o desenvolvimento em pé com halteres mais atividade de deltoides, porém com menos carga <Cite id="saeterbakken2013" />.
      </p>
    </>
  );
}

// ------------------------------------------------------------------ lição 8: segurança
const SENSATIONS: { text: string; alert: boolean; why: string }[] = [
  { text: 'Ardência no músculo nas últimas repetições', alert: false, why: 'Acúmulo de metabólitos: normal no esforço intenso.' },
  { text: 'Dor aguda em pontada dentro da articulação', alert: true, why: 'Dor articular aguda é sinal para parar e avaliar.' },
  { text: 'Músculos doloridos 1–2 dias depois de um treino novo', alert: false, why: 'Dor muscular tardia: comum e passageira.' },
  { text: 'Formigamento ou dor que desce pelo braço ou pela perna', alert: true, why: 'Pode indicar irritação de nervo: interrompa.' },
  { text: 'Respiração ofegante e coração acelerado ao fim da série', alert: false, why: 'Resposta normal ao esforço.' },
  { text: 'Estalo acompanhado de dor e perda de força', alert: true, why: 'Pode indicar lesão: pare e procure avaliação.' },
  { text: 'Tontura forte, dor no peito ou falta de ar desproporcional', alert: true, why: 'Pare imediatamente e procure atendimento.' },
  { text: 'Cansaço muscular que melhora com o descanso', alert: false, why: 'Fadiga normal do treino.' },
];

function SortGame() {
  const [ans, setAns] = useState<Record<number, boolean>>({});
  return (
    <div className="sortgame">
      {SENSATIONS.map((s, i) => {
        const a = ans[i];
        const answered = a !== undefined;
        const right = answered && a === s.alert;
        return (
          <div key={i} className={`sg-row ${answered ? (right ? 'right' : 'wrong') : ''}`}>
            <span className="sg-text">{s.text}</span>
            <div className="sg-btns">
              <button className={answered && a === false ? 'on' : ''} onClick={() => setAns({ ...ans, [i]: false })}>Normal</button>
              <button className={`alert ${answered && a === true ? 'on' : ''}`} onClick={() => setAns({ ...ans, [i]: true })}>Sinal de alerta</button>
            </div>
            {answered && <span className="sg-why">{right ? <CheckCircle2 size={14} /> : <XCircle size={14} />} {s.why}</span>}
          </div>
        );
      })}
    </div>
  );
}

function LessonSeguranca() {
  return (
    <>
      <p>
        Musculação bem orientada tem taxas de lesão relativamente baixas comparadas a muitos esportes <Cite id="keogh2017" />. A segurança vem de
        técnica, progressão gradual, recuperação e de saber diferenciar o desconforto do esforço de um sinal de alerta.
      </p>
      <h4 className="h-sec">Normal ou alerta? Classifique</h4>
      <SortGame />
      <div className="var-grid">
        <div className="var-card"><h4>Progressão gradual</h4><p>Aumente carga ou volume aos poucos. Evite testar cargas máximas sem supervisão e sem equipamento de segurança.</p></div>
        <div className="var-card"><h4>Recuperação</h4><p>Sono, alimentação e intervalos entre treinos do mesmo músculo fazem parte do treino. Dor muscular tardia costuma passar em poucos dias <Cite id="cheung2003" />.</p></div>
        <div className="var-card"><h4>Orientação profissional</h4><p>Iniciantes com supervisão mais próxima ganharam mais força <Cite id="gentil2010" />. Um profissional de Educação Física adapta o treino a você.</p></div>
        <div className="var-card"><h4>Sem regras absolutas</h4><p>Ex.: “coluna sempre perfeitamente reta” e “joelho nunca passa da ponta do pé” são simplificações <Cite id="saraceni2020" /><Cite id="fry2003" />. Controle e tolerância individual importam mais.</p></div>
      </div>
      <p className="callout-lite">
        Este jogo é educativo e não substitui avaliação médica ou acompanhamento profissional. Dor persistente, lesões prévias, gestação, doenças
        cardiovasculares ou outras condições de saúde pedem orientação individual.
      </p>
    </>
  );
}

// ------------------------------------------------------------------ índice
interface Lesson {
  id: string;
  title: string;
  desc: string;
  body: () => ReactNode;
  checks: Check[];
}

export const LESSONS: Lesson[] = [
  {
    id: 'planos', title: 'Planos e eixos', desc: 'Sagital, frontal e transverso — com o boneco 3D se movendo em cada plano.', body: () => <LessonPlanos />,
    checks: [
      { q: 'A abdução do ombro (elevação lateral) acontece em qual plano?', options: ['Sagital', 'Frontal', 'Transverso'], answer: 1, explain: 'Abdução e adução ocorrem no plano frontal, em torno do eixo anteroposterior.' },
      { q: 'A flexão do joelho no agachamento ocorre em torno de qual eixo?', options: ['Laterolateral', 'Anteroposterior', 'Longitudinal'], answer: 0, explain: 'Flexão/extensão: plano sagital, eixo laterolateral.' },
    ],
  },
  {
    id: 'torque', title: 'Braço de momento e torque', desc: 'Um simulador para ver por que o mesmo peso “pesa” diferente em cada ângulo.', body: () => <LessonTorque />,
    checks: [
      { q: 'Na rosca com halter, em que ângulo do cotovelo o torque externo é máximo?', options: ['0° (braço estendido)', 'Cerca de 90°', '150°'], answer: 1, explain: 'Com o antebraço horizontal, a distância horizontal até a carga é máxima.' },
      { q: 'Dobrar o braço de momento com a mesma carga faz o torque…', options: ['Cair pela metade', 'Ficar igual', 'Dobrar'], answer: 2, explain: 'Torque = força × braço de momento.' },
    ],
  },
  {
    id: 'curvas', title: 'Curvas de resistência', desc: 'Peso livre, cabo e máquina: onde cada exercício fica mais pesado.', body: () => <LessonCurvas />,
    checks: [
      { q: 'Na rosca Scott, onde fica o pico de exigência?', options: ['Perto da extensão do cotovelo (bíceps alongado)', 'No topo, com o antebraço vertical', 'É constante'], answer: 0, explain: 'O braço apoiado à frente desloca o pico para o início do movimento.' },
      { q: 'O que muda a curva de resistência num exercício com cabo?', options: ['A cor do cabo', 'A posição da polia em relação ao corpo', 'Nada'], answer: 1, explain: 'A direção do cabo define o braço de momento em cada ângulo.' },
    ],
  },
  {
    id: 'comprimento', title: 'Comprimento muscular', desc: 'Músculos biarticulares, alongamento sob carga e o que os estudos encontraram.', body: () => <LessonComprimento />,
    checks: [
      { q: 'Por que a cadeira flexora alonga mais os isquiotibiais que a mesa flexora?', options: ['Porque o quadril fica flexionado', 'Porque o joelho não se move', 'Porque usa mais carga'], answer: 0, explain: 'Os isquiotibiais cruzam o quadril; com ele flexionado, ficam mais longos.' },
      { q: 'Qual posição alonga mais a cabeça longa do tríceps?', options: ['Braço ao lado do corpo', 'Braço acima da cabeça', 'Braço atrás do corpo com o cotovelo estendido'], answer: 1, explain: 'Com o ombro flexionado, a cabeça longa é alongada.' },
    ],
  },
  {
    id: 'amplitude', title: 'Amplitude de movimento', desc: 'Profundidade no agachamento, parciais e o trecho alongado.', body: () => <LessonAmplitude />,
    checks: [
      { q: 'Em relação ao meio agachamento, o completo aumentou mais…', options: ['Glúteo máximo e adutores', 'Só o reto femoral', 'Somente a panturrilha'], answer: 0, explain: 'Kubo et al. (2019): os vastos cresceram de forma parecida nas duas profundidades.' },
      { q: 'Segundo meta-análise recente, parciais que mais se aproximam da amplitude completa são as feitas…', options: ['Com o músculo encurtado', 'Com o músculo alongado', 'Sem carga'], answer: 1, explain: 'O trecho alongado parece ser o mais relevante para hipertrofia.' },
    ],
  },
  {
    id: 'variaveis', title: 'Variáveis do treino', desc: 'Volume, carga, falha, frequência e progressão — sem receita pronta.', body: () => <LessonVariaveis />,
    checks: [
      { q: 'Com séries próximas da falha, cargas leves…', options: ['Não geram hipertrofia', 'Podem gerar hipertrofia semelhante às pesadas', 'São perigosas'], answer: 1, explain: 'A força máxima, porém, melhora mais com cargas altas.' },
      { q: '"2 repetições em reserva" significa…', options: ['Fazer 2 repetições', 'Parar quando ainda daria para fazer 2 com boa técnica', 'Descansar 2 minutos'], answer: 1, explain: 'É uma estimativa da proximidade da falha.' },
    ],
  },
  {
    id: 'estabilidade', title: 'Estabilidade e respiração', desc: 'Estabilizadores, cadeia aberta × fechada e bracing.', body: () => <LessonEstabilidade />,
    checks: [
      { q: 'Qual destes é um exercício de cadeia cinética aberta?', options: ['Agachamento', 'Cadeira extensora', 'Barra fixa'], answer: 1, explain: 'Na extensora, o pé está livre e a perna se move.' },
      { q: 'Quem deve ter mais cuidado com apneias longas (Valsalva)?', options: ['Pessoas com risco cardiovascular', 'Ninguém', 'Só atletas'], answer: 0, explain: 'A manobra eleva a pressão arterial.' },
    ],
  },
  {
    id: 'seguranca', title: 'Segurança', desc: 'Desconforto normal × sinais de alerta, recuperação e orientação profissional.', body: () => <LessonSeguranca />,
    checks: [
      { q: 'Formigamento que desce pela perna durante o levantamento terra é…', options: ['Normal', 'Sinal de alerta'], answer: 1, explain: 'Interrompa e procure avaliação.' },
      { q: 'Dor muscular dois dias após um treino novo é…', options: ['Geralmente normal e passageira', 'Sempre lesão grave'], answer: 0, explain: 'É a dor muscular tardia.' },
    ],
  },
];

export function Concepts({ lesson }: { lesson?: string }) {
  const done = useGame((s) => s.lessons);
  const idx = LESSONS.findIndex((l) => l.id === lesson);
  if (idx < 0) {
    return (
      <div className="page">
        <header className="page-head">
          <div>
            <span className="eyebrow">Biomecânica e ciência</span>
            <h1 className="h-title">Entenda o porquê</h1>
            <p className="lead">Oito lições curtas e interativas. Os gráficos usam os mesmos cálculos das demonstrações 3D. {done.length}/{LESSONS.length} concluídas.</p>
          </div>
        </header>
        <div className="lesson-grid">
          {LESSONS.map((l, i) => (
            <a key={l.id} href={hrefOf.lesson(l.id)} className={`lesson-card ${done.includes(l.id) ? 'done' : ''}`}>
              <span className="lesson-n">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{l.title}</h3>
                <p>{l.desc}</p>
              </div>
              {done.includes(l.id) ? <CheckCircle2 className="ok" size={20} /> : <Circle size={20} className="muted" />}
            </a>
          ))}
        </div>
      </div>
    );
  }
  const l = LESSONS[idx];
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  return (
    <div className="page lesson">
      <nav className="crumbs"><a href="#conceitos">Biomecânica</a> <ArrowRight size={13} /> <span>Lição {idx + 1}</span></nav>
      <h1 className="h-title">{l.title}</h1>
      <p className="lead">{l.desc}</p>
      <article className="lesson-body">
        <l.body />
      </article>
      <QuickCheck key={l.id} lessonId={l.id} checks={l.checks} />
      <nav className="ex-nav">
        {prev ? <button className="btn btn-ghost" onClick={() => go(hrefOf.lesson(prev.id))}><ArrowLeft size={16} /> {prev.title}</button> : <span />}
        {next ? <button className="btn btn-primary" onClick={() => go(hrefOf.lesson(next.id))}>{next.title} <ArrowRight size={16} /></button> : <a className="btn" href="#jogar">Testar no quiz <ArrowRight size={16} /></a>}
      </nav>
    </div>
  );
}

