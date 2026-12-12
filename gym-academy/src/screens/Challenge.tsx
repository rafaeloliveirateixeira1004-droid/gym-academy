import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { CHALLENGES, type ChallengeDef } from '../game/challenges';
import { mulberry } from '../game/questions';
import { REF_BY_ID } from '../data/references';
import { EXERCISE_BY_ID } from '../data/exercises';
import { DemoPlayer } from '../ui/DemoPlayer';
import { BodyMap } from '../ui/BodyMap';
import { useGame } from '../app/store';
import { hrefOf } from '../app/route';
import { rolesFor } from './Library';

const TIER = ['', 'Básico', 'Intermediário', 'Avançado'];

function pickRound(seed: number) {
  const rnd = mulberry(seed);
  const sh = <T,>(a: T[]) => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const round: { c: ChallengeDef; order: number[] }[] = [];
  for (const t of [1, 2, 3] as const) {
    for (const c of sh(CHALLENGES.filter((x) => x.tier === t)).slice(0, 2)) {
      round.push({ c, order: sh(c.options.map((_, i) => i)) });
    }
  }
  return round;
}

export function Challenge() {
  const [seed, setSeed] = useState(() => Date.now());
  return <ChallengeRound key={seed} seed={seed} onRestart={() => setSeed(Date.now())} />;
}

function ChallengeRound({ seed, onRestart }: { seed: number; onRestart: () => void }) {
  const round = useMemo(() => pickRound(seed), [seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const answer = useGame((s) => s.answer);
  const addXp = useGame((s) => s.addXp);
  const solved = useGame((s) => s.challengeSolved);

  if (done) {
    return (
      <div className="page narrow">
        <div className={`result-card ${score >= 5 ? 'pass' : ''}`}>
          <Trophy size={40} />
          <span className="eyebrow">Desafio</span>
          <h1 className="h-title">{score === round.length ? 'Treinador de bolso!' : score >= 4 ? 'Ótimas escolhas!' : 'Bom treino de raciocínio'}</h1>
          <p className="big-score"><b>{score}</b>/{round.length} melhores escolhas</p>
          <p className="muted">Situações reais raramente têm resposta única. Na dúvida, segurança, progressão gradual e orientação profissional vêm primeiro.</p>
          <div className="btn-row center">
            <button className="btn btn-primary" onClick={onRestart}><RotateCcw size={16} /> Novos desafios</button>
            <a className="btn" href="#jogar">Outros modos</a>
          </div>
        </div>
      </div>
    );
  }

  const { c, order } = round[i];
  const ex = c.exId ? EXERCISE_BY_ID[c.exId] : null;
  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = !!c.options[k].ok;
    answer(ok);
    if (ok) {
      setScore((s) => s + 1);
      addXp(10 + c.tier * 5);
      solved(c.id);
    }
  };

  return (
    <div className="page challenge">
      <div className="quiz-top">
        <span className="quiz-level"><Compass size={15} /> Desafio {i + 1} de {round.length}</span>
        <span className={`tier tier-${c.tier}`}>{TIER[c.tier]}</span>
      </div>
      <div className="q-progress">{round.map((_, k) => <i key={k} className={k < i ? 'done' : k === i ? 'cur' : ''} />)}</div>
      <div className="challenge-grid">
        <section className="q-card">
          <span className="q-topic">{c.title}</span>
          <h2 className="q-prompt">{c.situation}</h2>
          <p className="muted small">Qual é a melhor orientação?</p>
          <div className="q-options">
            {order.map((k, pos) => {
              const o = c.options[k];
              const state = picked === null ? '' : o.ok ? 'right' : k === picked ? 'wrong' : 'dim';
              return (
                <div key={k} className="ch-opt">
                  <button className={`q-opt ${state}`} onClick={() => choose(k)} disabled={picked !== null}>
                    <span className="q-letter">{'ABCD'[pos]}</span>
                    <span>{o.text}</span>
                    {state === 'right' && <CheckCircle2 size={18} />}
                    {state === 'wrong' && <XCircle size={18} />}
                  </button>
                  {picked !== null && (state === 'right' || state === 'wrong') && <p className={`ch-note ${state}`}>{o.note}</p>}
                </div>
              );
            })}
          </div>
          {picked !== null && (
            <div className={`q-explain ${c.options[picked].ok ? 'ok' : 'no'}`}>
              <b>{c.options[picked].ok ? `Boa escolha! +${10 + c.tier * 5} XP` : 'Há uma opção melhor.'}</b>
              <p>{c.explain}</p>
              {c.refs && (
                <div className="q-links">
                  {c.refs.map((r) => REF_BY_ID[r] && <span key={r} className="muted small">Fonte: {REF_BY_ID[r].cite}</span>)}
                </div>
              )}
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (i + 1 >= round.length) setDone(true);
                  else {
                    setI(i + 1);
                    setPicked(null);
                  }
                }}
              >
                {i + 1 >= round.length ? 'Ver resultado' : 'Próximo desafio'} <ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>
        <aside className="challenge-side">
          {ex ? (
            <>
              <DemoPlayer key={ex.id} ex={ex} compact />
              <a className="link" href={hrefOf.ex(ex.id)} target="_blank" rel="noreferrer">{ex.name}: ficha completa <ArrowRight size={13} /></a>
            </>
          ) : (
            <div className="ch-illus">
              <BodyMap roles={ex ? rolesFor(ex) : {}} />
              <p className="muted small">Situação geral, sem um exercício específico.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
