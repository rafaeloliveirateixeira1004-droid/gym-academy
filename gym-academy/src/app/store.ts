import { create } from 'zustand';
import { ACHIEVEMENTS, type AchievementId } from '../game/achievements';
import { levelFromXp } from '../game/levels';

/**
 * Progresso do jogador. Fica salvo no próprio navegador (localStorage).
 * O acesso é protegido por try/catch: em contextos sem armazenamento, o jogo continua funcionando
 * (só não guarda o progresso entre visitas). Um adaptador para nuvem (ex.: Supabase) pode
 * substituir `storage` sem mudar o resto do código.
 */
const KEY = 'gym-academy:v1';

export interface Progress {
  xp: number;
  studied: string[]; // exercícios cuja demonstração completa foi assistida
  bioRead: string[]; // exercícios com a aba de biomecânica lida
  musclesSeen: string[];
  lessons: string[]; // lições de biomecânica concluídas
  quizBest: Record<number, number>; // melhor acerto (0..1) por nível
  faultsFound: number;
  faultsSeen: string[]; // ids exId:faultId identificados corretamente
  builds: number; // montagens perfeitas
  challenges: string[]; // desafios resolvidos corretamente
  stations: string[]; // estações visitadas na academia 3D
  streak: number;
  bestStreak: number;
  usedSlowMo: boolean;
  viewsUsed: string[];
  achievements: AchievementId[];
  answered: number;
  correct: number;
}

const EMPTY: Progress = {
  xp: 0, studied: [], bioRead: [], musclesSeen: [], lessons: [], quizBest: {}, faultsFound: 0, faultsSeen: [], builds: 0,
  challenges: [], stations: [], streak: 0, bestStreak: 0, usedSlowMo: false, viewsUsed: [], achievements: [], answered: 0, correct: 0,
};

export const storage = {
  load(): Progress | null {
    try {
      const raw = window.localStorage.getItem(KEY);
      return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Progress>) } : null;
    } catch {
      return null;
    }
  },
  save(p: Progress) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* armazenamento indisponível: segue sem salvar */
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* ignora */
    }
  },
};

export interface Toast {
  id: number;
  kind: 'xp' | 'achievement' | 'level';
  title: string;
  detail?: string;
}

interface State extends Progress {
  toasts: Toast[];
  addXp: (amount: number, reason?: string) => void;
  markStudied: (exId: string) => void;
  markBio: (exId: string) => void;
  markMuscle: (id: string) => void;
  markLesson: (id: string) => void;
  markStation: (id: string) => void;
  markView: (v: string) => void;
  markSlowMo: () => void;
  answer: (correct: boolean) => void;
  quizResult: (level: number, ratio: number) => void;
  faultFound: (key: string) => void;
  buildPerfect: () => void;
  challengeSolved: (id: string) => void;
  dismissToast: (id: number) => void;
  reset: () => void;
}

let toastId = 1;

export const useGame = create<State>((set, get) => {
  const initial = storage.load() ?? EMPTY;

  /** aplica uma alteração, verifica conquistas e salva */
  const commit = (patch: Partial<Progress>, toasts: Toast[] = []) => {
    const before = get();
    const next = { ...pick(before), ...patch };
    const lvBefore = levelFromXp(before.xp).level;
    const newToasts = [...toasts];
    // conquistas
    for (const a of ACHIEVEMENTS) {
      if (next.achievements.includes(a.id)) continue;
      if (a.test(next)) {
        next.achievements = [...next.achievements, a.id];
        next.xp += a.xp;
        newToasts.push({ id: toastId++, kind: 'achievement', title: a.title, detail: `${a.desc} · +${a.xp} XP` });
      }
    }
    const lvAfter = levelFromXp(next.xp);
    if (lvAfter.level > lvBefore) {
      newToasts.push({ id: toastId++, kind: 'level', title: `Nível ${lvAfter.level}`, detail: lvAfter.rank.title });
    }
    storage.save(next);
    set({ ...next, toasts: [...get().toasts, ...newToasts].slice(-4) });
  };

  const addUnique = (list: string[], v: string) => (list.includes(v) ? list : [...list, v]);

  return {
    ...initial,
    toasts: [],
    addXp: (amount, reason) =>
      commit({ xp: get().xp + amount }, reason ? [{ id: toastId++, kind: 'xp', title: `+${amount} XP`, detail: reason }] : []),
    markStudied: (exId) => {
      if (get().studied.includes(exId)) return;
      commit({ studied: [...get().studied, exId], xp: get().xp + 20 }, [{ id: toastId++, kind: 'xp', title: '+20 XP', detail: 'Demonstração estudada' }]);
    },
    markBio: (exId) => {
      if (get().bioRead.includes(exId)) return;
      commit({ bioRead: [...get().bioRead, exId], xp: get().xp + 10 });
    },
    markMuscle: (id) => {
      if (get().musclesSeen.includes(id)) return;
      commit({ musclesSeen: [...get().musclesSeen, id], xp: get().xp + 3 });
    },
    markLesson: (id) => {
      if (get().lessons.includes(id)) return;
      commit({ lessons: [...get().lessons, id], xp: get().xp + 30 }, [{ id: toastId++, kind: 'xp', title: '+30 XP', detail: 'Lição concluída' }]);
    },
    markStation: (id) => {
      if (get().stations.includes(id)) return;
      commit({ stations: [...get().stations, id], xp: get().xp + 5 });
    },
    markView: (v) => {
      if (get().viewsUsed.includes(v)) return;
      commit({ viewsUsed: addUnique(get().viewsUsed, v) });
    },
    markSlowMo: () => {
      if (get().usedSlowMo) return;
      commit({ usedSlowMo: true });
    },
    answer: (ok) => {
      const s = get();
      const streak = ok ? s.streak + 1 : 0;
      commit({ answered: s.answered + 1, correct: s.correct + (ok ? 1 : 0), streak, bestStreak: Math.max(s.bestStreak, streak) });
    },
    quizResult: (level, ratio) => {
      const best = { ...get().quizBest };
      if ((best[level] ?? 0) < ratio) best[level] = ratio;
      commit({ quizBest: best });
    },
    faultFound: (key) => commit({ faultsFound: get().faultsFound + 1, faultsSeen: addUnique(get().faultsSeen, key) }),
    buildPerfect: () => commit({ builds: get().builds + 1 }),
    challengeSolved: (id) => commit({ challenges: addUnique(get().challenges, id) }),
    dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
    reset: () => {
      storage.clear();
      set({ ...EMPTY, toasts: [] });
    },
  };
});

function pick(s: State): Progress {
  const out = {} as Record<string, unknown>;
  for (const k of Object.keys(EMPTY)) out[k] = (s as unknown as Record<string, unknown>)[k];
  return out as unknown as Progress;
}
