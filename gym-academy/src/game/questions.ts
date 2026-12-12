import { EXERCISES } from '../data/exercises';
import { GROUP_BY_ID, PLANE_LABEL } from '../data/groups';
import { MUSCLE_BY_ID } from '../data/muscles';
import type { Exercise } from '../data/types';

export interface Question {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  topic: string;
  prompt: string;
  options: string[];
  answer: number; // índice da correta em `options`
  explain: string;
  exId?: string;
  ref?: string;
}

export const QUIZ_LEVELS = [
  { level: 1, title: 'Fundamentos', desc: 'Fases do movimento, segurança e conceitos básicos.' },
  { level: 2, title: 'Músculos', desc: 'Quem trabalha em cada exercício e por quê.' },
  { level: 3, title: 'Execução', desc: 'Técnica, erros comuns e correções.' },
  { level: 4, title: 'Biomecânica', desc: 'Planos, eixos, torque e curvas de resistência.' },
  { level: 5, title: 'Ciência', desc: 'O que os estudos mostram — e o que não mostram.' },
] as const;

type Authored = Omit<Question, 'answer' | 'options'> & { correct: string; wrong: string[] };

const A: Authored[] = [
  // ------------------------------------------------------------------ nível 1
  { id: 'f1', level: 1, topic: 'Fases', prompt: 'Na fase concêntrica de um exercício, o músculo principal…', correct: 'encurta enquanto produz força', wrong: ['alonga enquanto produz força', 'produz força sem mudar de comprimento', 'fica relaxado'], explain: 'Concêntrica = o músculo encurta vencendo a resistência (ex.: subir a barra na rosca). Na excêntrica ele alonga controlando a carga; na isometria, produz força sem mudar de comprimento.' },
  { id: 'f2', level: 1, topic: 'Fases', prompt: 'Na descida da rosca direta, o que acontece com o bíceps?', correct: 'Alonga de forma controlada (fase excêntrica)', wrong: ['Encurta (fase concêntrica)', 'Fica totalmente relaxado', 'Não participa do movimento'], explain: 'Na descida, o bíceps continua produzindo força para frear o peso enquanto alonga — é a fase excêntrica.', exId: 'rosca-direta' },
  { id: 'f3', level: 1, topic: 'Conceitos', prompt: 'O que é um músculo estabilizador num exercício?', correct: 'Mantém uma articulação ou segmento firme para que outros músculos façam o movimento', wrong: ['É o músculo que mais cresce com o exercício', 'É o músculo que gera o movimento principal', 'É um músculo que não produz força'], explain: 'Estabilizadores trabalham muitas vezes de forma isométrica: o manguito rotador no supino e o abdômen no agachamento são exemplos.' },
  { id: 'f4', level: 1, topic: 'Segurança', prompt: 'Dois dias após um treino novo, os músculos estão doloridos ao toque e ao se mover. Isso costuma ser…', correct: 'Dor muscular tardia, comum após esforços novos, que melhora em poucos dias', wrong: ['Sinal de lesão grave que exige parar de treinar por um mês', 'Sinal de que o treino não funcionou', 'Algo que só acontece com cargas máximas'], explain: 'A dor muscular de início tardio surge em 1–3 dias após esforços não habituais, sobretudo excêntricos, e regride espontaneamente. Dor aguda, localizada na articulação ou que piora muito é outra história.', ref: 'cheung2003' },
  { id: 'f5', level: 1, topic: 'Segurança', prompt: 'Qual destes é um sinal para INTERROMPER o exercício?', correct: 'Dor aguda em pontada na articulação ou formigamento que desce pelo braço ou pela perna', wrong: ['Ardência no músculo nas últimas repetições', 'Respiração ofegante no fim da série', 'Cansaço muscular ao terminar a série'], explain: 'Ardência, cansaço e respiração acelerada fazem parte do esforço. Dor aguda, estalo com dor, formigamento ou dor irradiada são sinais de alerta.' },
  { id: 'f6', level: 1, topic: 'Segurança', prompt: 'Para que servem as barras de segurança da gaiola no agachamento e no supino?', correct: 'Para a barra ter onde parar se você não conseguir completar a repetição', wrong: ['Para guiar a trajetória da barra', 'Para aumentar a carga do exercício', 'Para apoiar as mãos durante a série'], explain: 'Ajustadas logo abaixo da menor altura da barra no movimento, elas permitem "abandonar" a repetição com segurança ao treinar perto da falha.' },
  { id: 'f7', level: 1, topic: 'Progressão', prompt: 'Qual é a forma mais segura de progredir no treino de força?', correct: 'Aumentar aos poucos a carga, as repetições ou as séries, mantendo a técnica', wrong: ['Testar a carga máxima em todo treino', 'Dobrar a carga toda semana', 'Usar sempre a mesma carga para não arriscar'], explain: 'A sobrecarga progressiva gradual e individualizada é o princípio central do treino de força.', ref: 'acsm2009' },
  { id: 'f8', level: 1, topic: 'Conceitos', prompt: 'O que é amplitude de movimento (ADM)?', correct: 'O quanto uma articulação se move durante o exercício', wrong: ['O número de repetições da série', 'A velocidade da execução', 'O peso usado no exercício'], explain: 'Ex.: no agachamento, descer até as coxas ficarem paralelas ao chão usa mais amplitude de joelho e quadril do que um meio agachamento.' },
  { id: 'f9', level: 1, topic: 'Segurança', prompt: 'Quem é o profissional indicado para adaptar o treino aos seus objetivos e limitações?', correct: 'Um profissional de Educação Física (e, se houver dor ou lesão, um profissional de saúde)', wrong: ['Qualquer pessoa experiente na academia', 'Um vídeo de rede social', 'Ninguém: basta copiar o treino de um atleta'], explain: 'Iniciantes com supervisão mais próxima ganharam mais força num ensaio controlado. Orientação profissional também ajuda a ajustar o treino a cada pessoa.', ref: 'gentil2010' },
  { id: 'f10', level: 1, topic: 'Articulações', prompt: 'Na rosca direta, qual articulação realiza o movimento?', correct: 'Cotovelo', wrong: ['Ombro', 'Punho', 'Quadril'], explain: 'O cotovelo flexiona e estende; o ombro deve ficar praticamente parado.', exId: 'rosca-direta' },

  // ------------------------------------------------------------------ nível 2
  { id: 'm1', level: 2, topic: 'Anatomia', prompt: 'Qual cabeça do tríceps cruza o ombro (é biarticular)?', correct: 'Cabeça longa', wrong: ['Cabeça lateral', 'Cabeça medial', 'Nenhuma: o tríceps só cruza o cotovelo'], explain: 'A cabeça longa se origina na escápula. Por isso ela fica mais alongada com o braço acima da cabeça, como no tríceps francês.', ref: 'openstax' },
  { id: 'm2', level: 2, topic: 'Anatomia', prompt: 'Por que a panturrilha sentado exige mais do sóleo do que do gastrocnêmio?', correct: 'Com o joelho flexionado, o gastrocnêmio (que cruza o joelho) fica encurtado e contribui menos', wrong: ['Porque o sóleo só trabalha sentado', 'Porque o gastrocnêmio não faz flexão plantar', 'Porque sentado o tornozelo não se move'], explain: 'O gastrocnêmio cruza joelho e tornozelo; o sóleo só o tornozelo. Na versão em pé, o gastrocnêmio cresceu bem mais.', ref: 'kinoshita2023', exId: 'panturrilha-sentado' },
  { id: 'm3', level: 2, topic: 'Anatomia', prompt: 'Qual músculo flexiona o cotovelo em qualquer posição do antebraço (supinado, neutro ou pronado)?', correct: 'Braquial', wrong: ['Bíceps braquial', 'Tríceps braquial', 'Deltoide anterior'], explain: 'O braquial se insere na ulna, que não gira; por isso a rotação do antebraço não muda sua ação. O bíceps é mais forte com o antebraço supinado.', ref: 'openstax' },
  { id: 'm4', level: 2, topic: 'Anatomia', prompt: 'Quais músculos formam os isquiotibiais?', correct: 'Bíceps femoral, semitendíneo e semimembranáceo', wrong: ['Reto femoral, vasto lateral e vasto medial', 'Glúteo máximo, médio e mínimo', 'Gastrocnêmio, sóleo e plantar'], explain: 'Os isquiotibiais ficam na parte de trás da coxa e, em sua maioria, cruzam quadril e joelho.' },
  { id: 'm5', level: 2, topic: 'Anatomia', prompt: 'Qual músculo do quadríceps também flexiona o quadril?', correct: 'Reto femoral', wrong: ['Vasto lateral', 'Vasto medial', 'Vasto intermédio'], explain: 'O reto femoral se origina na pelve e cruza quadril e joelho. Por isso ele é pouco alongado no agachamento e mais exigido na cadeira extensora.', ref: 'escamilla1998' },
  { id: 'm6', level: 2, topic: 'Músculos', prompt: 'Qual é a principal ação do deltoide lateral?', correct: 'Abdução do ombro (afastar o braço do corpo para o lado)', wrong: ['Flexão do cotovelo', 'Adução horizontal do ombro', 'Extensão do quadril'], explain: 'Por isso a elevação lateral é o exercício mais específico para essa porção.', exId: 'elevacao-lateral' },
  { id: 'm7', level: 2, topic: 'Músculos', prompt: 'Num banco inclinado a cerca de 30°, qual porção do peitoral teve maior atividade em EMG?', correct: 'Porção clavicular (superior)', wrong: ['Porção esternocostal inferior', 'As porções se comportaram de forma idêntica', 'Nenhuma: o deltoide faz todo o trabalho'], explain: 'Acima de ~45°, o deltoide anterior passa a predominar.', ref: 'rodriguez2020', exId: 'supino-inclinado-halteres' },
  { id: 'm8', level: 2, topic: 'Músculos', prompt: 'O latíssimo do dorso realiza principalmente…', correct: 'Adução, extensão e rotação interna do ombro', wrong: ['Abdução e rotação externa do ombro', 'Flexão do cotovelo', 'Elevação das escápulas'], explain: 'Puxadas e remadas usam essas ações: levar os cotovelos para baixo e para trás.' },
  { id: 'm9', level: 2, topic: 'Anatomia', prompt: 'Qual músculo puxa a ponta do pé em direção à canela (dorsiflexão)?', correct: 'Tibial anterior', wrong: ['Sóleo', 'Gastrocnêmio', 'Isquiotibiais'], explain: 'Ele controla a descida na panturrilha e estabiliza o tornozelo em vários exercícios.' },
  { id: 'm10', level: 2, topic: 'Músculos', prompt: 'No agachamento livre, por que o reto femoral cresce pouco?', correct: 'Ele encurta no quadril enquanto alonga no joelho, então seu comprimento muda pouco', wrong: ['Porque ele não pertence ao quadríceps', 'Porque o joelho não se move no agachamento', 'Porque ele só trabalha em exercícios de abdômen'], explain: 'No estudo de Kubo et al. (2019), vastos, glúteo e adutores cresceram, mas o reto femoral praticamente não mudou.', ref: 'kubo2019', exId: 'agachamento-livre' },

  // ------------------------------------------------------------------ nível 3
  { id: 'e1', level: 3, topic: 'Execução', prompt: 'No agachamento, os joelhos passarem da ponta dos pés é…', correct: 'Normal para muitas pessoas; impedir isso aumenta a exigência no quadril e a inclinação do tronco', wrong: ['Sempre um erro grave que lesiona o joelho', 'Sinal de que a carga está leve demais', 'Proibido por todas as diretrizes'], explain: 'Restringir o avanço do joelho reduziu o torque no joelho, mas aumentou muito o torque no quadril e a inclinação do tronco. O que importa é o alinhamento joelho–pé e o controle.', ref: 'fry2003', exId: 'agachamento-livre' },
  { id: 'e2', level: 3, topic: 'Execução', prompt: 'No supino reto, como devem ficar as escápulas?', correct: 'Retraídas e deprimidas, firmes contra o banco', wrong: ['Afastadas e projetadas para frente', 'Soltas, para ganhar amplitude no topo', 'Elevadas em direção às orelhas'], explain: 'Isso cria uma base estável e mantém o ombro numa posição mais favorável.', exId: 'supino-reto' },
  { id: 'e3', level: 3, topic: 'Execução', prompt: 'Na puxada alta, até onde a barra deve ir?', correct: 'À frente do rosto, até o queixo ou a parte alta do peito', wrong: ['Atrás da nuca', 'Até o umbigo', 'Só até a testa'], explain: 'A puxada pela frente teve atividade igual ou maior que por trás da nuca, sem exigir rotação extrema do ombro.', ref: 'sperandei2009', exId: 'puxada-alta' },
  { id: 'e4', level: 3, topic: 'Execução', prompt: 'No leg press, por que não deixar o quadril sair do encosto no fundo?', correct: 'Porque a lombar passa a flexionar sob uma carga alta', wrong: ['Porque o quadríceps deixa de trabalhar', 'Porque a máquina pode travar', 'Porque diminui o gasto calórico'], explain: 'Desça só até onde a pelve fica apoiada; essa profundidade varia entre pessoas.', exId: 'leg-press-45' },
  { id: 'e5', level: 3, topic: 'Execução', prompt: 'No stiff e no levantamento terra romeno, por onde a barra deve passar?', correct: 'Rente às pernas', wrong: ['Bem à frente dos pés', 'Atrás dos calcanhares', 'Tanto faz'], explain: 'Barra longe do corpo aumenta muito o braço de momento no quadril e na lombar.', exId: 'stiff' },
  { id: 'e6', level: 3, topic: 'Execução', prompt: 'Na elevação lateral, qual sinal indica carga pesada demais?', correct: 'Encolher os ombros e usar impulso do tronco', wrong: ['Cotovelos levemente flexionados', 'Braços parando na linha dos ombros', 'Descida controlada'], explain: 'O trapézio superior e o impulso assumem o trabalho do deltoide lateral.', exId: 'elevacao-lateral' },
  { id: 'e7', level: 3, topic: 'Respiração', prompt: 'Com cargas altas, para que serve inspirar e firmar o tronco (bracing) antes da repetição?', correct: 'Aumentar a pressão intra-abdominal e a rigidez do tronco', wrong: ['Aumentar o oxigênio do músculo durante a série', 'Relaxar a musculatura abdominal', 'Diminuir a força das pernas'], explain: 'Uma breve contenção de ar é comum com cargas muito altas, mas pede cautela em pessoas com risco cardiovascular.', ref: 'hackett2013' },
  { id: 'e8', level: 3, topic: 'Execução', prompt: 'Na rosca Scott, qual cuidado é mais importante?', correct: 'Controlar a descida perto da extensão do cotovelo, onde a carga é maior', wrong: ['Subir a barra até encostar no queixo', 'Tirar os braços da almofada para ajudar', 'Usar a maior carga possível desde a primeira série'], explain: 'No Scott, o torque é máximo com o cotovelo quase estendido — a posição mais sensível para o tendão do bíceps.', exId: 'rosca-scott' },
  { id: 'e9', level: 3, topic: 'Execução', prompt: 'Na prancha, o quadril caindo em direção ao chão indica…', correct: 'Perda do controle abdominal, com a lombar entrando em extensão', wrong: ['Que o exercício está ficando mais eficiente', 'Que os ombros estão fortes demais', 'Ativação máxima dos glúteos'], explain: 'Encurte o tempo ou facilite a variação para manter o alinhamento.', exId: 'prancha' },
  { id: 'e10', level: 3, topic: 'Execução', prompt: 'Na panturrilha em pé, por que fazer uma pausa no alongamento?', correct: 'Para reduzir o "efeito mola" do tendão de Aquiles e trabalhar o músculo alongado', wrong: ['Para descansar os ombros', 'Para aumentar o impulso da subida', 'Para alongar os isquiotibiais'], explain: 'Repetições rápidas usam muito a energia elástica do tendão.', exId: 'panturrilha-em-pe' },

  // ------------------------------------------------------------------ nível 4
  { id: 'b1', level: 4, topic: 'Torque', prompt: 'O que é braço de momento?', correct: 'A distância perpendicular entre o eixo da articulação e a linha de ação da força', wrong: ['O comprimento do braço da pessoa', 'A distância entre as mãos na barra', 'O tempo que o músculo fica sob tensão'], explain: 'Quanto maior o braço de momento, maior o torque que a mesma carga cria na articulação.' },
  { id: 'b2', level: 4, topic: 'Torque', prompt: 'Torque em uma articulação é…', correct: 'Força × braço de momento', wrong: ['Força × velocidade', 'Massa × altura', 'Carga ÷ repetições'], explain: 'Ex.: 10 kg a 30 cm do cotovelo criam o triplo do torque de 10 kg a 10 cm.' },
  { id: 'b3', level: 4, topic: 'Curva de resistência', prompt: 'Na rosca direta em pé com halter, onde o torque externo no cotovelo é máximo?', correct: 'Com o antebraço na horizontal (cotovelo perto de 90°)', wrong: ['Com o braço totalmente estendido', 'No topo, com o antebraço vertical', 'É igual em toda a amplitude'], explain: 'A gravidade é vertical: a distância horizontal entre cotovelo e halter é máxima com o antebraço horizontal.', exId: 'rosca-direta' },
  { id: 'b4', level: 4, topic: 'Curva de resistência', prompt: 'Por que o crucifixo com halteres quase não tem tensão no topo?', correct: 'Os halteres ficam quase alinhados sobre o ombro, e o braço de momento vai a perto de zero', wrong: ['Porque o peitoral relaxa no topo', 'Porque os halteres ficam mais leves', 'Porque o tríceps assume a carga'], explain: 'Cabos ou máquinas podem manter tensão no fechamento.', exId: 'crucifixo' },
  { id: 'b5', level: 4, topic: 'Curva de resistência', prompt: 'Qual a principal diferença mecânica do cabo em relação ao halter?', correct: 'A força segue a direção do cabo, que pode ser ajustada para mudar a curva de resistência', wrong: ['O cabo deixa a carga mais leve', 'O cabo não tem curva de resistência', 'O cabo só funciona para membros inferiores'], explain: 'Com peso livre a força é sempre vertical; no cabo, ela aponta para a polia.' },
  { id: 'b6', level: 4, topic: 'Planos', prompt: 'Em que plano ocorre a abdução do ombro da elevação lateral?', correct: 'Frontal', wrong: ['Sagital', 'Transverso', 'Nenhum'], explain: 'O plano frontal divide o corpo em frente e costas; abdução e adução acontecem nele (eixo anteroposterior).', exId: 'elevacao-lateral' },
  { id: 'b7', level: 4, topic: 'Eixos', prompt: 'A flexão do cotovelo acontece em torno de qual eixo?', correct: 'Laterolateral (mediolateral)', wrong: ['Anteroposterior', 'Longitudinal', 'Diagonal'], explain: 'Movimentos no plano sagital (flexão/extensão) giram em torno do eixo laterolateral.' },
  { id: 'b8', level: 4, topic: 'Planos', prompt: 'A adução horizontal do ombro no peck deck ocorre em qual plano?', correct: 'Transverso', wrong: ['Sagital', 'Frontal', 'Vertical'], explain: 'O braço se move paralelo ao chão, girando em torno de um eixo longitudinal.', exId: 'peck-deck' },
  { id: 'b9', level: 4, topic: 'Comprimento muscular', prompt: 'O que é insuficiência ativa?', correct: 'A perda de força de um músculo biarticular quando fica encurtado nas duas articulações ao mesmo tempo', wrong: ['A falta de flexibilidade de um músculo', 'Um músculo que não recebe estímulo nervoso', 'O cansaço no fim de uma série longa'], explain: 'Ex.: na mesa flexora com o quadril estendido, os isquiotibiais encurtam muito no fim da flexão do joelho e perdem força.', exId: 'mesa-flexora' },
  { id: 'b10', level: 4, topic: 'Cadeias cinéticas', prompt: 'Qual destes é um exercício de cadeia cinética fechada?', correct: 'Agachamento (os pés ficam fixos no chão)', wrong: ['Cadeira extensora', 'Rosca Scott', 'Elevação lateral'], explain: 'Em cadeia fechada o segmento distal fica fixo. Agachamento e leg press ativaram mais os vastos; a extensora, o reto femoral.', ref: 'escamilla1998' },
  { id: 'b11', level: 4, topic: 'Torque', prompt: 'No agachamento, inclinar mais o tronco à frente tende a…', correct: 'Aumentar a exigência no quadril e na lombar', wrong: ['Aumentar a exigência no tornozelo apenas', 'Eliminar o trabalho dos glúteos', 'Não alterar nenhum braço de momento'], explain: 'Com o tronco mais inclinado, a barra se afasta horizontalmente do quadril.', exId: 'agachamento-livre' },

  // ------------------------------------------------------------------ nível 5
  { id: 'c1', level: 5, topic: 'Evidência', prompt: 'Em 12 semanas, como se compararam a cadeira flexora (sentado) e a mesa flexora (deitado)?', correct: 'A cadeira, com os isquiotibiais mais alongados, gerou mais hipertrofia', wrong: ['A mesa gerou o dobro de hipertrofia', 'Nenhuma das duas gerou hipertrofia', 'Os resultados foram idênticos em todos os músculos'], explain: 'Cerca de 14% contra 9% de aumento no volume dos isquiotibiais.', ref: 'maeo2021', exId: 'cadeira-flexora' },
  { id: 'c2', level: 5, topic: 'Evidência', prompt: 'Extensão de cotovelo com o braço acima da cabeça vs. ao lado do corpo:', correct: 'Acima da cabeça gerou mais hipertrofia do tríceps, sobretudo da cabeça longa', wrong: ['Ao lado do corpo gerou mais hipertrofia em todas as cabeças', 'Não houve hipertrofia em nenhuma condição', 'A diferença apareceu só na cabeça lateral'], explain: 'Cerca de 1,4 vez mais hipertrofia total do tríceps no estudo de Maeo et al. (2023).', ref: 'maeo2023', exId: 'triceps-frances' },
  { id: 'c3', level: 5, topic: 'Evidência', prompt: 'Panturrilha em pé vs. sentado (Kinoshita et al., 2023):', correct: 'Em pé aumentou bem mais o gastrocnêmio; o sóleo cresceu de forma semelhante', wrong: ['Sentado aumentou mais o gastrocnêmio', 'Só a versão sentada fez o sóleo crescer', 'Nenhuma das duas mudou o tamanho da panturrilha'], explain: 'Com o joelho estendido o gastrocnêmio trabalha mais alongado.', ref: 'kinoshita2023', exId: 'panturrilha-em-pe' },
  { id: 'c4', level: 5, topic: 'Evidência', prompt: 'Agachamento completo vs. meio agachamento (Kubo et al., 2019):', correct: 'O completo aumentou mais glúteo máximo e adutores; os vastos cresceram de forma parecida', wrong: ['O meio agachamento foi superior para todos os músculos', 'Só o reto femoral cresceu', 'Nenhuma diferença em nenhum músculo'], explain: 'Mais profundidade alonga mais glúteo e adutores sob carga.', ref: 'kubo2019', exId: 'agachamento-livre' },
  { id: 'c5', level: 5, topic: 'Evidência', prompt: 'Com séries levadas perto da falha, o que a meta-análise de Lopez et al. (2021) encontrou sobre a carga?', correct: 'Hipertrofia semelhante com cargas baixas, moderadas ou altas; força melhorou mais com cargas maiores', wrong: ['Só cargas acima de 85% do máximo geram hipertrofia', 'Cargas baixas nunca geram hipertrofia', 'Carga não influencia nem força nem hipertrofia'], explain: 'Isso abre opções para quem não pode ou não quer usar cargas altas, mas a força é específica da carga.', ref: 'lopez2021' },
  { id: 'c6', level: 5, topic: 'Evidência', prompt: 'O que a meta-análise de Schoenfeld et al. (2017) mostrou sobre o volume semanal?', correct: 'Mais séries semanais por músculo se associaram a maiores ganhos (relação dose-resposta)', wrong: ['Uma série semanal é sempre o ideal', 'Volume não tem relação com hipertrofia', 'Mais volume sempre reduz os ganhos'], explain: 'A relação existe dentro dos volumes estudados; recuperação e tempo disponível limitam o quanto faz sentido aumentar.', ref: 'schoenfeld2017vol' },
  { id: 'c7', level: 5, topic: 'Evidência', prompt: 'Treinar sempre até a falha momentânea é obrigatório para hipertrofia?', correct: 'Não: a falha não mostrou superioridade clara sobre parar algumas repetições antes', wrong: ['Sim: sem falha não há hipertrofia', 'Sim, mas só para iniciantes', 'Não: parar longe da falha é sempre melhor'], explain: 'A relação entre proximidade da falha e hipertrofia parece não linear.', ref: 'refalo2023' },
  { id: 'c8', level: 5, topic: 'Método', prompt: 'Um estudo de EMG mostra mais atividade elétrica num exercício. Isso significa que…', correct: 'Houve mais ativação naquele momento, o que não garante mais hipertrofia ao longo de semanas', wrong: ['Ele com certeza gera mais músculo', 'Ele é mais seguro', 'Os outros exercícios não funcionam'], explain: 'Para conclusões sobre crescimento, ensaios de treinamento e meta-análises pesam mais que EMG.' },
  { id: 'c9', level: 5, topic: 'Evidência', prompt: 'O que a revisão de Saraceni et al. (2020) concluiu sobre flexionar a lombar ao levantar objetos?', correct: 'Não encontrou evidência de que isso, por si só, aumente o risco de dor lombar — mas faltam estudos com cargas altas', wrong: ['Que qualquer flexão lombar causa hérnia de disco', 'Que levantar com a coluna flexionada é sempre melhor', 'Que a postura não importa em nenhuma situação'], explain: '"Coluna perfeitamente reta" não é regra absoluta; controle, progressão e tolerância individual continuam importantes.', ref: 'saraceni2020' },
  { id: 'c10', level: 5, topic: 'Evidência', prompt: 'Na cadeira extensora, inclinar o encosto (quadril menos flexionado) resultou em…', correct: 'Mais hipertrofia do reto femoral', wrong: ['Menos hipertrofia em todo o quadríceps', 'Hipertrofia apenas dos isquiotibiais', 'Nenhuma diferença em nenhum músculo'], explain: 'Com o quadril estendido o reto femoral fica mais alongado.', ref: 'larsen2025rf', exId: 'cadeira-extensora' },
  { id: 'c11', level: 5, topic: 'Evidência', prompt: 'Sobre amplitude parcial, a meta-análise de Wolf et al. (2023) sugeriu que…', correct: 'Parciais feitas com o músculo alongado podem ser tão boas quanto a amplitude completa para hipertrofia', wrong: ['Qualquer parcial é sempre superior', 'Parciais nunca geram hipertrofia', 'A amplitude não influencia em nada'], explain: 'No geral a amplitude completa teve vantagem pequena; o trecho alongado parece ser o mais importante.', ref: 'wolf2023' },
  { id: 'c12', level: 5, topic: 'Evidência', prompt: 'Elevação lateral com halter vs. com cabo (Larsen et al., 2025):', correct: 'Produziram hipertrofia semelhante do deltoide lateral', wrong: ['Só o cabo gerou hipertrofia', 'Só o halter gerou hipertrofia', 'O cabo causou mais lesões'], explain: 'Diferenças na curva de resistência nem sempre se traduzem em resultados diferentes.', ref: 'larsen2025lr', exId: 'elevacao-lateral' },
];

// ------------------------------------------------------------------ geração a partir dos dados
const shuffle = <T,>(arr: T[], rnd: () => number): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const involved = (e: Exercise) => new Set([...e.primary, ...e.secondary, ...e.stabilizers].map((m) => m.muscle));

function generated(rnd: () => number): Authored[] {
  const out: Authored[] = [];
  const groupLabels = [...new Set(EXERCISES.map((e) => GROUP_BY_ID[e.group].label))];
  for (const e of EXERCISES) {
    // nível 1: grupo muscular
    out.push({
      id: `g-grp-${e.id}`, level: 1, topic: 'Grupos musculares', exId: e.id,
      prompt: `Qual grupo muscular é o foco do exercício “${e.name}”?`,
      correct: GROUP_BY_ID[e.group].label,
      wrong: shuffle(groupLabels.filter((g) => g !== GROUP_BY_ID[e.group].label), rnd).slice(0, 3),
      explain: e.summary,
    });
    // nível 2: músculo principal
    const inv = involved(e);
    const notInv = (Object.keys(MUSCLE_BY_ID) as (keyof typeof MUSCLE_BY_ID)[]).filter((m) => !inv.has(m));
    const prim = e.primary[Math.floor(rnd() * e.primary.length)];
    out.push({
      id: `g-prim-${e.id}`, level: 2, topic: 'Músculos', exId: e.id,
      prompt: `Qual destes músculos é um dos PRINCIPAIS no exercício “${e.name}”?`,
      correct: MUSCLE_BY_ID[prim.muscle].name,
      wrong: shuffle(notInv, rnd).slice(0, 3).map((m) => MUSCLE_BY_ID[m].name),
      explain: prim.why,
    });
    // nível 3: correção de erro
    const err = e.errors[Math.floor(rnd() * e.errors.length)];
    const others = EXERCISES.filter((o) => o.group !== e.group).flatMap((o) => o.errors.map((x) => x.fix)).filter((f) => f.length > 30 && f !== err.fix);
    out.push({
      id: `g-fix-${e.id}`, level: 3, topic: 'Correções', exId: e.id,
      prompt: `No “${e.name}”, qual a correção para este erro: “${err.error}”?`,
      correct: err.fix,
      wrong: shuffle(others, rnd).slice(0, 3),
      explain: err.why,
    });
    // nível 4: plano de movimento
    const ja = e.jointActions.find((j) => j.plane !== 'multiplanar' && !/isometria|mantid/i.test(j.action));
    if (ja) {
      out.push({
        id: `g-plane-${e.id}`, level: 4, topic: 'Planos de movimento', exId: e.id,
        prompt: `No “${e.name}”, em que plano ocorre a ação “${ja.action.toLowerCase()}” (${ja.joint.toLowerCase()})?`,
        correct: PLANE_LABEL[ja.plane],
        wrong: ['Sagital', 'Frontal', 'Transverso'].filter((p) => p !== PLANE_LABEL[ja.plane]),
        explain: `Eixo de rotação: ${ja.axis}. ${e.biomechanics.overview}`,
      });
    }
    // nível 5: por que um músculo participa
    const sec = [...e.secondary, ...e.stabilizers].filter((m) => m.why.length > 30);
    if (sec.length) {
      const m = sec[Math.floor(rnd() * sec.length)];
      const otherWhys = EXERCISES.filter((o) => o.group !== e.group)
        .flatMap((o) => [...o.primary, ...o.secondary].filter((x) => x.muscle !== m.muscle).map((x) => x.why))
        .filter((w) => w.length > 30);
      out.push({
        id: `g-why-${e.id}`, level: 5, topic: 'Função muscular', exId: e.id,
        prompt: `Por que o músculo “${MUSCLE_BY_ID[m.muscle].name}” participa do “${e.name}”?`,
        correct: m.why,
        wrong: shuffle(otherWhys, rnd).slice(0, 3),
        explain: `Papel: ${e.secondary.includes(m) ? 'sinergista (secundário)' : 'estabilizador'}. ${m.why}`,
      });
    }
  }
  return out;
}

function finalize(a: Authored, rnd: () => number): Question {
  const options = shuffle([a.correct, ...a.wrong.slice(0, 3)], rnd);
  const { correct, wrong: _w, ...rest } = a;
  void _w;
  return { ...rest, options, answer: options.indexOf(correct) };
}

export function mulberry(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Monta uma rodada: metade perguntas escritas, metade geradas a partir da ficha dos exercícios. */
export function buildRound(level: 1 | 2 | 3 | 4 | 5, size = 8, seed = Date.now()): Question[] {
  const rnd = mulberry(seed);
  const authored = shuffle(A.filter((q) => q.level === level), rnd);
  const gen = shuffle(generated(rnd).filter((q) => q.level === level), rnd);
  const nA = Math.min(authored.length, Math.ceil(size * 0.6));
  const picked = [...authored.slice(0, nA), ...gen.slice(0, size - nA)];
  return shuffle(picked, rnd).map((q) => finalize(q, rnd));
}

export const AUTHORED_COUNT = A.length;
export const __all = (seed = 1) => {
  const rnd = mulberry(seed);
  return [...A, ...generated(rnd)].map((q) => finalize(q, rnd));
};
