import { ArrowRight, Brain, Compass, Flame, Puzzle, ScanEye, Target } from 'lucide-react';
import { useGame } from '../app/store';
import { QUIZ_LEVELS } from '../game/questions';
import { CHALLENGES } from '../game/challenges';
import { EXERCISES } from '../data/exercises';

export function PlayHub() {
  const s = useGame();
  const quizPassed = QUIZ_LEVELS.filter((l) => (s.quizBest[l.level] ?? 0) >= 0.75).length;
  const faultTotal = EXERCISES.reduce((n, e) => n + (e.faults?.length ?? 0), 0);
  const acc = s.answered ? Math.round((s.correct / s.answered) * 100) : 0;
  const modes = [
    { href: '#quiz', icon: Brain, tone: 'blue', title: 'Quiz', desc: '5 níveis, de fundamentos a ciência do treino. Perguntas novas a cada rodada.', stat: `${quizPassed}/5 níveis aprovados` },
    { href: '#erro', icon: ScanEye, tone: 'yellow', title: 'Identifique o erro', desc: 'A demonstração 3D esconde um erro técnico (ou não!). Descubra qual.', stat: `${s.faultsSeen.length}/${faultTotal} erros diferentes achados` },
    { href: '#montar', icon: Puzzle, tone: 'green', title: 'Monte a execução', desc: 'Ordene a preparação e as etapas do movimento.', stat: `${s.builds} montagens perfeitas` },
    { href: '#desafio', icon: Compass, tone: 'red', title: 'Desafio', desc: 'Situações reais da academia com níveis básico, intermediário e avançado.', stat: `${s.challenges.length}/${CHALLENGES.length} desafios resolvidos` },
  ] as const;
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Jogar</span>
          <h1 className="h-title">Teste o que você aprendeu</h1>
          <p className="lead">Cada acerto rende XP. Suba de nível, desbloqueie conquistas e mantenha a sequência de acertos.</p>
        </div>
        <div className="hub-stats">
          <span><Target size={16} /> <b>{acc}%</b> de acertos</span>
          <span><Flame size={16} /> Melhor sequência: <b>{s.bestStreak}</b></span>
        </div>
      </header>
      <div className="hub-grid">
        {modes.map((m) => (
          <a key={m.href} href={m.href} className={`hub-card tone-${m.tone}`}>
            <span className="mode-ic"><m.icon size={26} /></span>
            <div>
              <h2>{m.title}</h2>
              <p>{m.desc}</p>
              <small>{m.stat}</small>
            </div>
            <ArrowRight size={20} className="hub-go" />
          </a>
        ))}
      </div>
    </div>
  );
}
