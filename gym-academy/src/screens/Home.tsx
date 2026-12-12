import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Atom, BookOpen, Brain, Compass, Map, Puzzle, ScanEye, ScanSearch, Trophy } from 'lucide-react';
import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises';
import { GROUPS } from '../data/groups';
import { MUSCLE_BY_ID } from '../data/muscles';
import { ExercisePlayer } from '../engine/player';
import { ExerciseStage } from '../three/ExerciseStage';
import { useGame } from '../app/store';
import { levelFromXp } from '../game/levels';
import { ACHIEVEMENTS } from '../game/achievements';
import { PlateBadge } from '../ui/Plate';
import { hrefOf } from '../app/route';
import { PHASE_LABEL } from '../ui/DemoPlayer';
import type { Phase } from '../engine/types';

const HERO = ['agachamento-livre', 'supino-reto', 'puxada-alta', 'stiff', 'desenvolvimento', 'rosca-scott'];

function HeroStage() {
  const [i, setI] = useState(0);
  const ex = EXERCISE_BY_ID[HERO[i]];
  const player = useMemo(() => new ExercisePlayer(EXERCISE_BY_ID[HERO[0]].anim), []);
  const [phase, setPhase] = useState<Phase>('transition');
  useEffect(() => {
    player.setAnim(ex.anim);
    let start = -1;
    return player.onUi((s) => {
      setPhase(s.segment.phase);
      if (start < 0) start = s.cycles;
      if (s.cycles - start >= 2) setI((x) => (x + 1) % HERO.length);
    });
  }, [player, ex]);
  return (
    <div className="hero-stage">
      <ExerciseStage ex={ex} player={player} opts={{ view: 'diag', autoRotate: true, locked: true, distanceScale: 1.3 }} background="#121418" />
      <a className="hero-tag" href={hrefOf.ex(ex.id)}>
        <span className={`ph-dot ph-${phase}`} />
        <span>
          <b>{ex.name}</b>
          <small>{PHASE_LABEL[phase]} · {ex.primary.map((m) => MUSCLE_BY_ID[m.muscle]?.short).join(', ')}</small>
        </span>
        <ArrowRight size={16} />
      </a>
    </div>
  );
}

export const MODES = [
  { href: '#biblioteca', icon: BookOpen, title: 'Aprender', desc: 'Demonstrações 3D com fases, respiração, músculos e ficha técnica.', tone: 'red' },
  { href: '#quiz', icon: Brain, title: 'Quiz', desc: 'Músculos, execução e biomecânica em 5 níveis de dificuldade.', tone: 'blue' },
  { href: '#erro', icon: ScanEye, title: 'Identifique o erro', desc: 'Observe a execução em 3D e descubra o que está errado.', tone: 'yellow' },
  { href: '#montar', icon: Puzzle, title: 'Monte a execução', desc: 'Coloque as etapas do exercício na ordem certa.', tone: 'green' },
  { href: '#desafio', icon: Compass, title: 'Desafio', desc: 'Situações reais da academia: escolha a melhor orientação.', tone: 'red' },
  { href: '#academia', icon: Map, title: 'Academia 3D', desc: 'Explore os aparelhos e descubra o que treinar em cada um.', tone: 'blue' },
  { href: '#atlas', icon: ScanSearch, title: 'Atlas muscular', desc: 'Origem, inserção e função de cada músculo.', tone: 'yellow' },
  { href: '#conceitos', icon: Atom, title: 'Biomecânica', desc: 'Planos, torque, curva de resistência e segurança — com gráficos interativos.', tone: 'green' },
] as const;

export function Home() {
  const s = useGame();
  const lv = levelFromXp(s.xp);
  const daily = useMemo(() => {
    const d = new Date();
    const n = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
    return EXERCISES[n % EXERCISES.length];
  }, []);
  const nextUp = EXERCISES.find((e) => !s.studied.includes(e.id));

  return (
    <div className="page home">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Jogo educativo de musculação</span>
          <h1 className="hero-title">Domine a técnica.<br /><em>Entenda a ciência.</em></h1>
          <p className="lead">
            Veja cada exercício em 3D, de qualquer ângulo e em câmera lenta. Descubra quais músculos trabalham e por quê, aprenda a corrigir erros
            e suba de nível testando o que aprendeu.
          </p>
          <div className="btn-row">
            <a className="btn btn-primary btn-lg" href={nextUp ? hrefOf.ex(nextUp.id) : '#biblioteca'}>
              {s.studied.length ? 'Continuar aprendendo' : 'Começar a aprender'} <ArrowRight size={18} />
            </a>
            <a className="btn btn-lg" href="#jogar">Jogar</a>
          </div>
          <p className="muted small">Conteúdo educativo. Não substitui a orientação de um profissional de Educação Física ou de saúde.</p>
        </div>
        <HeroStage />
      </section>

      <section className="home-row">
        <a className="player-card" href="#perfil">
          <PlateBadge level={lv.level} plate={lv.rank.plate} size={72} />
          <div className="pcard-body">
            <span className="eyebrow">Seu progresso</span>
            <h2>{lv.rank.title}</h2>
            <span className="xpbar xpbar-lg"><i style={{ width: `${Math.round(lv.ratio * 100)}%` }} /></span>
            <small>{lv.into} / {lv.need} XP para o nível {lv.level + 1}{lv.nextRank ? ` · próximo título: ${lv.nextRank.title}` : ''}</small>
            <div className="pcard-stats">
              <span><b>{s.studied.length}</b>/{EXERCISES.length} exercícios</span>
              <span><b>{s.faultsFound}</b> erros achados</span>
              <span><Trophy size={13} /> <b>{s.achievements.length}</b>/{ACHIEVEMENTS.length}</span>
            </div>
          </div>
        </a>
        <a className="daily-card" href={hrefOf.ex(daily.id)}>
          <span className="eyebrow">Exercício do dia</span>
          <h3>{daily.name}</h3>
          <p>{daily.summary}</p>
          <span className="link">Ver demonstração <ArrowRight size={14} /></span>
        </a>
      </section>

      <section>
        <h2 className="h-sub">Modos de jogo</h2>
        <div className="mode-grid">
          {MODES.map((m) => (
            <a key={m.href} href={m.href} className={`mode-card tone-${m.tone}`}>
              <span className="mode-ic"><m.icon size={22} /></span>
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
            </a>
          ))}
        </div>
      </section>

      <section>
        <h2 className="h-sub">Progresso por grupo muscular</h2>
        <div className="group-progress">
          {GROUPS.map((g) => {
            const items = EXERCISES.filter((e) => e.group === g.id);
            const done = items.filter((e) => s.studied.includes(e.id)).length;
            return (
              <a key={g.id} href={hrefOf.group(g.id)} className="gp">
                <span className="gp-name">{g.label}</span>
                <span className="gp-bar"><i style={{ width: `${(done / items.length) * 100}%` }} /></span>
                <span className="gp-n">{done}/{items.length}</span>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
