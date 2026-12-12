import { createContext, useContext, useEffect, useRef } from 'react';
import type { ExercisePlayer } from '../engine/player';

export const PlayerCtx = createContext<ExercisePlayer | null>(null);

export function usePlayer(): ExercisePlayer {
  const p = useContext(PlayerCtx);
  if (!p) throw new Error('PlayerCtx ausente');
  return p;
}

/** Registra uma função chamada sempre que o esqueleto é resolvido (a cada quadro). */
export function useRigUpdate(fn: () => void, deps: unknown[] = []) {
  const player = usePlayer();
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    const off = player.onUpdate(() => ref.current());
    ref.current();
    return () => {
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player, ...deps]);
}
