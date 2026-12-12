/**
 * Desafios: situações da academia em que o jogador escolhe a melhor orientação.
 * Cada alternativa tem um comentário. As respostas evitam receitas universais:
 * a "melhor" opção é a mais segura e bem fundamentada para o caso descrito.
 */
export interface ChallengeOption {
  text: string;
  ok?: boolean;
  note: string;
}
export interface ChallengeDef {
  id: string;
  tier: 1 | 2 | 3;
  title: string;
  situation: string;
  exId?: string;
  options: ChallengeOption[];
  explain: string;
  refs?: string[];
}

export const CHALLENGES: ChallengeDef[] = [
  // ------------------------------------------------------------------ nível 1
  {
    id: 'carga-inicial', tier: 1, title: 'Primeiro dia no supino', exId: 'supino-reto',
    situation: 'Ana está começando e pergunta quanto peso deve usar no supino reto.',
    options: [
      { text: 'Começar com uma carga que permita aprender a técnica com folga e aumentar aos poucos.', ok: true, note: 'Aprender o padrão com carga controlável e progredir gradualmente é a base do treino.' },
      { text: 'Testar a carga máxima (1RM) logo na primeira semana, sozinha.', note: 'Teste máximo sem técnica e sem segurança aumenta o risco e não é necessário para começar.' },
      { text: 'Usar o mesmo peso que uma amiga experiente usa.', note: 'Cada pessoa tem força, experiência e anatomia diferentes.' },
      { text: 'Usar a maior carga possível para crescer mais rápido.', note: 'Carga excessiva costuma piorar a técnica; iniciantes progridem bem com cargas moderadas.' },
    ],
    explain: 'A sobrecarga progressiva deve ser individualizada. No início, o objetivo principal é aprender o movimento com controle.',
    refs: ['acsm2009', 'acsm2026'],
  },
  {
    id: 'dor-aguda', tier: 1, title: 'Pontada no joelho', exId: 'agachamento-livre',
    situation: 'No meio de uma série de agachamento, Bruno sente uma pontada aguda no joelho.',
    options: [
      { text: 'Interromper o exercício e, se a dor persistir, procurar avaliação profissional.', ok: true, note: 'Dor aguda e localizada na articulação é sinal de alerta, não parte normal do esforço.' },
      { text: 'Terminar a série para não perder o treino.', note: 'Continuar com dor aguda pode agravar uma lesão.' },
      { text: 'Aumentar a carga para "fortalecer" o joelho.', note: 'Aumentar a carga com dor aguda é o oposto do recomendado.' },
      { text: 'Tomar um analgésico e seguir normalmente.', note: 'Mascarar a dor não resolve a causa e tira um sinal de proteção.' },
    ],
    explain: 'Ardência e cansaço muscular são esperados. Dor aguda, estalo com dor, inchaço, formigamento ou dor irradiada são motivos para parar.',
  },
  {
    id: 'dor-tardia', tier: 1, title: 'Dolorida depois do treino',
    situation: 'Carla começou a treinar e, dois dias depois do primeiro treino de pernas, sente as coxas doloridas ao descer escadas.',
    options: [
      { text: 'Provavelmente é dor muscular tardia; costuma melhorar em poucos dias, e o volume pode ser ajustado.', ok: true, note: 'É comum após esforços novos, sobretudo excêntricos, e regride espontaneamente.' },
      { text: 'É sinal de lesão: deve parar de treinar por um mês.', note: 'A dor tardia típica não é lesão; uma pausa longa é desnecessária na maioria dos casos.' },
      { text: 'Treinar o dobro amanhã para "acostumar".', note: 'Aumentar muito o volume com o músculo dolorido tende a piorar a recuperação.' },
      { text: 'Significa que o treino não funcionou.', note: 'A dor tardia não mede eficiência do treino; ela diminui conforme o corpo se adapta.' },
    ],
    explain: 'A dor muscular de início tardio aparece 1–3 dias após esforços novos e pode reduzir temporariamente força e amplitude. Dor que piora muito, inchaço importante ou urina escura pedem avaliação médica.',
    refs: ['cheung2003'],
  },
  {
    id: 'supino-sozinho', tier: 1, title: 'Supino pesado sem parceiro', exId: 'supino-reto',
    situation: 'Diego quer treinar supino pesado sozinho, sem ninguém por perto para ajudar.',
    options: [
      { text: 'Usar suportes com travas de segurança (ou o Smith) e não levar à falha sem proteção.', ok: true, note: 'As travas dão onde apoiar a barra se a repetição não sair.' },
      { text: 'Usar a pegada sem polegar para ter mais controle.', note: 'Sem o polegar, a barra pode escorregar das mãos — é mais perigoso.' },
      { text: 'Fazer sem travas; é só não falhar.', note: 'Falhas inesperadas acontecem, especialmente com fadiga.' },
      { text: 'Prender a respiração durante toda a série.', note: 'Apneias longas aumentam muito a pressão arterial e não substituem a segurança do equipamento.' },
    ],
    explain: 'Ao treinar perto da falha, tenha um spotter ou equipamento que interrompa a barra.',
    refs: ['nsca'],
  },
  {
    id: 'lateral-impulso', tier: 1, title: 'Elevação lateral com "embalo"', exId: 'elevacao-lateral',
    situation: 'Elisa faz elevação lateral encolhendo os ombros e balançando o tronco a cada repetição.',
    options: [
      { text: 'Reduzir a carga e subir controlando, sem impulso, até a linha dos ombros.', ok: true, note: 'Assim o deltoide lateral volta a fazer o trabalho principal.' },
      { text: 'Aumentar a carga para compensar o embalo.', note: 'Mais carga piora a compensação.' },
      { text: 'Fazer mais rápido para terminar antes de cansar.', note: 'Velocidade alta aumenta o impulso e reduz o controle.' },
      { text: 'Subir os halteres acima da cabeça.', note: 'Isso muda o exercício e não corrige o problema.' },
    ],
    explain: 'Encolher os ombros indica trapézio superior dominando; balançar indica impulso. Ambos costumam vir de carga alta demais.',
  },
  {
    id: 'falha-sempre', tier: 1, title: 'Até não aguentar mais?',
    situation: 'Felipe pergunta se precisa levar todas as séries até a falha total para ganhar músculo.',
    options: [
      { text: 'Não necessariamente: parar algumas repetições antes da falha também funciona, e isso pode ser ajustado.', ok: true, note: 'A falha não mostrou vantagem clara sobre parar perto dela.' },
      { text: 'Sim: sem falha não existe hipertrofia.', note: 'A evidência não sustenta essa afirmação.' },
      { text: 'Sim, e quanto mais pesado e mais vezes, melhor.', note: 'Falha frequente com cargas altas aumenta fadiga e risco técnico.' },
      { text: 'Não: o ideal é parar muito longe da falha sempre.', note: 'Séries muito longe da falha tendem a estimular menos.' },
    ],
    explain: 'Treinar próximo da falha parece importante, mas chegar à falha em todas as séries não é obrigatório. Em exercícios complexos, parar antes ajuda a manter a técnica.',
    refs: ['refalo2023'],
  },
  {
    id: 'hipertensao', tier: 1, title: 'Pressão alta controlada',
    situation: 'Gabi tem hipertensão controlada com medicação e quer começar musculação.',
    options: [
      { text: 'Buscar liberação médica, evitar segurar o ar por longos períodos e progredir com orientação.', ok: true, note: 'O treino de força pode ser muito benéfico, com cuidados individualizados.' },
      { text: 'Musculação é proibida para quem tem pressão alta.', note: 'Com acompanhamento, o treino de força costuma ser indicado e seguro.' },
      { text: 'Treinar sempre com cargas máximas e prendendo o ar.', note: 'Apneias longas com carga máxima elevam muito a pressão.' },
      { text: 'Ignorar a condição: o remédio já resolve tudo.', note: 'A condição deve ser considerada no planejamento.' },
    ],
    explain: 'A manobra de Valsalva aumenta a pressão intra-abdominal e a arterial; pessoas com risco cardiovascular devem usá-la com cautela e orientação.',
    refs: ['hackett2013', 'who2020'],
  },
  // ------------------------------------------------------------------ nível 2
  {
    id: 'peito-superior', tier: 2, title: 'Ênfase no peitoral superior', exId: 'supino-inclinado-halteres',
    situation: 'Henrique quer dar mais ênfase à porção superior (clavicular) do peitoral.',
    options: [
      { text: 'Incluir um supino inclinado com cerca de 15–30° de inclinação.', ok: true, note: 'Nessa faixa, a porção clavicular foi mais ativa e cresceu mais em iniciantes.' },
      { text: 'Fazer supino com o banco a 75°.', note: 'Inclinações muito altas transferem o trabalho para o deltoide anterior.' },
      { text: 'Fazer apenas supino declinado.', note: 'O declinado favorece as fibras inferiores.' },
      { text: 'Só aumentar a carga no peck deck.', note: 'O voador trabalha as duas porções, sem ênfase clara na superior.' },
    ],
    explain: 'A inclinação muda a direção do empurrar em relação às fibras. Acima de ~45°, o deltoide anterior passa a predominar.',
    refs: ['rodriguez2020', 'chaves2020'],
  },
  {
    id: 'joelho-pe', tier: 2, title: 'Joelho além da ponta do pé', exId: 'agachamento-livre',
    situation: 'No agachamento, os joelhos de Isabela passam um pouco da ponta dos pés. Ela não sente dor e os joelhos acompanham a direção dos pés.',
    options: [
      { text: 'Não é necessariamente um erro; o importante é o alinhamento joelho–pé e o controle.', ok: true, note: 'Impedir o avanço do joelho desloca a exigência para o quadril e aumenta a inclinação do tronco.' },
      { text: 'Impedir sempre, inclinando o tronco ao máximo.', note: 'Isso aumenta muito o torque no quadril e na lombar.' },
      { text: 'Proibir o agachamento.', note: 'Não há motivo para isso no caso descrito.' },
      { text: 'Juntar os pés para os joelhos não avançarem.', note: 'A base estreita não resolve e pode reduzir a estabilidade.' },
    ],
    explain: 'Quanto o joelho avança depende das proporções do corpo, da mobilidade do tornozelo e da posição da barra.',
    refs: ['fry2003', 'hartmann2013'],
  },
  {
    id: 'gastrocnemio', tier: 2, title: 'Foco no gastrocnêmio', exId: 'panturrilha-em-pe',
    situation: 'João quer priorizar o gastrocnêmio (a "batata" da perna).',
    options: [
      { text: 'Priorizar a panturrilha em pé, com o joelho estendido.', ok: true, note: 'Com o joelho estendido o gastrocnêmio fica alongado e trabalha mais.' },
      { text: 'Fazer só a panturrilha sentado.', note: 'Com o joelho flexionado, o gastrocnêmio fica encurtado e contribui pouco.' },
      { text: 'Fazer mesa flexora.', note: 'A mesa flexora trabalha os isquiotibiais (o gastrocnêmio participa pouco).' },
      { text: 'Fazer repetições curtas e muito rápidas.', note: 'Repetições rápidas usam a elasticidade do tendão e reduzem a amplitude.' },
    ],
    explain: 'Em 12 semanas, a versão em pé aumentou bem mais o gastrocnêmio; o sóleo cresceu de forma parecida nas duas.',
    refs: ['kinoshita2023'],
  },
  {
    id: 'isquios', tier: 2, title: 'Cadeira ou mesa flexora?', exId: 'cadeira-flexora',
    situation: 'Karina quer mais estímulo para os isquiotibiais e a academia tem cadeira flexora e mesa flexora.',
    options: [
      { text: 'Dar preferência à cadeira flexora, que mantém os isquiotibiais mais alongados — sem descartar a mesa.', ok: true, note: 'Num estudo de 12 semanas, a versão sentada gerou mais hipertrofia.' },
      { text: 'Só a mesa flexora funciona para os isquiotibiais.', note: 'As duas funcionam; a sentada mostrou vantagem.' },
      { text: 'Trocar ambas por cadeira extensora.', note: 'A extensora trabalha o quadríceps, não os isquiotibiais.' },
      { text: 'Fazer meia amplitude na mesa para não cansar.', note: 'Reduzir a amplitude diminui o estímulo.' },
    ],
    explain: 'Os isquiotibiais cruzam quadril e joelho. Sentado, o quadril flexionado os deixa mais longos durante o exercício.',
    refs: ['maeo2021'],
  },
  {
    id: 'cabeca-longa', tier: 2, title: 'Cabeça longa do tríceps', exId: 'triceps-frances',
    situation: 'Lucas treina tríceps só na polia com o braço ao lado do corpo e quer trabalhar melhor a cabeça longa.',
    options: [
      { text: 'Incluir uma extensão de cotovelo acima da cabeça, como o tríceps francês.', ok: true, note: 'Com o braço elevado, a cabeça longa fica alongada e cresceu mais num ensaio.' },
      { text: 'Aumentar só a carga na polia.', note: 'Ajuda, mas não muda o comprimento da cabeça longa.' },
      { text: 'Fazer rosca direta.', note: 'Rosca trabalha os flexores do cotovelo, não o tríceps.' },
      { text: 'Fazer só flexões de punho.', note: 'Não envolve o tríceps.' },
    ],
    explain: 'A extensão acima da cabeça gerou cerca de 1,4 vez mais hipertrofia total do tríceps, com maior efeito na cabeça longa.',
    refs: ['maeo2023'],
  },
  {
    id: 'puxada-nuca', tier: 2, title: 'Puxada que incomoda o ombro', exId: 'puxada-alta',
    situation: 'Marina sente dor no ombro ao fazer a puxada por trás da nuca.',
    options: [
      { text: 'Trocar para a puxada pela frente e, se a dor continuar, procurar avaliação.', ok: true, note: 'A versão pela frente teve ativação igual ou maior e exige menos do ombro.' },
      { text: 'Insistir para "acostumar" o ombro.', note: 'Insistir num movimento doloroso não é recomendado.' },
      { text: 'Aumentar a carga e diminuir as repetições.', note: 'Isso tende a aumentar o estresse no ombro.' },
      { text: 'Parar todo treino de costas para sempre.', note: 'Existem alternativas confortáveis; a dor deve ser avaliada.' },
    ],
    explain: 'Por trás da nuca exige abdução e rotação externa extremas com o pescoço flexionado, sem ganho de ativação.',
    refs: ['sperandei2009'],
  },
  {
    id: 'leg-pelve', tier: 2, title: 'Leg press profundo demais', exId: 'leg-press-45',
    situation: 'No leg press, Nícolas desce tanto que o quadril sai do encosto e a lombar "enrola".',
    options: [
      { text: 'Reduzir a amplitude até onde a pelve fica apoiada.', ok: true, note: 'A profundidade útil é a que mantém a pelve no encosto.' },
      { text: 'Descer ainda mais para ganhar amplitude.', note: 'A amplitude extra viria da lombar, sob carga alta.' },
      { text: 'Travar os joelhos no topo para descansar.', note: 'Não resolve o problema e pode sobrecarregar o joelho estendido.' },
      { text: 'Tirar as mãos dos pegadores.', note: 'Os pegadores ajudam a manter a pelve apoiada.' },
    ],
    explain: 'A amplitude é individual: depende da mobilidade do quadril e da posição dos pés.',
  },
  // ------------------------------------------------------------------ nível 3
  {
    id: 'emg', tier: 3, title: 'O exercício com "maior ativação"',
    situation: 'Pedro leu que um exercício teve a maior ativação na eletromiografia (EMG) e quer fazer só ele.',
    options: [
      { text: 'EMG mostra atividade momentânea e não garante mais hipertrofia; combine exercícios e foque em progressão.', ok: true, note: 'Ensaios de treinamento medem crescimento; EMG não.' },
      { text: 'Fazer só esse exercício, que é comprovadamente o melhor.', note: 'Maior sinal elétrico não significa melhor resultado a longo prazo.' },
      { text: 'EMG não tem nenhuma utilidade.', note: 'É útil para entender coordenação e participação muscular, com limitações.' },
      { text: 'Escolher exercícios só pela sensação de "queimação".', note: 'A sensação também não é um bom indicador isolado.' },
    ],
    explain: 'Para decidir sobre hipertrofia, ensaios de treinamento e meta-análises pesam mais que estudos de EMG.',
  },
  {
    id: 'carga-leve', tier: 3, title: 'Sem cargas altas',
    situation: 'Rafaela tem uma limitação articular que impede cargas altas, mas quer ganhar massa muscular.',
    options: [
      { text: 'Cargas mais leves levadas próximo da falha também podem gerar hipertrofia — com orientação profissional.', ok: true, note: 'Com séries até perto da falha, a hipertrofia foi semelhante entre cargas baixas e altas.' },
      { text: 'Sem cargas altas não existe hipertrofia.', note: 'A evidência mostra o contrário.' },
      { text: 'Ignorar a limitação e usar cargas altas.', note: 'Desrespeitar a limitação aumenta o risco.' },
      { text: 'Fazer só alongamentos.', note: 'Alongamento não substitui o treino de força.' },
    ],
    explain: 'A força máxima melhora mais com cargas altas, mas a hipertrofia pode ser buscada com faixas variadas de carga.',
    refs: ['lopez2021', 'schoenfeld2017load'],
  },
  {
    id: 'profundidade', tier: 3, title: 'Mais glúteo no agachamento', exId: 'agachamento-livre',
    situation: 'Samuel faz agachamento só até a metade e quer estimular mais os glúteos.',
    options: [
      { text: 'Se tiver mobilidade e controle, aumentar a profundidade de forma progressiva.', ok: true, note: 'O agachamento completo aumentou mais glúteo máximo e adutores.' },
      { text: 'Fazer ainda menos amplitude com mais carga.', note: 'Reduz o alongamento do glúteo sob carga.' },
      { text: 'Glúteo não trabalha no agachamento.', note: 'Trabalha — mais ainda nas profundidades maiores.' },
      { text: 'Trocar por cadeira extensora.', note: 'A extensora não envolve a extensão do quadril.' },
    ],
    explain: 'A profundidade deve ser construída aos poucos, respeitando a mobilidade e o controle da coluna.',
    refs: ['kubo2019', 'hartmann2013'],
  },
  {
    id: 'lombar-flexao', tier: 3, title: 'Medo de curvar a coluna',
    situation: 'Tânia arredondou levemente a lombar ao pegar uma caixa leve e ficou com medo de ter se machucado.',
    options: [
      { text: 'Flexionar a lombar, por si só, não se mostrou causa de dor; com cargas altas, controle e progressão continuam importantes.', ok: true, note: 'A revisão não encontrou associação; faltam estudos com cargas altas.' },
      { text: 'Qualquer flexão da coluna causa hérnia de disco.', note: 'Essa afirmação não é sustentada pela evidência.' },
      { text: 'Nunca mais levantar objetos do chão.', note: 'Evitar movimentos do dia a dia não é recomendado.' },
      { text: 'Levantar sempre com a coluna o mais curvada possível.', note: 'A revisão não sugere que flexionar seja melhor; com carga alta, controle importa.' },
    ],
    explain: '"Coluna sempre perfeitamente reta" não é regra absoluta; tolerância e preparo individual contam.',
    refs: ['saraceni2020'],
  },
  {
    id: 'volume', tier: 3, title: 'Quantas séries?',
    situation: 'Ulisses quer saber quantas séries por semana deve fazer para cada músculo.',
    options: [
      { text: 'Depende do objetivo, da experiência e da recuperação; mais volume tende a ajudar até certo ponto e deve ser ajustado.', ok: true, note: 'Há relação dose-resposta, mas não um número mágico para todos.' },
      { text: 'Exatamente 10 séries para todo mundo.', note: 'Não existe número único válido para todas as pessoas.' },
      { text: 'Quanto mais, melhor, sem limite.', note: 'Recuperação e tempo limitam o volume útil.' },
      { text: 'Volume não importa, só a carga.', note: 'Volume é uma das variáveis mais estudadas para hipertrofia.' },
    ],
    explain: 'Mais séries semanais se associaram a mais hipertrofia; diretrizes recentes destacam individualização e consistência.',
    refs: ['schoenfeld2017vol', 'acsm2026'],
  },
  {
    id: 'frequencia', tier: 3, title: 'Uma ou duas vezes por semana?',
    situation: 'Vitória treina cada músculo uma vez por semana e quer saber se dividir em dois dias ajudaria.',
    options: [
      { text: 'Distribuir o volume em 2 dias tende a favorecer a hipertrofia, mas volume total e consistência pesam mais.', ok: true, note: 'É uma boa estratégia, não uma obrigação.' },
      { text: 'Frequência não influencia nada.', note: 'Treinar ≥2×/semana tendeu a favorecer a hipertrofia.' },
      { text: 'Precisa treinar o mesmo músculo todos os dias.', note: 'Não é necessário e pode prejudicar a recuperação.' },
      { text: 'Uma vez por semana não gera nenhum resultado.', note: 'Também gera resultado; a diferença é modesta.' },
    ],
    explain: 'A frequência é uma forma de organizar o volume semanal.',
    refs: ['schoenfeld2016freq'],
  },
  {
    id: 'halter-cabo', tier: 3, title: 'Halter ou cabo na elevação lateral?', exId: 'elevacao-lateral',
    situation: 'Wagner quer saber se a elevação lateral no cabo é "melhor" que com halteres.',
    options: [
      { text: 'As duas produziram hipertrofia semelhante; escolha pela preferência, conforto e disponibilidade.', ok: true, note: 'Um estudo recente não encontrou diferença no deltoide lateral.' },
      { text: 'O cabo é sempre superior por ter tensão constante.', note: 'A curva é diferente, mas o resultado foi semelhante.' },
      { text: 'Halteres não funcionam para os ombros.', note: 'Funcionam — produziram hipertrofia semelhante.' },
      { text: 'Só máquinas geram hipertrofia.', note: 'Pesos livres, cabos e máquinas podem ser eficazes.' },
    ],
    explain: 'Diferenças teóricas na curva de resistência nem sempre se traduzem em diferenças práticas.',
    refs: ['larsen2025lr'],
  },
  {
    id: 'lombar-remada', tier: 3, title: 'Remada com dor lombar', exId: 'remada-curvada',
    situation: 'Xavier tem dor lombar crônica e quer fazer remada curvada pesada.',
    options: [
      { text: 'Preferir remadas com apoio (máquina articulada ou remada baixa) e buscar orientação profissional.', ok: true, note: 'A remada curvada gerou a maior carga lombar entre as remadas testadas.' },
      { text: 'Fazer a curvada ainda mais pesada para fortalecer a lombar.', note: 'Carga alta numa região sensível aumenta o risco de piora.' },
      { text: 'Fazer a curvada com a coluna arredondada.', note: 'Aumenta a exigência dos tecidos passivos sob carga.' },
      { text: 'Não treinar costas.', note: 'Existem opções com pouca demanda lombar.' },
    ],
    explain: 'Remadas com apoio de peito ou sentadas treinam as costas com pouca exigência para a lombar.',
    refs: ['fenwick2009'],
  },
  {
    id: 'scott-tendao', tier: 3, title: 'Incômodo na rosca Scott', exId: 'rosca-scott',
    situation: 'Yara sente a dobra do cotovelo "puxar" no fundo da rosca Scott quando usa carga alta.',
    options: [
      { text: 'Reduzir a carga, controlar a descida e parar logo antes da extensão total; se persistir, buscar avaliação.', ok: true, note: 'No Scott, a maior carga fica justamente perto da extensão do cotovelo.' },
      { text: 'Soltar a barra no fundo para aliviar.', note: 'O tranco no cotovelo estendido é o pior cenário.' },
      { text: 'Aumentar a carga para "fortalecer o tendão" rapidamente.', note: 'Progressão abrupta com sintomas aumenta o risco.' },
      { text: 'Fazer só a metade final do movimento, sempre.', note: 'Evitar a parte alongada perde parte do estímulo; ajustar carga é a primeira medida.' },
    ],
    explain: 'Sintomas articulares ou de tendão pedem ajuste de carga e amplitude e, se persistirem, avaliação.',
    refs: ['sato2021'],
  },
];
