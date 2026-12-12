/** Estações da academia 3D: cada uma reúne os exercícios feitos naquele equipamento. */
export interface StationDef {
  id: string;
  name: string;
  desc: string;
  adjust: string;
  exercises: string[]; // o primeiro é o exibido por padrão
  pos: [number, number]; // x, z no piso da academia (m)
}

export const STATIONS: StationDef[] = [
  { id: 'supino', name: 'Bancos de supino', desc: 'Banco reto com suportes e bancos ajustáveis (reto, inclinado e declinado).', adjust: 'Ajuste a inclinação antes de pegar os pesos e posicione os olhos sob a barra no suporte.', exercises: ['supino-reto', 'supino-inclinado-halteres', 'supino-declinado', 'crucifixo', 'pullover', 'triceps-testa'], pos: [-8.4, -6.2] },
  { id: 'gaiola', name: 'Gaiola (rack) e barra livre', desc: 'Estrutura com suportes e barras de segurança para exercícios com barra.', adjust: 'Barra na altura do meio do peito; barras de segurança logo abaixo da menor altura que a barra atingirá.', exercises: ['agachamento-livre', 'remada-curvada', 'stiff', 'terra-romeno', 'rosca-direta'], pos: [-2.8, -6.2] },
  { id: 'smith', name: 'Smith', desc: 'Barra presa a trilhos verticais, com travas em várias alturas.', adjust: 'Regule as travas antes de começar; destrave girando os punhos.', exercises: ['agachamento-smith'], pos: [2.8, -6.2] },
  { id: 'legpress', name: 'Leg press 45°', desc: 'Plataforma que corre num trilho inclinado, com encosto ajustável.', adjust: 'Quadril e costas apoiados; destrave as travas laterais com a plataforma na posição inicial.', exercises: ['leg-press-45'], pos: [8.4, -6.2] },
  { id: 'halteres', name: 'Área de halteres', desc: 'Pares de halteres e espaço livre para exercícios em pé ou sentado.', adjust: 'Pegue e devolva os halteres com a coluna neutra, dobrando os joelhos.', exercises: ['rosca-alternada', 'rosca-martelo', 'elevacao-lateral', 'elevacao-frontal', 'triceps-frances', 'desenvolvimento'], pos: [-8.4, -0.8] },
  { id: 'cabos', name: 'Estação de cabos (crossover)', desc: 'Duas colunas com polias ajustáveis em altura e vários pegadores.', adjust: 'A altura da polia define a direção da força: escolha conforme o exercício.', exercises: ['crossover', 'triceps-corda', 'triceps-polia', 'abdominal-polia', 'rosca-bayesiana'], pos: [-2.8, -0.8] },
  { id: 'puxada', name: 'Puxador e barra fixa', desc: 'Polia alta com apoio de coxas e barra fixa para puxadas com o peso do corpo.', adjust: 'Prenda bem as coxas no apoio; a barra deve ser alcançada com os braços estendidos.', exercises: ['puxada-alta', 'barra-fixa'], pos: [2.8, -0.8] },
  { id: 'remada', name: 'Remadas', desc: 'Remada baixa no cabo e remada articulada com apoio de peito.', adjust: 'Na articulada, ajuste o banco para alcançar os pegadores com os braços estendidos.', exercises: ['remada-baixa', 'remada-articulada'], pos: [8.4, -0.8] },
  { id: 'voador', name: 'Voador (peck deck)', desc: 'Máquina de adução e abdução horizontal com braços ajustáveis.', adjust: 'Mãos na altura do peito; ajuste a amplitude inicial e a posição (normal ou inversa).', exercises: ['peck-deck', 'crucifixo-inverso'], pos: [-8.4, 4.6] },
  { id: 'cadeiras', name: 'Extensora e flexoras', desc: 'Cadeira extensora, cadeira flexora e mesa flexora.', adjust: 'Alinhe o joelho ao eixo da máquina e o rolo logo acima do tornozelo.', exercises: ['cadeira-extensora', 'cadeira-flexora', 'mesa-flexora'], pos: [-2.8, 4.6] },
  { id: 'panturrilha', name: 'Panturrilhas', desc: 'Máquinas de panturrilha em pé e sentado.', adjust: 'Ponta dos pés no degrau, calcanhares livres para descer.', exercises: ['panturrilha-em-pe', 'panturrilha-sentado'], pos: [2.8, 4.6] },
  { id: 'scott', name: 'Banco Scott', desc: 'Banco com almofada inclinada para apoiar os braços.', adjust: 'Axilas no topo da almofada; braços totalmente apoiados.', exercises: ['rosca-scott'], pos: [8.4, 4.6] },
  { id: 'colchonete', name: 'Área de colchonetes', desc: 'Espaço para exercícios no chão.', adjust: 'Use um colchonete firme e mantenha a área livre ao redor.', exercises: ['prancha', 'abdominal-reto', 'elevacao-pernas'], pos: [0, 9.2] },
];
