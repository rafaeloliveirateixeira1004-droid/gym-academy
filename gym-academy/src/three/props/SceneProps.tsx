import type { PropSpec } from '../../data/types';
import { Barbell, Cable, Dumbbells, DumbbellSingle } from './loads';
import {
  Bench, CalfSeated, CalfStanding, CrossoverFrame, LatMachine, LegCurlLying, LegCurlSeated, LegExtension, LegPress,
  Mat, PecDeck, Preacher, PullupBar, RowMachine, RowStation, Smith, SquatRack, Step,
} from './machines';

/** Renderiza os equipamentos declarados no exercício. */
export function SceneProps({ props }: { props: PropSpec[] }) {
  return (
    <>
      {props.map((p, i) => {
        switch (p.kind) {
          case 'barbell': return <Barbell key={i} attach={p.attach} ez={p.ez} plates={p.plates} length={p.length} />;
          case 'dumbbells': return <Dumbbells key={i} hands={p.hands} mass={p.mass} />;
          case 'dumbbellSingle': return <DumbbellSingle key={i} mass={p.mass} />;
          case 'bench': return <Bench key={i} pos={p.pos} length={p.length} back={p.back} seat={p.seat} decline={p.decline} yaw={p.yaw} />;
          case 'cable': return <Cable key={i} pulley={p.pulley} attach={p.attach} handle={p.handle} column={p.column} columnYaw={p.columnYaw} frame={p.frame} />;
          case 'pullupBar': return <PullupBar key={i} pos={p.pos} width={p.width} />;
          case 'latMachine': return <LatMachine key={i} pos={p.pos} />;
          case 'rowStation': return <RowStation key={i} pos={p.pos} />;
          case 'legPress': return <LegPress key={i} pos={p.pos} angle={p.angle} />;
          case 'legExtension': return <LegExtension key={i} pos={p.pos} />;
          case 'legCurlLying': return <LegCurlLying key={i} pos={p.pos} />;
          case 'legCurlSeated': return <LegCurlSeated key={i} pos={p.pos} />;
          case 'smith': return <Smith key={i} pos={p.pos} />;
          case 'squatRack': return <SquatRack key={i} pos={p.pos} />;
          case 'calfStanding': return <CalfStanding key={i} pos={p.pos} />;
          case 'calfSeated': return <CalfSeated key={i} pos={p.pos} />;
          case 'preacher': return <Preacher key={i} pos={p.pos} />;
          case 'pecDeck': return <PecDeck key={i} pos={p.pos} reverse={p.reverse} />;
          case 'rowMachine': return <RowMachine key={i} pos={p.pos} />;
          case 'crossoverFrame': return <CrossoverFrame key={i} pos={p.pos} />;
          case 'mat': return <Mat key={i} pos={p.pos} yaw={p.yaw} />;
          case 'step': return <Step key={i} pos={p.pos} />;
        }
      })}
    </>
  );
}
