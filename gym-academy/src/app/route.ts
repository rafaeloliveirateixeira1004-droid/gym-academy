import { useEffect, useState } from 'react';

/**
 * Rotas por hash simples (#biblioteca, #ex-supino-reto, #atlas-biceps...).
 * Funciona em qualquer hospedagem estática, sem configuração de servidor.
 */
export type Route =
  | { name: 'inicio' }
  | { name: 'biblioteca'; group?: string }
  | { name: 'exercicio'; id: string }
  | { name: 'atlas'; muscle?: string }
  | { name: 'conceitos'; lesson?: string }
  | { name: 'quiz' }
  | { name: 'erro' }
  | { name: 'montar' }
  | { name: 'desafio' }
  | { name: 'jogar' }
  | { name: 'academia' }
  | { name: 'perfil' };

export function parseHash(h: string): Route {
  const s = decodeURIComponent(h.replace(/^#/, ''));
  if (!s || s === 'inicio') return { name: 'inicio' };
  if (s.startsWith('ex-')) return { name: 'exercicio', id: s.slice(3) };
  if (s === 'biblioteca') return { name: 'biblioteca' };
  if (s.startsWith('biblioteca-')) return { name: 'biblioteca', group: s.slice(11) };
  if (s === 'atlas') return { name: 'atlas' };
  if (s.startsWith('atlas-')) return { name: 'atlas', muscle: s.slice(6) };
  if (s === 'conceitos') return { name: 'conceitos' };
  if (s.startsWith('conceito-')) return { name: 'conceitos', lesson: s.slice(9) };
  if (['quiz', 'erro', 'montar', 'desafio', 'jogar', 'academia', 'perfil'].includes(s)) return { name: s } as Route;
  return { name: 'inicio' };
}

export const hrefOf = {
  ex: (id: string) => `#ex-${id}`,
  group: (g: string) => `#biblioteca-${g}`,
  muscle: (m: string) => `#atlas-${m}`,
  lesson: (l: string) => `#conceito-${l}`,
};

export function go(hash: string) {
  if (location.hash === hash) return;
  location.hash = hash;
}

export function useRoute(): Route {
  const [r, setR] = useState<Route>(() => parseHash(location.hash));
  useEffect(() => {
    const on = () => {
      setR(parseHash(location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}
