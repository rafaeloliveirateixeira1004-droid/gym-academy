import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow/latin-700.css';
import '@fontsource/big-shoulders-display/latin-700';
import '@fontsource/big-shoulders-display/latin-800';
import '@fontsource/big-shoulders-display/latin-900';
import './styles/global.css';
import { App } from './App';

// Página de laboratório (folhas de contato das animações) — só no modo de desenvolvimento.
const isLab = import.meta.env.DEV && new URLSearchParams(location.search).has('lab');
const Lab = import.meta.env.DEV ? lazy(() => import('./lab/Lab').then((m) => ({ default: m.Lab }))) : () => null;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isLab ? (
      <Suspense fallback={null}>
        <Lab />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
