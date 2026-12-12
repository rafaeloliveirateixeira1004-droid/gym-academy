import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { MUSCLES, MUSCLE_BY_ID, REGION_LABEL, type Region } from '../data/muscles';
import { EXERCISES } from '../data/exercises';
import { norm } from '../data/groups';
import type { MuscleId } from '../engine/muscleGeo';
import { ExercisePlayer } from '../engine/player';
import { ExerciseStage } from '../three/ExerciseStage';
import { idleExercise, IDLE_ANIM } from '../data/idle';
import { BodyMap, MAP_VIEWS } from '../ui/BodyMap';
import { useGame } from '../app/store';
import { go, hrefOf } from '../app/route';

const REGIONS = Object.keys(REGION_LABEL) as Region[];

export function Atlas({ muscle }: { muscle?: string }) {
  const selected = (muscle && MUSCLE_BY_ID[muscle as MuscleId] ? muscle : 'peitoral_est') as MuscleId;
  const info = MUSCLE_BY_ID[selected];
  const [q, setQ] = useState('');
  const markMuscle = useGame((s) => s.markMuscle);
  const seen = useGame((s) => s.musclesSeen);
  useEffect(() => {
    if (muscle) markMuscle(selected);
  }, [muscle, selected, markMuscle]);

  const player = useMemo(() => new ExercisePlayer(IDLE_ANIM), []);
  const ex = useMemo(() => idleExercise([selected]), [selected]);
  const views = MAP_VIEWS[selected] ?? ['front'];
  const view = views.includes('front') ? 'front' : 'back';

  const usage = useMemo(() => {
    const by = { primary: [] as typeof EXERCISES, secondary: [] as typeof EXERCISES, stabilizer: [] as typeof EXERCISES };
    for (const e of EXERCISES) {
      if (e.primary.some((m) => m.muscle === selected)) by.primary.push(e);
      else if (e.secondary.some((m) => m.muscle === selected)) by.secondary.push(e);
      else if (e.stabilizers.some((m) => m.muscle === selected)) by.stabilizer.push(e);
    }
    return by;
  }, [selected]);

  const words = norm(q).split(/\s+/).filter(Boolean);
  const filtered = MUSCLES.filter((m) => words.every((w) => norm(`${m.name} ${m.short} ${m.actions.join(' ')}`).includes(w)));
  const pick = (m: MuscleId) => go(hrefOf.muscle(m));

  return (
    <div className="page atlas">
      <header className="page-head">
        <div>
          <span className="eyebrow">Atlas muscular</span>
          <h1 className="h-title">Conheça cada músculo</h1>
          <p className="lead">Toque num músculo do mapa ou da lista. {seen.length}/{MUSCLES.length} explorados.</p>
        </div>
        <label className="search">
          <Search size={17} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar músculo ou ação (ex.: abdução)" aria-label="Buscar músculo" />
          {q && <button onClick={() => setQ('')} aria-label="Limpar"><X size={15} /></button>}
        </label>
      </header>

      <div className="atlas-grid">
        <aside className="atlas-list">
          {REGIONS.map((r) => {
            const items = filtered.filter((m) => m.region === r);
            if (!items.length) return null;
            return (
              <div key={r}>
                <h3 className="atlas-reg">{REGION_LABEL[r]}</h3>
                {items.map((m) => (
                  <button key={m.id} className={`atlas-item ${m.id === selected ? 'on' : ''} ${seen.includes(m.id) ? 'seen' : ''}`} onClick={() => pick(m.id)}>
                    {m.short}
                  </button>
                ))}
              </div>
            );
          })}
        </aside>

        <section className="atlas-visual">
          <div className="atlas-3d">
            <ExerciseStage ex={ex} player={player} opts={{ view, focus: null }} onMuscleClick={pick} />
            <span className="atlas-3d-tag">Gire o modelo · clique num músculo</span>
          </div>
          <BodyMap roles={{ [selected]: 'primary' }} selected={null} onSelect={pick} labels className="atlas-map" />
        </section>

        <section className="atlas-info">
          <span className="eyebrow">{REGION_LABEL[info.region]}</span>
          <h2 className="atlas-name">{info.name}</h2>
          <dl className="atlas-dl">
            <dt>Origem</dt><dd>{info.origin}</dd>
            <dt>Inserção</dt><dd>{info.insertion}</dd>
            <dt>Cruza</dt><dd>{info.joints}</dd>
            <dt>Ações</dt>
            <dd><ul className="bullets">{info.actions.map((a) => <li key={a}>{a}</li>)}</ul></dd>
            {info.biarticular && (<><dt>Biarticular</dt><dd>{info.biarticular}</dd></>)}
          </dl>
          <p className="callout-lite">{info.note}</p>
          <h3 className="h-sec">Onde ele trabalha</h3>
          {(['primary', 'secondary', 'stabilizer'] as const).map((k) =>
            usage[k].length ? (
              <div key={k} className="atlas-usage">
                <span className={`role-tag rt-${k}`}>{k === 'primary' ? 'Principal' : k === 'secondary' ? 'Secundário' : 'Estabilizador'}</span>
                <div>
                  {usage[k].map((e) => (
                    <a key={e.id} href={hrefOf.ex(e.id)} className="atlas-ex">{e.name} <ArrowRight size={12} /></a>
                  ))}
                </div>
              </div>
            ) : null,
          )}
          {!usage.primary.length && !usage.secondary.length && !usage.stabilizer.length && <p className="muted">Nenhum exercício da biblioteca usa este músculo de forma destacada.</p>}
          <p className="muted small">Anatomia de referência: OpenStax Anatomy &amp; Physiology 2e; Neumann, Kinesiology of the Musculoskeletal System.</p>
        </section>
      </div>
    </div>
  );
}
