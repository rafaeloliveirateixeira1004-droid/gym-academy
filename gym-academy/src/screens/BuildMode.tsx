import { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, CheckCircle2, Puzzle, RotateCcw, Shuffle, Undo2, XCircle } from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import type { Exercise } from '../data/types';
import { mulberry } from '../game/questions';
import { DemoPlayer } from '../ui/DemoPlayer';
import { useGame } from '../app/store';
import { hrefOf } from '../app/route';

interface Item {
  id: number; // posição correta
  text: string;
  kind: 'setup' | 'exec';
}

const MAX = 7;

function itemsFor(ex: Exercise): Item[] {
  let setup = ex.setup;
  const room = MAX - ex.steps.length;
  if (setup.length > room) setup = room >= 2 ? [setup[0], ...setup.slice(-(room - 1))] : setup.slice(0, Math.max(1, room));
  const all = [...setup.map((t) => ({ text: t, kind: 'setup' as const })), ...ex.steps.map((t) => ({ text: t, kind: 'exec' as const }))];
  return all.slice(0, MAX).map((x, i) => ({ ...x, id: i }));
}

function shuffled(items: Item[], seed: number) {
  const rnd = mulberry(seed);
  const a = [...items];
  for (let tries = 0; tries < 5; tries++) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.some((x, i) => x.id !== i)) break;
  }
  return a;
}

export function BuildMode() {
  const [seed, setSeed] = useState(() => Date.now());
  const ex = useMemo(() => EXERCISES[Math.floor(mulberry(seed)() * EXERCISES.length)], [seed]);
  return <Builder key={seed} ex={ex} seed={seed} onNext={() => setSeed(Date.now())} />;
}

function Builder({ ex, seed, onNext }: { ex: Exercise; seed: number; onNext: () => void }) {
  const items = useMemo(() => itemsFor(ex), [ex]);
  const pool = useMemo(() => shuffled(items, seed + 7), [items, seed]);
  const [seq, setSeq] = useState<Item[]>([]);
  const [checked, setChecked] = useState(false);
  const addXp = useGame((s) => s.addXp);
  const buildPerfect = useGame((s) => s.buildPerfect);
  const answer = useGame((s) => s.answer);

  const available = pool.filter((p) => !seq.some((s) => s.id === p.id));
  const correctCount = seq.filter((s, i) => s.id === i).length;

  const check = () => {
    setChecked(true);
    const perfect = correctCount === items.length;
    answer(perfect);
    if (perfect) {
      buildPerfect();
      addXp(30, 'Execução montada sem erros');
    } else if (correctCount > 0) addXp(correctCount * 2);
  };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= seq.length) return;
    const s = [...seq];
    [s[i], s[j]] = [s[j], s[i]];
    setSeq(s);
  };

  return (
    <div className="page build">
      <div className="quiz-top">
        <span className="quiz-level"><Puzzle size={15} /> Monte a execução</span>
        <button className="btn btn-ghost btn-sm" onClick={onNext}><Shuffle size={14} /> Outro exercício</button>
      </div>
      <header className="build-head">
        <h1 className="h-title">{ex.name}</h1>
        <p className="muted">Toque nas etapas na ordem em que devem acontecer — da preparação até o fim da repetição. Use as setas para ajustar.</p>
      </header>

      <div className="build-grid">
        <section className="build-col">
          <h3 className="h-sec">Etapas embaralhadas</h3>
          {available.length === 0 && !checked && <p className="muted small">Todas as etapas foram colocadas. Confira a ordem e clique em “Verificar”.</p>}
          <ul className="build-pool">
            {available.map((it) => (
              <li key={it.id}>
                <button className="build-card" onClick={() => !checked && setSeq([...seq, it])} disabled={checked}>
                  {it.text}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="build-col">
          <h3 className="h-sec">Sua sequência</h3>
          <ol className="build-seq">
            {Array.from({ length: items.length }, (_, i) => {
              const it = seq[i];
              if (!it) return <li key={`e${i}`} className="slot empty"><span className="slot-n">{i + 1}</span><span className="muted small">…</span></li>;
              const ok = checked && it.id === i;
              const bad = checked && it.id !== i;
              return (
                <li key={it.id} className={`slot ${ok ? 'ok' : ''} ${bad ? 'bad' : ''} ${it.kind}`}>
                  <span className="slot-n">{i + 1}</span>
                  <span className="slot-t">
                    {it.text}
                    {bad && <small>Posição correta: {it.id + 1}</small>}
                  </span>
                  {!checked ? (
                    <span className="slot-ctl">
                      <button onClick={() => move(i, -1)} aria-label="Subir"><ArrowUp size={14} /></button>
                      <button onClick={() => move(i, 1)} aria-label="Descer"><ArrowDown size={14} /></button>
                      <button onClick={() => setSeq(seq.filter((s) => s.id !== it.id))} aria-label="Remover"><Undo2 size={14} /></button>
                    </span>
                  ) : ok ? <CheckCircle2 size={18} className="ok" /> : <XCircle size={18} className="bad-ic" />}
                </li>
              );
            })}
          </ol>
          <div className="btn-row">
            {!checked ? (
              <>
                <button className="btn btn-primary" disabled={seq.length < items.length} onClick={check}>Verificar</button>
                <button className="btn btn-ghost" onClick={() => setSeq([])} disabled={!seq.length}><RotateCcw size={14} /> Limpar</button>
              </>
            ) : (
              <>
                <span className={`build-score ${correctCount === items.length ? 'perfect' : ''}`}>
                  {correctCount === items.length ? 'Sequência perfeita! +30 XP' : `${correctCount} de ${items.length} na posição certa`}
                </span>
                <button className="btn btn-primary" onClick={onNext}>Próximo exercício <ArrowRight size={16} /></button>
              </>
            )}
          </div>
        </section>
      </div>

      {checked && (
        <section className="build-review">
          <h3 className="h-sec">Confira na demonstração</h3>
          <div className="build-review-grid">
            <DemoPlayer ex={ex} compact />
            <div>
              <h4 className="h-sec">Ordem correta</h4>
              <ol className="steps">{items.map((it) => <li key={it.id}>{it.text}</li>)}</ol>
              <a className="link" href={hrefOf.ex(ex.id)}>Ficha completa <ArrowRight size={13} /></a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
