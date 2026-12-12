import { Component, type ReactNode } from 'react';

/** Evita que um erro numa tela derrube o jogo inteiro (ex.: WebGL indisponível). */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidUpdate(prev: { resetKey?: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    const webgl = /webgl|context/i.test(this.state.error.message);
    return (
      <div className="page narrow">
        <div className="result-card">
          <span className="eyebrow">Ops</span>
          <h1 className="h-title">{webgl ? 'Não foi possível iniciar o 3D' : 'Algo deu errado nesta tela'}</h1>
          <p className="muted">
            {webgl
              ? 'Seu navegador ou placa de vídeo bloqueou o WebGL. Atualize o Chrome ou o Edge e verifique se a aceleração por hardware está ativada.'
              : 'Tente voltar ao início. Seu progresso continua salvo.'}
          </p>
          <div className="btn-row center">
            <a className="btn btn-primary" href="#inicio">Voltar ao início</a>
          </div>
        </div>
      </div>
    );
  }
}
