import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Brain, CheckCircle2, Flame, Lock, RotateCcw, Trophy, XCircle, ExternalLink } from 'lucide-react';
import { buildRound, QUIZ_LEVELS, type Question } from '../game/questions';
import { REF_BY_ID } from '../data/references';
import { EXERCISE_BY_ID } from '../data/exercises';
import { useGame } from '../app/store';
import { hrefOf } from '../app/route';

type Lv = 1 | 2 | 3 | 4 | 5;
const PASS = 0.75;
const LETTERS = ['A', 'B', 'C', 'D'];

export function Quiz() {
  const [level, setLevel] = useState<Lv | null>(null);
  const [seed, setSeed] = useState(() => Date.now());
  if (level === null) return <LevelSelect onPick={(l) => { setLevel(l); setSeed(Date.now()); }} />;
  return (
    <Round
      key={`${level}-${seed}`}
      level={level}
      seed={seed}
      onExit={() => setLevel(null)}
      onRetry={() => setSeed(Date.now())}
      onNext={() => { setLevel((Math.min(5, level + 1)) as Lv); setSeed(Date.now()); }}
    />
  );
}

function LevelSelect({ onPick }: { onPick: (l: Lv) => void }) {
  const best = useGame((s) => s.quizBest);
  return (
    <div className="page narrow">
      <header className="page-head">
        <div>
          <span className="eyebrow">Modo quiz</span>
          <h1 className="h-title">Quiz de musculação</h1>
          <p className="lead">Rodadas de 8 perguntas. Acerte pelo menos 6 para liberar o próximo nível. Cada resposta vem com a explicação e, quando houver, a fonte.</p>
        </div>
      </header>
      <div className="level-list">
        {QUIZ_LEVELS.map((l) => {
          const unlocked = l.level === 1 || (best[l.level - 1] ?? 0) >= PASS;
          const b = best[l.level];
          return (
            <button key={l.level} className={`level-card ${unlocked ? '' : 'locked'}`} disabled={!unlocked} onClick={() => onPick(l.level as Lv)}>
              <span className="lv-num">{l.level}</span>
              <span className="lv-body">
                <b>{l.title}</b>
                <small>{l.desc}</small>
              </span>
              <span className="lv-state">
                {!unlocked ? (
                  <><Lock size={16} /> Acerte 75% no nível {l.level - 1}</>
                ) : b !== undefined ? (
                  <>{b >= PASS ? <CheckCircle2 size={16} className="ok" /> : null} Melhor: {Math.round(b * 100)}%</>
                ) : (
                  <>Jogar <ArrowRight size={16} /></>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Round({ level, seed, onExit, onRetry, onNext }: { level: Lv; seed: number; onExit: () => void; onRetry: () => void; onNext: () => void }) {
  const qs = useMemo(() => buildRound(level, 8, seed), [level, seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [xp, setXp] = useState(0);
  const [done, setDone] = useState(false);
  const streak = useGame((s) => s.streak);
  const answer = useGame((s) => s.answer);
  const addXp = useGame((s) => s.addXp);
  const quizResult = useGame((s) => s.quizResult);
  const q = qs[i];

  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === q.answer;
    answer(ok);
    if (ok) {
      const gain = 5 + level * 3;
      setScore((s) => s + 1);
      setXp((x) => x + gain);
      addXp(gain);
    }
  };
  const next = () => {
    if (i + 1 >= qs.length) {
      const ratio = score / qs.length;
      quizResult(level, ratio);
      if (ratio === 1) {
        addXp(30, 'Rodada perfeita!');
        setXp((x) => x + 30);
      }
      setDone(true);
    } else {
      setI(i + 1);
      setPicked(null);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done) return;
      const k = ['1', '2', '3', '4', 'a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
      if (k >= 0 && picked === null) choose(k % 4);
      else if ((e.key === 'Enter' || e.key === 'ArrowRight') && picked !== null) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const meta = QUIZ_LEVELS[level - 1];
  if (done) {
    const ratio = score / qs.length;
    const pass = ratio >= PASS;
    return (
      <div className="page narrow">
        <div className={`result-card ${pass ? 'pass' : 'fail'}`}>
          <Trophy size={40} />
          <span className="eyebrow">Nível {level} · {meta.title}</span>
          <h1 className="h-title">{ratio === 1 ? 'Gabaritou!' : pass ? 'Aprovado!' : 'Quase lá'}</h1>
          <p className="big-score"><b>{score}</b>/{qs.length} acertos · +{xp} XP</p>
          <p className="muted">{pass ? (level < 5 ? `Nível ${level + 1} liberado.` : 'Você completou todos os níveis!') : 'Revise as explicações e tente de novo: as perguntas mudam a cada rodada.'}</p>
          <div className="btn-row center">
            <button className="btn" onClick={onRetry}><RotateCcw size={16} /> Jogar de novo</button>
            {pass && level < 5 && <button className="btn btn-primary" onClick={onNext}>Próximo nível <ArrowRight size={16} /></button>}
            <button className="btn btn-ghost" onClick={onExit}>Escolher nível</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page narrow quiz">
      <div className="quiz-top">
        <button className="btn btn-ghost btn-sm" onClick={onExit}>← Níveis</button>
        <span className="quiz-level"><Brain size={15} /> Nível {level} · {meta.title}</span>
        <span className={`streak ${streak >= 3 ? 'hot' : ''}`}><Flame size={15} /> {streak}</span>
      </div>
      <div className="q-progress" aria-label={`Pergunta ${i + 1} de ${qs.length}`}>
        {qs.map((_, k) => <i key={k} className={k < i ? 'done' : k === i ? 'cur' : ''} />)}
      </div>
      <QuestionCard q={q} picked={picked} onPick={choose} />
      {picked !== null && (
        <div className="q-actions">
          <button className="btn btn-primary btn-lg" onClick={next} autoFocus>
            {i + 1 >= qs.length ? 'Ver resultado' : 'Próxima'} <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

export function QuestionCard({ q, picked, onPick, topic = true }: { q: Question; picked: number | null; onPick: (k: number) => void; topic?: boolean }) {
  const ref = q.ref ? REF_BY_ID[q.ref] : null;
  const ex = q.exId ? EXERCISE_BY_ID[q.exId] : null;
  return (
    <article className="q-card">
      {topic && <span className="q-topic">{q.topic}</span>}
      <h2 className="q-prompt">{q.prompt}</h2>
      <div className="q-options" role="list">
        {q.options.map((o, k) => {
          const state = picked === null ? '' : k === q.answer ? 'right' : k === picked ? 'wrong' : 'dim';
          return (
            <button key={k} role="listitem" className={`q-opt ${state}`} onClick={() => onPick(k)} disabled={picked !== null}>
              <span className="q-letter">{LETTERS[k]}</span>
              <span>{o}</span>
              {state === 'right' && <CheckCircle2 size={18} />}
              {state === 'wrong' && <XCircle size={18} />}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className={`q-explain ${picked === q.answer ? 'ok' : 'no'}`}>
          <b>{picked === q.answer ? 'Correto!' : 'Não foi dessa vez.'}</b>
          <p>{q.explain}</p>
          <div className="q-links">
            {ref && <span className="muted small">Fonte: {ref.cite} — {ref.source}</span>}
            {ex && (
              <a className="link" href={hrefOf.ex(ex.id)} target="_blank" rel="noreferrer">
                Ver “{ex.name}” em 3D <ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
