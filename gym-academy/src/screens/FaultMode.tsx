import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Flame, RotateCcw, ScanEye, Trophy, XCircle } from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import type { Exercise, FaultDef } from '../data/types';
import { modifyAnim } from '../engine/anim';
import { mulberry } from '../game/questions';
import { DemoPlayer } from '../ui/DemoPlayer';
import { useGame } from '../app/store';
import { hrefOf } from '../app/route';

const ROUND = 6;
const OK_LABEL = 'Nenhum erro: execução correta';

interface Case {
  ex: Exercise;
  fault: FaultDef | null; // null = execução correta
  options: string[];
  answer: number;
}

function shuffle<T>(a: T[], rnd: () => number) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function buildCases(seed: number): Case[] {
  const rnd = mulberry(seed);
  const pool = EXERCISES.flatMap((ex) => (ex.faults ?? []).map((f) => ({ ex, f })));
  const picks = shuffle(pool, rnd);
  const out: Case[] = [];
  const usedEx = new Set<string>();
  for (const { ex, f } of picks) {
    if (out.length >= ROUND) break;
    if (usedEx.has(ex.id)) continue;
    usedEx.add(ex.id);
    // ~1 em cada 5 rodadas mostra a execução correta (para não "chutar" sempre um erro)
    const clean = out.length > 0 && rnd() < 0.2;
    const uniq = (xs: string[], not: string[]) => [...new Set(xs)].filter((x) => !not.some((n) => n.toLowerCase() === x.toLowerCase()));
    const otherFaults = (ex.faults ?? []).filter((x) => x.id !== f.id).map((x) => x.title);
    if (clean) {
      const wrong = uniq(shuffle([f.title, ...otherFaults, ...f.distractors], rnd), [OK_LABEL]).slice(0, 3);
      const options = shuffle([OK_LABEL, ...wrong], rnd);
      out.push({ ex, fault: null, options, answer: options.indexOf(OK_LABEL) });
    } else {
      const wrong = uniq(shuffle([...otherFaults, ...f.distractors], rnd), [f.title, OK_LABEL]).slice(0, 2);
      const options = shuffle([f.title, ...wrong], rnd);
      options.push(OK_LABEL);
      out.push({ ex, fault: f, options, answer: options.indexOf(f.title) });
    }
  }
  return out;
}

export function FaultMode() {
  const [seed, setSeed] = useState(() => Date.now());
  return <FaultRound key={seed} seed={seed} onRestart={() => setSeed(Date.now())} />;
}

function FaultRound({ seed, onRestart }: { seed: number; onRestart: () => void }) {
  const cases = useMemo(() => buildCases(seed), [seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const answer = useGame((s) => s.answer);
  const addXp = useGame((s) => s.addXp);
  const faultFound = useGame((s) => s.faultFound);
  const streak = useGame((s) => s.streak);
  const c = cases[i];
  const anim = useMemo(() => (c?.fault ? modifyAnim(c.ex.anim, c.fault.keys, c.fault.segs) : c?.ex.anim), [c]);

  if (done) {
    return (
      <div className="page narrow">
        <div className={`result-card ${score >= ROUND - 1 ? 'pass' : ''}`}>
          <Trophy size={40} />
          <span className="eyebrow">Identifique o erro</span>
          <h1 className="h-title">{score === ROUND ? 'Olho de treinador!' : score >= ROUND / 2 ? 'Bom olho!' : 'Continue praticando'}</h1>
          <p className="big-score"><b>{score}</b>/{ROUND} acertos</p>
          <p className="muted">Dica: estude os erros comuns na aba “Erros” de cada exercício — lá você pode ver cada erro em 3D ao lado da execução correta.</p>
          <div className="btn-row center">
            <button className="btn btn-primary" onClick={onRestart}><RotateCcw size={16} /> Nova rodada</button>
            <a className="btn" href="#jogar">Outros modos</a>
          </div>
        </div>
      </div>
    );
  }

  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === c.answer;
    answer(ok);
    if (ok) {
      setScore((s) => s + 1);
      addXp(25);
      if (c.fault) faultFound(`${c.ex.id}:${c.fault.id}`);
    }
  };
  const next = () => {
    if (i + 1 >= cases.length) setDone(true);
    else {
      setI(i + 1);
      setPicked(null);
    }
  };

  return (
    <div className="page fault-mode">
      <div className="quiz-top">
        <span className="quiz-level"><ScanEye size={15} /> Identifique o erro · caso {i + 1} de {cases.length}</span>
        <span className={`streak ${streak >= 3 ? 'hot' : ''}`}><Flame size={15} /> {streak}</span>
      </div>
      <div className="fault-grid">
        <section>
          <DemoPlayer
            key={`${c.ex.id}-${i}`}
            ex={c.ex}
            anim={anim}
            ghost={picked !== null && c.fault ? c.ex.anim : null}
            ghostLabel="Comparar com a correta"
            quiz
          />
        </section>
        <section className="fault-side">
          <span className="eyebrow">Exercício</span>
          <h1 className="h-title fault-title">{c.ex.name}</h1>
          <p className="muted">Observe a execução. Gire a câmera, use a câmera lenta e avance posição por posição. O que está errado?</p>
          <div className="q-options">
            {c.options.map((o, k) => {
              const state = picked === null ? '' : k === c.answer ? 'right' : k === picked ? 'wrong' : 'dim';
              return (
                <button key={k} className={`q-opt ${state}`} onClick={() => choose(k)} disabled={picked !== null}>
                  <span className="q-letter">{'ABCD'[k]}</span>
                  <span>{o}</span>
                  {state === 'right' && <CheckCircle2 size={18} />}
                  {state === 'wrong' && <XCircle size={18} />}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className={`q-explain ${picked === c.answer ? 'ok' : 'no'}`}>
              <b>{picked === c.answer ? 'Correto! +25 XP' : 'Não foi dessa vez.'}</b>
              {c.fault ? (
                <>
                  <p><b>{c.fault.title}.</b> {c.fault.description}</p>
                  <p><b>Por que é um problema:</b> {c.fault.why}</p>
                  <p className="fix"><b>Como corrigir:</b> {c.fault.fix}</p>
                  <p className="muted small">Ative “Comparar com a correta” para ver a execução certa sobreposta (em verde).</p>
                </>
              ) : (
                <p>Esta execução estava correta. Nem toda demonstração tem um erro — observar com calma evita “achar” problemas que não existem.</p>
              )}
              <div className="q-links">
                <a className="link" href={hrefOf.ex(c.ex.id)} target="_blank" rel="noreferrer">Ficha completa do exercício</a>
              </div>
              <button className="btn btn-primary" onClick={next}>
                {i + 1 >= cases.length ? 'Ver resultado' : 'Próximo caso'} <ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
