# Gym Academy — o jogo que ensina musculação

Jogo educativo para navegador que ensina a execução correta de 39 exercícios de musculação com demonstrações 3D
animadas, ficha técnica completa, biomecânica explicada com gráficos calculados a partir do próprio movimento,
modos de jogo e uma academia 3D explorável.

## Como rodar

Requisitos: **Node.js 20 ou superior** (testado com Node 22) e um navegador com WebGL 2 — Google Chrome ou Microsoft Edge atualizados.

```bash
npm install        # instala as dependências
npm run dev        # servidor de desenvolvimento em http://localhost:5173
```

Para gerar a versão final (arquivos estáticos em `dist/`):

```bash
npm run build      # verifica os tipos e gera dist/
npm run preview    # serve dist/ em http://localhost:4173
```

A pasta `dist/` pode ser publicada em qualquer hospedagem estática (Netlify, Vercel, GitHub Pages, S3…): as rotas usam
`#hash`, então não é preciso configurar o servidor. Abrir `dist/index.html` direto pelo explorador de arquivos (`file://`)
não funciona no Chrome/Edge, porque o navegador bloqueia módulos JavaScript nesse modo — use `npm run preview` ou um servidor estático.

Outros comandos:

```bash
npm test           # testes automatizados (Vitest)
npm run typecheck  # só a checagem de tipos
```

## O que tem no jogo

| Área | O que faz |
| --- | --- |
| **Biblioteca** (`#biblioteca`) | 39 exercícios em 9 grupos musculares, busca por nome, músculo ou equipamento. |
| **Demonstração 3D** (`#ex-<id>`) | Personagem 3D com músculos (principal/secundário/estabilizador), play/pausa, ¼× a 1,5×, avanço posição por posição, linha do tempo por fases (concêntrica, excêntrica, isometria), respiração, vistas frente/lado/diagonal/costas + câmera livre, trajetória da carga, braço de momento ao vivo, ângulos articulares e comprimento muscular em tempo real. |
| **Ficha técnica** | Execução, músculos (com o porquê de cada um), ações articulares com plano e eixo, braço de momento, curva de resistência, alongamento sob carga (com gráficos sincronizados), erros comuns com correção — vários deles visíveis em 3D ao lado da execução correta —, dicas, variações, vantagens/limitações, segurança e referências. |
| **Atlas muscular** (`#atlas`) | 33 músculos com origem, inserção, ações e onde trabalham; seleção no modelo 3D ou no mapa 2D. |
| **Biomecânica** (`#conceitos`) | 8 lições interativas: planos e eixos (com planos 3D), simulador de torque, curvas de resistência, comprimento muscular, amplitude (controle de profundidade do agachamento), variáveis do treino, estabilidade/respiração e segurança. |
| **Quiz** (`#quiz`) | 5 níveis progressivos (fundamentos → ciência), perguntas escritas e geradas a partir das fichas, com explicação e fonte. |
| **Identifique o erro** (`#erro`) | A demonstração mostra um erro técnico (ou uma execução correta); depois da resposta, compare com o “fantasma” da execução certa. |
| **Monte a execução** (`#montar`) | Ordene a preparação e as etapas do exercício. |
| **Desafio** (`#desafio`) | Situações reais da academia em três níveis; cada alternativa tem comentário. |
| **Academia 3D** (`#academia`) | 13 estações com aparelhos e pessoas treinando; clique para ver o que treinar em cada uma. |
| **Perfil** (`#perfil`) | XP, níveis (Novato → Lenda do Ferro), 17 conquistas e estatísticas. |

## Arquitetura

```
src/
  engine/        motor de movimento (sem React)
    skeleton.ts    esqueleto, cinemática direta (FK) e inversa analítica de 2 ossos (IK), apoio e equilíbrio
    anim.ts        linha do tempo de poses-chave, interpolação, variações com erro (modifyAnim)
    analysis.ts    ângulos articulares, braço de momento, torque relativo, comprimento muscular
    muscleGeo.ts   trajeto de cada músculo (origem → inserção) sobre os ossos
    player.ts      relógio da demonstração (velocidade, pausa, passo a passo)
  three/         renderização 3D com React Three Fiber
    Mannequin.tsx  corpo + músculos em tubos que se deformam (volume constante) e brilham conforme a fase
    props/         equipamentos procedurais que acompanham o esqueleto (barras, halteres, cabos, máquinas)
  data/          conteúdo
    motion/        poses-chave e fases de cada exercício
    exercises/     ficha técnica de cada exercício (pt-BR)
    muscles.ts     atlas muscular · references.ts  57 referências científicas
  game/          quiz, desafios, estações, níveis e conquistas
  screens/       telas · ui/  componentes · app/  rotas e progresso salvo
tests/           testes de integridade dos dados, do motor e de biomecânica
scripts/         opcionais: capturas de tela e teste de navegação com Playwright (pip install playwright)
```

### Tecnologias

TypeScript, React 19, Three.js, React Three Fiber, `@react-three/drei` (controles de órbita e linhas), Zustand (estado do
progresso), Vite (build), Vitest (testes), lucide-react (ícones) e fontes Big Shoulders Display + Barlow embutidas.

### Decisões em relação às tecnologias sugeridas

**Blender.** Os modelos e as animações não foram feitos no Blender — foram construídos em código, de propósito:

- O personagem é um esqueleto paramétrico com proporções antropométricas; cada exercício é uma sequência de poses-chave
  resolvidas em tempo real por cinemática inversa (mãos na barra, pés no chão, costas no banco). Por isso, as mesmas poses
  alimentam a animação **e** os cálculos: ângulos, braço de momento, curva de resistência e comprimento de cada músculo
  vêm da pose que está na tela.
- Os 33 músculos são objetos separados que se alongam e encurtam com o movimento. Isso permite destacar um músculo, mostrar
  seu papel e medir seu comprimento — o que um modelo com animação “assada” (baked) do Blender não permitiria com a mesma precisão.
- Os erros técnicos são variações das mesmas poses (`modifyAnim`), e a execução correta pode ser sobreposta como “fantasma”.
- Não há arquivos de modelo para baixar: o jogo carrega rápido e roda direto no navegador.

O código está preparado para receber modelos do Blender no futuro: basta exportar um `.glb` com armature cujos ossos sigam os
nomes de `BoneName` (`pelvis`, `thorax`, `upperArmL`…) e copiar as matrizes do `Skeleton` para os ossos do modelo, do mesmo jeito
que o `Mannequin` faz hoje.

**Supabase.** Não foi necessário: o progresso (XP, conquistas, exercícios estudados) é salvo no próprio navegador via
`localStorage`, com proteção para quando o armazenamento não estiver disponível. Para sincronizar entre aparelhos, basta trocar
o objeto `storage` em `src/app/store.ts` por um adaptador do Supabase (autenticação + uma tabela
`progress(user_id uuid primary key, data jsonb, updated_at timestamptz)`), sem mudar o restante do jogo.

## Conteúdo e ciência

- Cada ficha cita suas fontes (aba **Ciência**): meta-análises, revisões, ensaios de treinamento, estudos de EMG e biomecânica,
  diretrizes (ACSM, OMS) e livros-texto de anatomia/cinesiologia. Ensaios e meta-análises recebem mais peso que EMG.
- O jogo evita afirmar que uma variação é superior para todos: quando os estudos mostram diferenças, isso é apresentado
  junto com os limites (população, duração, músculo medido).
- O brilho dos músculos no 3D é **didático** (papel do músculo e fase do movimento), não uma medida de ativação.
- As animações representam uma execução padrão; amplitude, largura de pegada e base variam entre pessoas.
- Conteúdo educativo: não substitui avaliação médica nem a orientação de um profissional de Educação Física.

## Como adicionar um exercício

1. Crie as poses e fases em `src/data/motion/<grupo>.ts` (use os auxiliares de `poseKit.ts`) e registre o id em `motion/index.ts`.
2. Escreva a ficha em `src/data/exercises/<arquivo>.ts` seguindo o tipo `ExerciseContent` (referências por id de `references.ts`).
3. Opcional: adicione erros técnicos (`faults`) e inclua o exercício numa estação em `src/game/stations.ts`.
4. Rode `npm test`: os testes verificam se a ficha está completa, se músculos e referências existem e se as poses são válidas.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie este projeto (branch `main`).
2. No repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. A cada push na `main`, o workflow `.github/workflows/deploy.yml` roda os testes, gera o build e publica.
4. O link fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

O projeto usa `base: './'` e rotas por hash (`#biblioteca` etc.), então funciona em qualquer subpasta sem configuração extra.
