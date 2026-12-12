import type { ExerciseMotion } from '../types';
import * as peitoral from './peitoral';
import * as costas from './costas';
import * as ombros from './ombros';
import * as biceps from './biceps';
import * as triceps from './triceps';
import * as quadriceps from './quadriceps';
import * as posterior from './posterior';
import * as panturrilhas from './panturrilhas';
import * as abdomen from './abdomen';

/** Movimentos (animação, cena, câmera e análise) por id do exercício. */
export const MOTIONS: Record<string, ExerciseMotion> = {
  'supino-reto': peitoral.supinoReto,
  'supino-inclinado-halteres': peitoral.supinoInclinadoHalteres,
  'supino-declinado': peitoral.supinoDeclinado,
  crucifixo: peitoral.crucifixo,
  crossover: peitoral.crossover,
  'peck-deck': peitoral.peckDeck,
  'puxada-alta': costas.puxadaAlta,
  'barra-fixa': costas.barraFixa,
  'remada-curvada': costas.remadaCurvada,
  'remada-baixa': costas.remadaBaixa,
  'remada-articulada': costas.remadaArticulada,
  pullover: costas.pullover,
  desenvolvimento: ombros.desenvolvimento,
  'elevacao-lateral': ombros.elevacaoLateral,
  'elevacao-frontal': ombros.elevacaoFrontal,
  'crucifixo-inverso': ombros.crucifixoInverso,
  'rosca-direta': biceps.roscaDireta,
  'rosca-alternada': biceps.roscaAlternada,
  'rosca-martelo': biceps.roscaMartelo,
  'rosca-scott': biceps.roscaScott,
  'rosca-bayesiana': biceps.roscaBayesiana,
  'triceps-corda': triceps.tricepsCorda,
  'triceps-frances': triceps.tricepsFrances,
  'triceps-testa': triceps.tricepsTesta,
  'triceps-polia': triceps.tricepsPolia,
  'agachamento-livre': quadriceps.agachamentoLivre,
  'leg-press-45': quadriceps.legPress45,
  'cadeira-extensora': quadriceps.cadeiraExtensora,
  'agachamento-smith': quadriceps.agachamentoSmith,
  'mesa-flexora': posterior.mesaFlexora,
  'cadeira-flexora': posterior.cadeiraFlexora,
  stiff: posterior.stiff,
  'terra-romeno': posterior.terraRomeno,
  'panturrilha-em-pe': panturrilhas.panturrilhaEmPe,
  'panturrilha-sentado': panturrilhas.panturrilhaSentado,
  'abdominal-reto': abdomen.abdominalReto,
  'elevacao-pernas': abdomen.elevacaoPernas,
  'abdominal-polia': abdomen.abdominalPolia,
  prancha: abdomen.prancha,
};
