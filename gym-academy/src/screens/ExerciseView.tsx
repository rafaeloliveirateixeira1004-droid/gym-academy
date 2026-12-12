import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronRight, Dumbbell, ExternalLink, Lightbulb, ListOrdered, ShieldAlert,
  TriangleAlert, Waypoints, Wind, Activity, Microscope, Eye, X,
} from 'lucide-react';
import { EXERCISE_BY_ID, EXERCISES } from '../data/exercises';
import type { Exercise, FaultDef, MuscleRole } from '../data/types';
import { GROUP_BY_ID, PLANE_LABEL, REF_TYPE_LABEL } from '../data/groups';
import { MUSCLE_BY_ID } from '../data/muscles';
import { REF_BY_ID, refLink } from '../data/references';
import type { MuscleId } from '../engine/muscleGeo';
import type { ExercisePlayer } from '../engine/player';
import type { Samples } from '../engine/analysis';
import { modifyAnim } from '../engine/anim';
import { DemoPlayer } from '../ui/DemoPlayer';
import { CycleChart } from '../ui/CycleChart';
import { BodyMap, type MapRole } from '../ui/BodyMap';
import { Difficulty } from '../ui/Difficulty';
import { useGame } from '../app/store';
import { hrefOf } from '../app/route';

type Tab = 'execucao' | 'musculos' | 'biomecanica' | 'erros' | 'dicas' | 'seguranca' | 'referencias';
const TABS: { id: Tab; label: string; icon: typeof BookOpen }[] = [
  { id: 'execucao', label: 'Execução', icon: ListOrdered },
  { id: 'musculos', label: 'Músculos', icon: Activity },
  { id: 'biomecanica', label: 'Biomecânica', icon: Waypoints },
  { id: 'erros', label: 'Erros', icon: TriangleAlert },
  { id: 'dicas', label: 'Dicas e variações', icon: Lightbulb },
  { id: 'seguranca', label: 'Segurança', icon: ShieldAlert },
  { id: 'referencias', label: 'Ciência', icon: Microscope },
];

export function ExerciseView({ id }: { id: string }) {
  const ex = EXERCISE_BY_ID[id];
  if (!ex) {
    return (
      <div className="page narrow">
        <h1 className="h-title">Exercício não encontrado</h1>
        <a className="btn" href="#biblioteca">Voltar à biblioteca</a>
      </div>
    );
  }
  return <ExerciseInner key={ex.id} ex={ex} />;
}

function ExerciseInner({ ex }: { ex: Exercise }) {
  const [tab, setTab] = useState<Tab>('execucao');
  const [focus, setFocus] = useState<MuscleId | null>(null);
  const [openMuscle, setOpenMuscle] = useState<MuscleId | null>(null);
  const [fault, setFault] = useState<FaultDef | null>(null);
  const [data, setData] = useState<{ s: Samples; p: ExercisePlayer } | null>(null);
  const studied = useGame((s) => s.studied.includes(ex.id));
  const markStudied = useGame((s) => s.markStudied);
  const markBio = useGame((s) => s.markBio);

  useEffect(() => {
    if (tab === 'biomecanica') markBio(ex.id);
  }, [tab, ex.id, markBio]);

  const faultAnim = useMemo(() => (fault ? modifyAnim(ex.anim, fault.keys, fault.segs) : undefined), [fault, ex]);
  const onSamples = useCallback((s: Samples, p: ExercisePlayer) => setData({ s, p }), []);
  const onCycle = useCallback(() => {
    if (!fault) markStudied(ex.id);
  }, [fault, ex.id, markStudied]);

  const group = GROUP_BY_ID[ex.group];
  const siblings = EXERCISES.filter((e) => e.group === ex.group);
  const i = siblings.findIndex((e) => e.id === ex.id);
  const prev = siblings[(i - 1 + siblings.length) % siblings.length];
  const next = siblings[(i + 1) % siblings.length];

  const roles = useMemo(() => {
    const r: Partial<Record<MuscleId, MapRole>> = {};
    for (const m of ex.stabilizers) r[m.muscle] = 'stabilizer';
    for (const m of ex.secondary) r[m.muscle] = 'secondary';
    for (const m of ex.primary) r[m.muscle] = 'primary';
    return r;
  }, [ex]);

  const showMuscle = (m: MuscleId) => {
    setTab('musculos');
    setOpenMuscle(m);
    setFocus(m);
  };

  return (
    <div className="page exercise">
      <nav className="crumbs" aria-label="Navegação">
        <a href="#biblioteca">Biblioteca</a>
        <ChevronRight size={14} />
        <a href={hrefOf.group(ex.group)}>{group.label}</a>
        <ChevronRight size={14} />
        <span>{ex.name}</span>
      </nav>

      <header className="ex-head">
        <div>
          <h1 className="h-title">{ex.name}</h1>
          {ex.aka && <p className="aka">Também chamado de {ex.aka.join(', ')}</p>}
        </div>
        <div className="ex-meta">
          <span className="chip chip-group">{group.label}</span>
          <span className="chip chip-eq" title={ex.equipmentLabel}><Dumbbell size={13} />{ex.equipmentLabel}</span>
          <Difficulty value={ex.difficulty} showLabel />
          {studied && <span className="chip chip-ok"><CheckCircle2 size={13} /> Estudado</span>}
        </div>
      </header>

      <div className="ex-grid">
        <section className="ex-stage-col">
          {fault && (
            <div className="fault-banner">
              <TriangleAlert size={16} />
              <span><b>Exibindo o erro:</b> {fault.title}. Ative “Execução correta” para comparar.</span>
              <button className="btn btn-sm" onClick={() => setFault(null)}><X size={14} /> Voltar à execução correta</button>
            </div>
          )}
          <DemoPlayer
            ex={ex}
            anim={faultAnim}
            ghost={fault ? ex.anim : null}
            notes={!fault}
            onCycle={onCycle}
            onMuscleClick={showMuscle}
            focus={focus}
            onSamples={onSamples}
          />
          <p className="ex-summary">{ex.summary}</p>
        </section>

        <section className="ex-panel">
          <div className="tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
                <t.icon size={15} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
          <div className="tab-body" role="tabpanel">
            {tab === 'execucao' && <ExecTab ex={ex} />}
            {tab === 'musculos' && (
              <MusclesTab ex={ex} roles={roles} open={openMuscle} setOpen={setOpenMuscle} setFocus={setFocus} focus={focus} />
            )}
            {tab === 'biomecanica' && <BioTab ex={ex} data={data} />}
            {tab === 'erros' && <ErrorsTab ex={ex} fault={fault} setFault={(f) => { setFault(f); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
            {tab === 'dicas' && <TipsTab ex={ex} />}
            {tab === 'seguranca' && <SafetyTab ex={ex} />}
            {tab === 'referencias' && <RefsTab ex={ex} />}
          </div>
        </section>
      </div>

      <nav className="ex-nav">
        <a className="btn btn-ghost" href={hrefOf.ex(prev.id)}><ArrowLeft size={16} /> {prev.name}</a>
        <a className="btn btn-ghost" href={hrefOf.ex(next.id)}>{next.name} <ArrowRight size={16} /></a>
      </nav>
    </div>
  );
}

function ExecTab({ ex }: { ex: Exercise }) {
  return (
    <div className="stack">
      <section>
        <h3 className="h-sec">Posição inicial</h3>
        <ol className="steps">{ex.setup.map((s, i) => <li key={i}>{s}</li>)}</ol>
      </section>
      <section>
        <h3 className="h-sec">Execução</h3>
        <ol className="steps steps-exec">{ex.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
      </section>
      <section className="callout callout-breath">
        <Wind size={18} />
        <div>
          <h4>Respiração</h4>
          <p>{ex.breathing}</p>
        </div>
      </section>
      <section>
        <h3 className="h-sec">Articulações envolvidas</h3>
        <p className="muted">{ex.joints.join(' · ')}</p>
      </section>
    </div>
  );
}

function MusclesTab({ ex, roles, open, setOpen, setFocus, focus }: {
  ex: Exercise;
  roles: Partial<Record<MuscleId, MapRole>>;
  open: MuscleId | null;
  setOpen: (m: MuscleId | null) => void;
  setFocus: (m: MuscleId | null) => void;
  focus: MuscleId | null;
}) {
  const block = (title: string, cls: string, list: MuscleRole[]) =>
    list.length > 0 && (
      <section>
        <h3 className={`h-sec role-h ${cls}`}><i />{title}</h3>
        <ul className="mlist">
          {list.map((m) => {
            const info = MUSCLE_BY_ID[m.muscle];
            const isOpen = open === m.muscle;
            return (
              <li key={m.muscle} className={isOpen ? 'open' : ''} onMouseEnter={() => setFocus(m.muscle)} onMouseLeave={() => setFocus(null)}>
                <button className="mlist-h" onClick={() => setOpen(isOpen ? null : m.muscle)} aria-expanded={isOpen}>
                  <b>{info?.name ?? m.muscle}</b>
                  <ChevronRight size={15} className="chev" />
                </button>
                <p>{m.why}</p>
                {isOpen && info && (
                  <div className="mcard">
                    <dl>
                      <dt>Origem</dt><dd>{info.origin}</dd>
                      <dt>Inserção</dt><dd>{info.insertion}</dd>
                      <dt>Ações</dt><dd>{info.actions.join('; ')}</dd>
                      <dt>Cruza</dt><dd>{info.joints}</dd>
                      {info.biarticular && (<><dt>Biarticular</dt><dd>{info.biarticular}</dd></>)}
                    </dl>
                    <p className="muted">{info.note}</p>
                    <a href={hrefOf.muscle(info.id)} className="link">Abrir no atlas <ArrowRight size={13} /></a>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    );
  return (
    <div className="stack">
      <div className="muscle-map-row">
        <BodyMap roles={roles} selected={focus} onSelect={(m) => { setOpen(m); setFocus(m); }} labels />
        <p className="muted small">
          Cores: <b className="t-p">principal</b>, <b className="t-s">secundário</b> e <b className="t-e">estabilizador</b>. Passe o mouse num músculo
          da lista para destacá-lo no 3D. O brilho no 3D acompanha a fase do movimento — é uma representação didática, não uma medida de ativação (EMG).
        </p>
      </div>
      {block('Principais', 'r-p', ex.primary)}
      {block('Secundários (sinergistas)', 'r-s', ex.secondary)}
      {block('Estabilizadores', 'r-e', ex.stabilizers)}
    </div>
  );
}

function BioTab({ ex, data }: { ex: Exercise; data: { s: Samples; p: ExercisePlayer } | null }) {
  const b = ex.biomechanics;
  const muscle = ex.analysis.muscle ? MUSCLE_BY_ID[ex.analysis.muscle.id] : null;
  return (
    <div className="stack">
      <section>
        <h3 className="h-sec">Como o movimento acontece</h3>
        <p>{b.overview}</p>
      </section>
      <section>
        <h3 className="h-sec">Ações articulares</h3>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Articulação</th><th>Ação</th><th>Plano</th><th>Eixo</th><th>Quando</th></tr></thead>
            <tbody>
              {ex.jointActions.map((j, i) => (
                <tr key={i}>
                  <td>{j.joint}</td><td>{j.action}</td><td>{PLANE_LABEL[j.plane]}</td><td>{j.axis}</td><td>{j.phase ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h3 className="h-sec">Braço de momento e torque</h3>
        <p>{b.momentArm}</p>
        {data && data.s.torque.length > 0 && ex.analysis.torque && (
          <CycleChart
            player={data.p}
            series={[{ label: `Torque externo no ${ex.analysis.torque.jointLabel} (relativo ao pico)`, values: data.s.torque, color: '#ffd23f' }]}
            yLabels={['0', 'pico']}
            caption="Calculado a partir da pose 3D: distância perpendicular entre a articulação e a linha de força da carga."
          />
        )}
      </section>
      <section>
        <h3 className="h-sec">Curva de resistência</h3>
        <p>{b.resistanceCurve}</p>
      </section>
      <section>
        <h3 className="h-sec">Comprimento muscular e alongamento sob carga</h3>
        <p>{b.stretch}</p>
        {data && muscle && data.s.muscleLen.length > 0 && (
          <CycleChart
            player={data.p}
            series={[
              { label: `Comprimento: ${muscle.short}`, values: data.s.muscleLen, color: '#ff5b4a' },
              ...(data.s.torque.length ? [{ label: 'Torque externo', values: data.s.torque, color: '#ffd23f', dashed: true }] : []),
            ]}
            yLabels={['curto', 'longo']}
            caption="Compare onde o músculo está mais alongado com onde a carga é maior."
          />
        )}
      </section>
      {b.extra && b.extra.length > 0 && (
        <section>
          <h3 className="h-sec">O que a pesquisa mostra</h3>
          <ul className="bullets">{b.extra.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </section>
      )}
      <a className="link" href="#conceitos"><BookOpen size={14} /> Entenda os conceitos (planos, torque, curva de resistência) <ArrowRight size={13} /></a>
    </div>
  );
}

function ErrorsTab({ ex, fault, setFault }: { ex: Exercise; fault: FaultDef | null; setFault: (f: FaultDef | null) => void }) {
  return (
    <div className="stack">
      {ex.faults && ex.faults.length > 0 && (
        <section className="callout">
          <Eye size={18} />
          <div>
            <h4>Veja os erros em 3D</h4>
            <p className="muted small">A demonstração passa a mostrar o erro, com a execução correta disponível como “fantasma” para comparação.</p>
            <div className="btn-row">
              {ex.faults.map((f) => (
                <button key={f.id} className={`btn btn-sm ${fault?.id === f.id ? 'btn-on' : ''}`} onClick={() => setFault(fault?.id === f.id ? null : f)}>
                  {f.title}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
      {ex.errors.map((e, i) => (
        <article className="err-card" key={i}>
          <h4><TriangleAlert size={15} /> {e.error}</h4>
          <p><b>Por que é um problema:</b> {e.why}</p>
          <p className="fix"><b>Como corrigir:</b> {e.fix}</p>
        </article>
      ))}
    </div>
  );
}

function TipsTab({ ex }: { ex: Exercise }) {
  return (
    <div className="stack">
      <section>
        <h3 className="h-sec">Dicas</h3>
        <ul className="bullets">{ex.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
      </section>
      <section>
        <h3 className="h-sec">Variações</h3>
        <ul className="var-list">
          {ex.variations.map((v, i) => (
            <li key={i}><b>{v.name}</b><span>{v.note}</span></li>
          ))}
        </ul>
      </section>
      <section className="proscons">
        <div>
          <h3 className="h-sec">Vantagens</h3>
          <ul className="bullets plus">{ex.pros.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </div>
        <div>
          <h3 className="h-sec">Limitações</h3>
          <ul className="bullets minus">{ex.cons.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </div>
      </section>
      <p className="muted small">Nenhuma variação é “a melhor” para todos: a escolha depende do objetivo, da anatomia, do histórico de lesões e da preferência de cada pessoa.</p>
    </div>
  );
}

function SafetyTab({ ex }: { ex: Exercise }) {
  return (
    <div className="stack">
      <section>
        <h3 className="h-sec">Cuidados neste exercício</h3>
        <ul className="bullets warn">{ex.safety.map((t, i) => <li key={i}>{t}</li>)}</ul>
      </section>
      <section className="callout callout-safe">
        <ShieldAlert size={18} />
        <div>
          <h4>Vale para qualquer exercício</h4>
          <ul className="bullets">
            <li>Aprenda a técnica com cargas leves e aumente aos poucos.</li>
            <li>Cansaço, ardência e dor muscular nos dias seguintes são esperados. Dor aguda, “pontada”, estalo com dor, formigamento ou dor que irradia são sinais para parar.</li>
            <li>Não teste carga máxima sem supervisão e equipamento de segurança.</li>
            <li>Um profissional de Educação Física pode adaptar o exercício a você; em caso de dor persistente, procure avaliação de saúde.</li>
          </ul>
          <a className="link" href={hrefOf.lesson('seguranca')}>Lição: desconforto normal × sinais de alerta <ArrowRight size={13} /></a>
        </div>
      </section>
    </div>
  );
}

function RefsTab({ ex }: { ex: Exercise }) {
  return (
    <div className="stack">
      <p className="muted small">
        Fontes usadas nesta ficha. Estudos de eletromiografia (EMG) mostram atividade elétrica, que não é o mesmo que crescimento muscular; ensaios de
        treinamento e meta-análises medem resultados ao longo de semanas.
      </p>
      <ul className="refs">
        {ex.refs.map((id) => {
          const r = REF_BY_ID[id];
          if (!r) return null;
          const href = refLink(r);
          return (
            <li key={id}>
              <span className={`ref-type rt-${r.type}`}>{REF_TYPE_LABEL[r.type]}</span>
              <b>{r.cite}</b>
              <span className="ref-title">{r.title}</span>
              <span className="muted small">{r.source}</span>
              <p>{r.finding}</p>
              {href && (
                <a href={href} target="_blank" rel="noreferrer" className="link">Abrir fonte <ExternalLink size={12} /></a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
