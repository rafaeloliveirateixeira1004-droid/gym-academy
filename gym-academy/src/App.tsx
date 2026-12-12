import { Suspense, lazy } from 'react';
import { BookOpen, Gamepad2, Home as HomeIcon, Map, ScanSearch, Atom, UserRound } from 'lucide-react';
import { useRoute, type Route } from './app/route';
import { useGame } from './app/store';
import { levelFromXp } from './game/levels';
import { PlateBadge } from './ui/Plate';
import { Toasts } from './ui/Toasts';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { Home } from './screens/Home';
import { Library } from './screens/Library';
import { ExerciseView } from './screens/ExerciseView';

const Atlas = lazy(() => import('./screens/Atlas').then((m) => ({ default: m.Atlas })));
const Concepts = lazy(() => import('./screens/Concepts').then((m) => ({ default: m.Concepts })));
const Quiz = lazy(() => import('./screens/Quiz').then((m) => ({ default: m.Quiz })));
const FaultMode = lazy(() => import('./screens/FaultMode').then((m) => ({ default: m.FaultMode })));
const BuildMode = lazy(() => import('./screens/BuildMode').then((m) => ({ default: m.BuildMode })));
const Challenge = lazy(() => import('./screens/Challenge').then((m) => ({ default: m.Challenge })));
const PlayHub = lazy(() => import('./screens/PlayHub').then((m) => ({ default: m.PlayHub })));
const GymSim = lazy(() => import('./screens/GymSim').then((m) => ({ default: m.GymSim })));
const Profile = lazy(() => import('./screens/Profile').then((m) => ({ default: m.Profile })));

const NAV: { name: Route['name']; href: string; label: string; icon: typeof HomeIcon; match?: Route['name'][] }[] = [
  { name: 'inicio', href: '#inicio', label: 'Início', icon: HomeIcon },
  { name: 'biblioteca', href: '#biblioteca', label: 'Biblioteca', icon: BookOpen, match: ['exercicio'] },
  { name: 'atlas', href: '#atlas', label: 'Atlas', icon: ScanSearch },
  { name: 'conceitos', href: '#conceitos', label: 'Biomecânica', icon: Atom },
  { name: 'jogar', href: '#jogar', label: 'Jogar', icon: Gamepad2, match: ['quiz', 'erro', 'montar', 'desafio'] },
  { name: 'academia', href: '#academia', label: 'Academia 3D', icon: Map },
];

function isActive(n: (typeof NAV)[number], r: Route) {
  return r.name === n.name || (n.match ?? []).includes(r.name);
}

function TopBar({ route }: { route: Route }) {
  const xp = useGame((s) => s.xp);
  const lv = levelFromXp(xp);
  return (
    <header className="topbar">
      <a href="#inicio" className="brand" aria-label="Gym Academy — início">
        <svg viewBox="0 0 40 24" className="brand-mark" aria-hidden>
          <rect x="1" y="4" width="5" height="16" rx="1.5" fill="#d8322a" />
          <rect x="7" y="7" width="4" height="10" rx="1.2" fill="#2c67d6" />
          <rect x="11" y="10.6" width="18" height="2.8" rx="1" fill="#c9ccd1" />
          <rect x="29" y="7" width="4" height="10" rx="1.2" fill="#2c67d6" />
          <rect x="34" y="4" width="5" height="16" rx="1.5" fill="#d8322a" />
        </svg>
        <span>GYM<b>ACADEMY</b></span>
      </a>
      <nav className="topnav" aria-label="Principal">
        {NAV.map((n) => (
          <a key={n.name} href={n.href} className={isActive(n, route) ? 'on' : ''}>
            <n.icon size={16} />
            <span>{n.label}</span>
          </a>
        ))}
      </nav>
      <a href="#perfil" className={`player-chip ${route.name === 'perfil' ? 'on' : ''}`} aria-label="Seu perfil">
        <PlateBadge level={lv.level} plate={lv.rank.plate} size={34} />
        <span className="pc-text">
          <b>{lv.rank.title}</b>
          <span className="xpbar"><i style={{ width: `${Math.round(lv.ratio * 100)}%` }} /></span>
          <small>{lv.into}/{lv.need} XP</small>
        </span>
      </a>
    </header>
  );
}

function BottomNav({ route }: { route: Route }) {
  const items = [NAV[0], NAV[1], NAV[4], NAV[5]];
  return (
    <nav className="bottomnav" aria-label="Navegação">
      {items.map((n) => (
        <a key={n.name} href={n.href} className={isActive(n, route) ? 'on' : ''}>
          <n.icon size={20} />
          <span>{n.label === 'Academia 3D' ? 'Academia' : n.label}</span>
        </a>
      ))}
      <a href="#perfil" className={route.name === 'perfil' ? 'on' : ''}>
        <UserRound size={20} />
        <span>Perfil</span>
      </a>
    </nav>
  );
}

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'inicio': return <Home />;
    case 'biblioteca': return <Library group={route.group} />;
    case 'exercicio': return <ExerciseView id={route.id} />;
    case 'atlas': return <Atlas muscle={route.muscle} />;
    case 'conceitos': return <Concepts lesson={route.lesson} />;
    case 'quiz': return <Quiz />;
    case 'erro': return <FaultMode />;
    case 'montar': return <BuildMode />;
    case 'desafio': return <Challenge />;
    case 'jogar': return <PlayHub />;
    case 'academia': return <GymSim />;
    case 'perfil': return <Profile />;
  }
}

export function App() {
  const route = useRoute();
  return (
    <div className={`app route-${route.name}`}>
      <button className="skip" onClick={() => document.getElementById('main')?.focus()}>Pular para o conteúdo</button>
      <TopBar route={route} />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="loading"><span className="spinner" /> Carregando…</div>}>
          <ErrorBoundary resetKey={JSON.stringify(route)}>
            <Screen route={route} />
          </ErrorBoundary>
        </Suspense>
      </main>
      <BottomNav route={route} />
      <Toasts />
    </div>
  );
}
