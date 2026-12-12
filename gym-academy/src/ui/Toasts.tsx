import { useEffect } from 'react';
import { Award, ChevronsUp, Sparkles } from 'lucide-react';
import { useGame } from '../app/store';

export function Toasts() {
  const toasts = useGame((s) => s.toasts);
  const dismiss = useGame((s) => s.dismissToast);
  useEffect(() => {
    if (!toasts.length) return;
    const t = toasts[0];
    const h = window.setTimeout(() => dismiss(t.id), t.kind === 'xp' ? 2200 : 4200);
    return () => window.clearTimeout(h);
  }, [toasts, dismiss]);
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <button key={t.id} className={`toast toast-${t.kind}`} onClick={() => dismiss(t.id)}>
          <span className="toast-ic">
            {t.kind === 'achievement' ? <Award size={18} /> : t.kind === 'level' ? <ChevronsUp size={18} /> : <Sparkles size={16} />}
          </span>
          <span className="toast-tx">
            <b>{t.kind === 'achievement' ? `Conquista: ${t.title}` : t.kind === 'level' ? `Subiu para o ${t.title}` : t.title}</b>
            {t.detail && <small>{t.detail}</small>}
          </span>
        </button>
      ))}
    </div>
  );
}
