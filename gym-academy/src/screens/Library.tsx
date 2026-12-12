import { useMemo, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { GROUPS, GROUP_BY_ID, norm } from '../data/groups';
import { MUSCLE_BY_ID } from '../data/muscles';
import type { Exercise, GroupId } from '../data/types';
import type { MuscleId } from '../engine/muscleGeo';
import { BodyMap, type MapRole } from '../ui/BodyMap';
import { Difficulty } from '../ui/Difficulty';
import { useGame } from '../app/store';
import { hrefOf, go } from '../app/route';

function searchText(e: Exercise) {
  return norm(
    [
      e.name, ...(e.aka ?? []), GROUP_BY_ID[e.group].label, e.equipmentLabel,
      ...e.primary.map((m) => MUSCLE_BY_ID[m.muscle]?.name ?? ''),
      ...e.secondary.map((m) => MUSCLE_BY_ID[m.muscle]?.name ?? ''),
    ].join(' '),
  );
}

export function rolesFor(e: Exercise) {
  const r: Partial<Record<MuscleId, MapRole>> = {};
  for (const m of e.secondary) r[m.muscle] = 'secondary';
  for (const m of e.primary) r[m.muscle] = 'primary';
  return r;
}

export function ExerciseCard({ e, studied }: { e: Exercise; studied: boolean }) {
  return (
    <a className={`ex-card ${studied ? 'done' : ''}`} href={hrefOf.ex(e.id)}>
      <div className="ex-card-map">
        <BodyMap roles={rolesFor(e)} />
      </div>
      <div className="ex-card-body">
        <span className="ex-card-group">{GROUP_BY_ID[e.group].label}</span>
        <h3>{e.name}</h3>
        <p>{e.primary.map((m) => MUSCLE_BY_ID[m.muscle]?.short).join(' · ')}</p>
        <div className="ex-card-foot">
          <Difficulty value={e.difficulty} />
          {studied && <CheckCircle2 size={16} className="ok" aria-label="Estudado" />}
        </div>
      </div>
    </a>
  );
}

export function Library({ group }: { group?: string }) {
  const [q, setQ] = useState('');
  const studied = useGame((s) => s.studied);
  const active = (GROUPS.some((g) => g.id === group) ? group : 'todos') as GroupId | 'todos';
  const index = useMemo(() => EXERCISES.map((e) => ({ e, t: searchText(e) })), []);
  const list = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return index
      .filter(({ e }) => active === 'todos' || e.group === active)
      .filter(({ t }) => words.every((w) => t.includes(w)))
      .map(({ e }) => e);
  }, [index, q, active]);

  const counts = useMemo(() => {
    const c: Record<string, { total: number; done: number }> = {};
    for (const e of EXERCISES) {
      c[e.group] ??= { total: 0, done: 0 };
      c[e.group].total++;
      if (studied.includes(e.id)) c[e.group].done++;
    }
    return c;
  }, [studied]);

  const grouped = active === 'todos' && !q;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Modo aprendizado</span>
          <h1 className="h-title">Biblioteca de exercícios</h1>
          <p className="lead">{EXERCISES.length} exercícios com demonstração 3D, ficha técnica completa e referências. {studied.length} estudados.</p>
        </div>
        <label className="search">
          <Search size={17} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar exercício, músculo ou equipamento" aria-label="Buscar" />
          {q && (
            <button onClick={() => setQ('')} aria-label="Limpar busca"><X size={15} /></button>
          )}
        </label>
      </header>

      <div className="group-chips" role="tablist" aria-label="Grupos musculares">
        <button className={active === 'todos' ? 'on' : ''} onClick={() => go('#biblioteca')}>
          Todos <small>{EXERCISES.length}</small>
        </button>
        {GROUPS.map((g) => (
          <button key={g.id} className={active === g.id ? 'on' : ''} onClick={() => go(hrefOf.group(g.id))}>
            {g.label} <small>{counts[g.id]?.done ?? 0}/{counts[g.id]?.total ?? 0}</small>
          </button>
        ))}
      </div>

      {list.length === 0 && <p className="empty">Nenhum exercício encontrado para “{q}”.</p>}

      {grouped ? (
        GROUPS.map((g) => {
          const items = list.filter((e) => e.group === g.id);
          if (!items.length) return null;
          return (
            <section key={g.id} className="lib-group">
              <div className="lib-group-head">
                <h2 className="h-sub">{g.label}</h2>
                <p className="muted">{g.desc}</p>
                <span className="progress-mini"><i style={{ width: `${((counts[g.id]?.done ?? 0) / (counts[g.id]?.total ?? 1)) * 100}%` }} /></span>
              </div>
              <div className="card-grid">
                {items.map((e) => <ExerciseCard key={e.id} e={e} studied={studied.includes(e.id)} />)}
              </div>
            </section>
          );
        })
      ) : (
        <div className="card-grid">
          {list.map((e) => <ExerciseCard key={e.id} e={e} studied={studied.includes(e.id)} />)}
        </div>
      )}
    </div>
  );
}

export { GROUP_BY_ID };
