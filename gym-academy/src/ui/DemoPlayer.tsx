import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Pause, Play, SkipBack, SkipForward, RotateCcw, Footprints, Route as RouteIcon, Ruler, Ghost, Layers, Maximize2, Minimize2,
} from 'lucide-react';
import type { Exercise } from '../data/types';
import type { AnimDef, Breath, Phase } from '../engine/types';
import { ExercisePlayer, type PlayerUIState } from '../engine/player';
import { sampleTimeline, type Samples } from '../engine/analysis';
import type { MuscleId } from '../engine/muscleGeo';
import { ExerciseStage } from '../three/ExerciseStage';
import type { ViewName } from '../three/CameraRig';
import { MUSCLE_BY_ID } from '../data/muscles';
import { useGame } from '../app/store';

export const PHASE_LABEL: Record<Phase, string> = {
  concentric: 'Concêntrica',
  eccentric: 'Excêntrica',
  isometric: 'Isometria',
  transition: 'Preparação',
};
export const PHASE_HINT: Record<Phase, string> = {
  concentric: 'o músculo encurta vencendo a carga',
  eccentric: 'o músculo alonga controlando a carga',
  isometric: 'o músculo produz força sem mudar de comprimento',
  transition: 'posicionamento e respiração',
};
export const BREATH_LABEL: Record<Breath, string> = {
  inspire: 'Inspire',
  expire: 'Expire',
  hold: 'Segure o ar (tronco firme)',
  natural: 'Respiração natural',
};

const VIEWS: { id: ViewName; label: string; key: string }[] = [
  { id: 'front', label: 'Frente', key: '1' },
  { id: 'side', label: 'Lado', key: '2' },
  { id: 'diag', label: 'Diagonal', key: '3' },
  { id: 'back', label: 'Costas', key: '4' },
];
const SPEEDS = [0.25, 0.5, 1, 1.5];

export interface DemoPlayerProps {
  ex: Exercise;
  /** animação alternativa (ex.: execução com erro) */
  anim?: AnimDef;
  /** animação de referência exibida como "fantasma" */
  ghost?: AnimDef | null;
  ghostLabel?: string;
  /** esconde elementos que entregariam a resposta (modo Identifique o Erro) */
  quiz?: boolean;
  /** mostra a dica de cada trecho (desligar ao exibir erros) */
  notes?: boolean;
  compact?: boolean;
  onCycle?: (cycles: number) => void;
  onMuscleClick?: (id: MuscleId) => void;
  focus?: MuscleId | null;
  onFocus?: (id: MuscleId | null) => void;
  onSamples?: (s: Samples, player: ExercisePlayer) => void;
  extraControls?: ReactNode;
}

export function DemoPlayer({
  ex, anim, ghost = null, ghostLabel = 'Execução correta', quiz = false, notes = true, compact = false, onCycle, onMuscleClick, focus = null, onFocus, onSamples, extraControls,
}: DemoPlayerProps) {
  const theAnim = anim ?? ex.anim;
  const player = useMemo(() => new ExercisePlayer(theAnim, ghost), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    player.setAnim(theAnim, ghost);
  }, [player, theAnim, ghost]);

  const samples = useMemo(
    () =>
      sampleTimeline(player.tl, {
        pathPoint: ex.analysis.path,
        angles: ex.analysis.angles,
        torque: ex.analysis.torque,
        muscle: ex.analysis.muscle,
        n: 120,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [player, theAnim, ex],
  );
  useEffect(() => onSamples?.(samples, player), [samples, player, onSamples]);

  const [ui, setUi] = useState<PlayerUIState>(() => player.uiState());
  useEffect(() => player.onUi(setUi), [player]);

  const [view, setView] = useState<ViewName>(ex.camera.view ?? 'side');
  const [nonce, setNonce] = useState(0);
  const [muscles, setMuscles] = useState(true);
  const [trajectory, setTrajectory] = useState(false);
  const [moment, setMoment] = useState(false);
  const [showGhost, setShowGhost] = useState(false);
  const [hover, setHover] = useState<MuscleId | null>(null);
  const [full, setFull] = useState(false);
  const markView = useGame((s) => s.markView);
  const markSlowMo = useGame((s) => s.markSlowMo);

  // ao trocar de exercício, volta aos padrões
  useEffect(() => {
    setView(ex.camera.view ?? 'side');
    setNonce((n) => n + 1);
    setTrajectory(false);
    setMoment(false);
    setShowGhost(false);
    player.setSpeed(1);
    player.setPlaying(true);
  }, [ex, player]);

  const lastCycles = useRef(0);
  useEffect(() => {
    if (ui.cycles !== lastCycles.current) {
      lastCycles.current = ui.cycles;
      if (ui.cycles > 0) onCycle?.(ui.cycles);
    }
  }, [ui.cycles, onCycle]);

  const pickView = useCallback(
    (v: ViewName) => {
      setView(v);
      setNonce((n) => n + 1);
      markView(v);
    },
    [markView],
  );
  const setSpeed = (s: number) => {
    player.setSpeed(s);
    if (s <= 0.25) markSlowMo();
  };

  // teclado: espaço, setas, 1–4
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (!wrap.current || !wrap.current.isConnected) return;
      if (e.code === 'Space') {
        e.preventDefault();
        player.setPlaying(!player.playing);
      } else if (e.key === 'ArrowRight') player.stepKey(1);
      else if (e.key === 'ArrowLeft') player.stepKey(-1);
      else {
        const v = VIEWS.find((x) => x.key === e.key);
        if (v) pickView(v.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [player, pickView]);

  const seg = ui.segment;
  const idx = Math.min(samples.n - 1, Math.floor((ui.time / ui.duration) * samples.n));
  const focusMuscle = focus ?? hover;
  const angles = ex.analysis.angles ?? [];

  return (
    <div className={`demo ${compact ? 'demo-compact' : ''} ${full ? 'demo-full' : ''}`} ref={wrap}>
      <div className="demo-stage">
        <ExerciseStage
          ex={ex}
          player={player}
          samples={samples}
          opts={{ view, viewNonce: nonce, trajectory, moment, ghost: showGhost && !!ghost, plain: !muscles || quiz, focus: muscles ? focusMuscle : null }}
          onMuscleClick={onMuscleClick}
          onMuscleHover={(m) => {
            setHover(m);
            onFocus?.(m);
          }}
        />

        {/* HUD: fase e respiração */}
        <div className="hud hud-tl">
          <div className={`phase-pill ph-${seg.phase}`}>
            <span className="ph-dot" />
            <b>{PHASE_LABEL[seg.phase]}</b>
            {!compact && <small>{PHASE_HINT[seg.phase]}</small>}
          </div>
          <div className={`breath br-${seg.breath}`}>
            <span className="lung" aria-hidden />
            <span>{BREATH_LABEL[seg.breath]}</span>
          </div>
          {!compact && !quiz && notes && seg.note && <p className="seg-note">{seg.note}</p>}
        </div>

        {/* HUD: leituras ao vivo */}
        {!compact && !quiz && (
          <div className="hud hud-tr">
            {angles.slice(0, 3).map((a) => (
              <div className="readout" key={a.id}>
                <span>{a.label}</span>
                <b>{Math.round(samples.angles[a.id]?.[idx] ?? 0)}°</b>
              </div>
            ))}
            {ex.analysis.torque && samples.moment.length > 0 && (
              <div className="readout">
                <span>Braço de momento ({ex.analysis.torque.jointLabel})</span>
                <b>{(samples.moment[idx] * 100).toFixed(0)} cm</b>
                <span className="mini-bar"><i style={{ width: `${samples.torque[idx] * 100}%` }} /></span>
              </div>
            )}
            {ex.analysis.muscle && samples.muscleLen.length > 0 && (
              <div className="readout">
                <span>Comprimento: {MUSCLE_BY_ID[ex.analysis.muscle.id]?.short}</span>
                <span className="len-bar">
                  <i style={{ left: `${samples.muscleLen[idx] * 100}%` }} />
                  <em>curto</em>
                  <em>alongado</em>
                </span>
              </div>
            )}
            {muscles && (
              <div className="legend">
                <span><i className="lg lg-p" />Principal</span>
                <span><i className="lg lg-s" />Secundário</span>
                <span><i className="lg lg-e" />Estabiliz.</span>
              </div>
            )}
          </div>
        )}

        {hover && muscles && !quiz && (
          <div className="hud hud-hover">{MUSCLE_BY_ID[hover]?.name}</div>
        )}

        <div className="hud hud-br">
          <button className="icon-btn" onClick={() => setFull((f) => !f)} aria-label={full ? 'Sair da tela cheia' : 'Tela cheia'} title={full ? 'Sair da tela cheia' : 'Tela cheia'}>
            {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>

        <div className="hud hud-bl toggles">
          {!quiz && <Toggle on={muscles} set={setMuscles} icon={<Layers size={15} />} label="Músculos" />}
          <Toggle on={trajectory} set={setTrajectory} icon={<RouteIcon size={15} />} label="Trajetória" />
          {ex.analysis.torque && !quiz && <Toggle on={moment} set={setMoment} icon={<Ruler size={15} />} label="Braço de momento" />}
          {ghost && <Toggle on={showGhost} set={setShowGhost} icon={<Ghost size={15} />} label={ghostLabel} />}
          {extraControls}
        </div>
      </div>

      {/* Linha do tempo por fases */}
      <Timeline player={player} ui={ui} />

      <div className="demo-controls">
        <div className="ctl-group">
          <button className="icon-btn" onClick={() => player.stepKey(-1)} aria-label="Posição anterior" title="Posição anterior (←)"><SkipBack size={16} /></button>
          <button className="icon-btn play" onClick={() => player.setPlaying(!ui.playing)} aria-label={ui.playing ? 'Pausar' : 'Reproduzir'} title="Reproduzir/pausar (espaço)">
            {ui.playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button className="icon-btn" onClick={() => player.stepKey(1)} aria-label="Próxima posição" title="Próxima posição (→)"><SkipForward size={16} /></button>
        </div>
        <div className="ctl-group seg-ctl" role="group" aria-label="Velocidade">
          {SPEEDS.map((s) => (
            <button key={s} className={ui.speed === s ? 'on' : ''} onClick={() => setSpeed(s)}>
              {s === 0.25 ? '¼×' : s === 0.5 ? '½×' : `${String(s).replace('.', ',')}×`}
            </button>
          ))}
        </div>
        <div className="ctl-group seg-ctl" role="group" aria-label="Ângulo da câmera">
          {VIEWS.map((v) => (
            <button key={v.id} className={view === v.id ? 'on' : ''} onClick={() => pickView(v.id)} title={`${v.label} (${v.key})`}>
              {v.label}
            </button>
          ))}
          <button onClick={() => pickView(view)} title="Recentralizar câmera" aria-label="Recentralizar câmera"><RotateCcw size={14} /></button>
        </div>
      </div>
      {!compact && (
        <p className="demo-help"><Footprints size={13} /> Arraste para girar · role para aproximar · espaço pausa · ← → avançam posição por posição</p>
      )}
    </div>
  );
}

function Toggle({ on, set, icon, label }: { on: boolean; set: (v: boolean) => void; icon: ReactNode; label: string }) {
  return (
    <button className={`toggle ${on ? 'on' : ''}`} onClick={() => set(!on)} aria-pressed={on}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

/** Barra de tempo dividida em fases; clicar/arrastar posiciona o movimento. */
function Timeline({ player, ui }: { player: ExercisePlayer; ui: PlayerUIState }) {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const wasPlaying = useRef(false);
  const segs = player.tl.segments;
  const d = ui.duration;
  const seek = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    const f = Math.min(0.999, Math.max(0, (clientX - r.left) / r.width));
    player.setTime(f * d);
  };
  return (
    <div
      className="tl"
      ref={ref}
      role="slider"
      aria-label="Linha do tempo do movimento"
      aria-valuemin={0}
      aria-valuemax={Math.round(d * 10) / 10}
      aria-valuenow={Math.round(ui.time * 10) / 10}
      tabIndex={0}
      onPointerDown={(e) => {
        dragging.current = true;
        wasPlaying.current = player.playing;
        player.setPlaying(false);
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        seek(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && seek(e.clientX)}
      onPointerUp={() => {
        dragging.current = false;
        if (wasPlaying.current) player.setPlaying(true);
      }}
    >
      {segs.map((s) => (
        <div
          key={s.index}
          className={`tl-seg ph-${s.phase} ${ui.segment.index === s.index ? 'cur' : ''}`}
          style={{ left: `${(s.start / d) * 100}%`, width: `${((s.end - s.start) / d) * 100}%` }}
          title={`${PHASE_LABEL[s.phase]}: ${s.fromLabel} → ${s.toLabel}`}
        >
          <span>{(s.end - s.start) / d > 0.14 ? PHASE_LABEL[s.phase] : ''}</span>
        </div>
      ))}
      <div className="tl-head" style={{ left: `${(ui.time / d) * 100}%` }} />
    </div>
  );
}
