import { useState } from 'react';
import {
  Atom, Award, BookOpen, Camera, Compass, Crown, Eye, Flame, Layers, Library, Lock, Map, Play, Puzzle, ScanSearch, Search, Snail, Star, Trophy, Trash2,
} from 'lucide-react';
import { useGame } from '../app/store';
import { ACHIEVEMENTS, type Achievement } from '../game/achievements';
import { levelFromXp, RANKS, xpForLevel } from '../game/levels';
import { EXERCISES } from '../data/exercises';
import { MUSCLES } from '../data/muscles';
import { PlateBadge } from '../ui/Plate';
import { LESSONS } from './Concepts';
import { STATIONS } from '../game/stations';

const ICONS: Record<Achievement['icon'], typeof Award> = {
  play: Play, book: BookOpen, library: Library, layers: Layers, eye: Eye, search: Search, star: Star, crown: Crown, puzzle: Puzzle,
  compass: Compass, scan: ScanSearch, atom: Atom, map: Map, flame: Flame, snail: Snail, camera: Camera, trophy: Trophy,
};

export function Profile() {
  const s = useGame();
  const lv = levelFromXp(s.xp);
  const [confirm, setConfirm] = useState(false);
  const stats = [
    { label: 'Exercícios estudados', v: `${s.studied.length}/${EXERCISES.length}` },
    { label: 'Lições concluídas', v: `${s.lessons.length}/${LESSONS.length}` },
    { label: 'Músculos explorados', v: `${s.musclesSeen.length}/${MUSCLES.length}` },
    { label: 'Erros identificados', v: s.faultsFound },
    { label: 'Montagens perfeitas', v: s.builds },
    { label: 'Desafios resolvidos', v: s.challenges.length },
    { label: 'Estações visitadas', v: `${s.stations.length}/${STATIONS.length}` },
    { label: 'Taxa de acertos', v: s.answered ? `${Math.round((s.correct / s.answered) * 100)}%` : '—' },
    { label: 'Melhor sequência', v: s.bestStreak },
  ];
  return (
    <div className="page profile">
      <section className="profile-head">
        <PlateBadge level={lv.level} plate={lv.rank.plate} size={110} />
        <div className="ph-body">
          <span className="eyebrow">Seu perfil</span>
          <h1 className="h-title">{lv.rank.title}</h1>
          <span className="xpbar xpbar-lg"><i style={{ width: `${Math.round(lv.ratio * 100)}%` }} /></span>
          <p className="muted">{s.xp} XP no total · faltam {lv.need - lv.into} XP para o nível {lv.level + 1}</p>
        </div>
      </section>

      <section>
        <h2 className="h-sub">Estatísticas</h2>
        <div className="stat-grid">
          {stats.map((x) => (
            <div key={x.label} className="stat"><b>{x.v}</b><span>{x.label}</span></div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="h-sub">Conquistas <small className="muted">{s.achievements.length}/{ACHIEVEMENTS.length}</small></h2>
        <div className="ach-grid">
          {ACHIEVEMENTS.map((a) => {
            const got = s.achievements.includes(a.id);
            const Ic = ICONS[a.icon];
            return (
              <div key={a.id} className={`ach ${got ? 'got' : ''}`}>
                <span className="ach-ic">{got ? <Ic size={22} /> : <Lock size={18} />}</span>
                <div>
                  <b>{a.title}</b>
                  <small>{a.desc}</small>
                </div>
                {a.xp > 0 && <span className="ach-xp">+{a.xp}</span>}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="h-sub">Títulos</h2>
        <ol className="rank-list">
          {RANKS.map((r) => (
            <li key={r.title} className={lv.level >= r.minLevel ? 'got' : ''}>
              <PlateBadge level={r.minLevel} plate={r.plate} size={40} />
              <span><b>{r.title}</b><small>Nível {r.minLevel} · {xpForLevel(r.minLevel)} XP</small></span>
            </li>
          ))}
        </ol>
      </section>

      <section className="danger">
        <h2 className="h-sub">Dados</h2>
        <p className="muted small">Seu progresso fica salvo somente neste navegador. Limpar os dados do navegador também apaga o progresso.</p>
        {!confirm ? (
          <button className="btn" onClick={() => setConfirm(true)}><Trash2 size={15} /> Recomeçar do zero</button>
        ) : (
          <div className="btn-row">
            <span>Apagar todo o progresso?</span>
            <button className="btn btn-primary" onClick={() => { s.reset(); setConfirm(false); }}>Sim, apagar</button>
            <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Cancelar</button>
          </div>
        )}
      </section>
    </div>
  );
}
