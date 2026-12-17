# V2 — Storyboard narrativo

Documento de direção. Define **o que acontece e por quê** em cada momento da página.
O comportamento temporal correspondente está em [`V2-MOTION-MAP.md`](./V2-MOTION-MAP.md).
As mídias futuras estão em [`V2-ASSETS-PENDING.md`](./V2-ASSETS-PENDING.md).

---

## Premissa

A Ramos Tecnologia é a **protagonista**. O cliente aparece como alguém enfrentando uma
dificuldade real; a Ramos chega com conhecimento, direção e desenvolvimento para resolvê-la.

Isso é transmitido por **narrativa, presença, transformação e competência** — nunca por estética
literal de super-herói, quadrinhos, capas ou personagens.

A página é uma demonstração de si mesma: o visitante deve concluir que _"se a Ramos consegue criar
uma experiência assim para a própria empresa, também pode criar algo extraordinário para o meu negócio."_

---

## Arco em sete atos

| Ato                            | Cenas                           | Tensão          | Papel da Ramos                        |
| ------------------------------ | ------------------------------- | --------------- | ------------------------------------- |
| I — Conflito                   | Hero (cenas 1–3)                | Alta            | Ausente. O problema ocupa a tela.     |
| II — Entrada                   | Hero (cenas 4–6)                | Vira            | **Entra em cena.** Assume a direção.  |
| III — Transformação            | Dores → Soluções                | Média           | Agente que converte cada dificuldade. |
| IV — Capacidade                | Posicionamento · Serviços       | Média           | Demonstra alcance e domínio.          |
| V — Prova                      | Portfólio                       | Média-alta      | Mostra resultado real e verificável.  |
| VI — Confiança                 | Processo · Empresa · Fundadores | Baixa           | Reduz insegurança. Humaniza.          |
| VII — Continuidade e conversão | Suporte · FAQ · Chamada final   | Baixa → decisão | Compromisso de longo prazo e convite. |

---

## Cenas

### 01 · Header

**Função:** presença discreta e navegação sempre disponível.
**Conteúdo:** marca "Ramos Tecnologia"; âncoras Serviços, Projetos, Processo, Fundadores, FAQ;
CTA "Solicitar um projeto".
**Estado inicial:** transparente e integrado ao Hero — a marca existe, mas não compete com a primeira frase.
**Transição:** ao sair do Hero, condensa: fundo sólido, altura menor, hairline inferior, barra de progresso de leitura.
**Mobile:** marca + botão de menu. Painel em tela cheia com foco preso e fechamento por Esc.
**Respiro:** nenhum. É persistente.

---

### 02 · Hero — efeito-assinatura 1

**Função:** estabelecer o conflito e virar para a entrada da Ramos, tudo dentro de uma cena controlada pela rolagem.
**Estrutura:** tela cheia, fixada, seis momentos textuais encadeados por uma timeline com scrub.

| #   | Momento      | Direção do texto                                                                | Posição         | Atmosfera                      |
| --- | ------------ | ------------------------------------------------------------------------------- | --------------- | ------------------------------ |
| 1   | Problema     | "Seu negócio enfrenta um problema."                                             | esquerda-baixa  | fria, escura, baixa luz        |
| 2   | Custo oculto | "Uma presença digital fraca esconde o valor da sua empresa."                    | esquerda-centro | idem, foco fecha               |
| 3   | Sintomas     | "Um site confuso afasta clientes, e tarefas feitas à mão consomem o seu tempo." | direita-centro  | ruído sutil aumenta            |
| 4   | **Virada**   | "É aqui que a Ramos Tecnologia entra em cena."                                  | centro-baixa    | azul elétrico invade; luz sobe |
| 5   | Método       | "Entendemos o problema e desenvolvemos a solução para o seu negócio."           | esquerda-alta   | estabiliza, ordem geométrica   |
| 6   | Assinatura   | "Ramos Tecnologia — Transformamos desafios em experiências digitais." + CTAs    | centro          | limpa, alto contraste          |

**CTAs (cena 6, estáveis daí em diante):**

- `Solicitar um projeto` → abre o formulário
- `Conhecer nossos projetos` → navega para o portfólio

**Composição:** camadas CSS abstratas — campo profundo, malha geométrica, feixe de luz, grão discreto.
Parallax entre camadas, sem estrelas e sem representação literal de espaço.
**Um momento principal por vez.** Nunca dois textos disputando atenção.

**Placeholder agora:** a composição abstrata **é** a cena, não uma lacuna.
**Mídia real depois:** poster + vídeo entram como camada de fundo **atrás** da composição, que passa a
funcionar como sobreposição de marca. Os textos e a timeline não mudam.

**Mobile:** pin curto, timeline simplificada, distância reduzida, texto em uma única região segura,
composição mais leve. Os seis momentos permanecem — a simplificação está na duração de cada janela
e no número de camadas de parallax, não na remoção de momentos. **Nenhum conteúdo é perdido.**

---

### 03 · Dores e Transformação

**Função:** provar que a Ramos entende o problema antes de vender a solução.
**Padrão:** _Before-After Transformation_ — a mesma linha muda de estado diante do visitante.

> **Fase 4 (2026-12-17):** os textos de cada par vivem em `src/content/narrative.ts`
> (`transformations`) e foram reescritos para que a solução responda à dor da mesma linha,
> sem jargão. As listas abaixo são a direção original.

**Estado "antes"** (dessaturado, cinza-azulado, hairline fria):
ausência de presença digital profissional · site antigo ou genérico · visitante que não entende
rapidamente o serviço · experiência ruim no celular · contatos pouco estruturados · processos
manuais · empresa transmitindo menos valor do que possui.

**Estado "depois"** (azul elétrico, luz, hairline viva):

| Dificuldade                 | Solução da Ramos                  |
| --------------------------- | --------------------------------- |
| Presença digital fraca      | Site profissional e personalizado |
| Comunicação confusa         | Jornada clara e estratégica       |
| Poucos contatos             | Estrutura focada em conversão     |
| Experiência ruim no celular | Design responsivo                 |
| Processos manuais           | Sistemas, bots e automações       |
| Estrutura limitada          | Solução preparada para evoluir    |

A troca acontece **item a item**, conforme a rolagem — substituição visual, não seis cards em grade.
Sem contadores. Sem métricas.

---

### 04 · Faixa de posicionamento — _respiro_

**Função:** pausa entre duas cenas intensas, sem perder ritmo.
**Conteúdo (somente estes cinco):** atendimento em todo o Brasil · desenvolvimento personalizado ·
contato direto com os fundadores e desenvolvedores · projetos responsivos · soluções preparadas para evoluir.
**Tratamento:** faixa horizontal baixa, revelação progressiva com deslocamento sutil.
**Sem marquee infinito.** Fica adjacente a conteúdo relevante e precisa ser lida com calma.
**Fase 4 (2026-12-17):** criada. Os cinco pontos vivem em `src/content/site.ts` (`positioningPoints`).

---

### 05 · Serviços — efeito-assinatura 2

**Função:** demonstrar alcance sem transformar a seção em um catálogo plano.
**Padrão:** pilha de cards. Cada serviço entra, se posiciona parcialmente sobre o anterior;
o anterior reduz escala e luz. Um card ativo por vez.

1. Landing pages
2. Sites institucionais
3. Sistemas web
4. Aplicativos
5. Bots e automações
6. Soluções digitais personalizadas
7. Gerenciamento de redes sociais (decisão D1, Fase 4), hoje só Instagram: criação de imagens e
   artes dos posts, edição de vídeo quando o post pede, publicação, agendamento e gestão do
   perfil com edição da biografia. O cliente pode contratar um pacote de postagens, sem
   quantidade, valor ou plano no site. Nada além disso: sem métricas, seguidores ou resultados
   prometidos. A Ramos não trabalha com anúncios pagos, e o site não os menciona.

Cada card: índice, nome, descrição curta e realista, três marcadores de entrega, CTA "Ver detalhes".
Todo card é clicável, acessível por teclado, com foco visível, e abre um **modal**.
O CTA do modal **preenche o serviço no formulário** automaticamente.

**Mobile:** sticky simplificado com sobreposição menor; sem hover; sem overflow; pin curto.

---

### 06 · Portfólio — efeito-assinatura 3

**Função:** prova. Dois projetos reais, apresentados como cinema, não como thumbnails.

| Projeto                                  | Cliente            | Tipo         | Link                           |
| ---------------------------------------- | ------------------ | ------------ | ------------------------------ |
| Elisângela Neri — Fisioterapia & Pilates | projeto de cliente | landing page | https://elisangelaneri.com.br/ |
| Douglas Brito — Fisioterapia             | projeto de cliente | landing page | https://dbfisioterapia.com.br/ |

**Desktop:** galeria horizontal conduzida pela rolagem vertical. Frames grandes 16:10, máscara de
revelação, parallax entre camadas do frame, painel de texto que troca sincronizado com o frame ativo.
**Mobile:** sequência vertical, frames grandes, revelação por máscara, sem rolagem horizontal obrigatória.

**Placeholder agora:** frame visual de marca — moldura, luz e malha. **Não finge ser a interface do projeto.**
Não há captura automática, não há tela fictícia recriada.
**Mídia real depois:** a captura entra dentro do frame, na mesma proporção. O layout não muda.

**Modal de projeto:** nome · "Projeto de cliente" · categoria · descrição breve sem resultados
inventados · espaço de mídia com fallback · `Acessar projeto` (link real, nova aba) ·
`Quero um projeto semelhante` (abre o formulário). **Sem estudo de caso.**

---

### 07 · Processo — _respiro após dois pins_

**Função:** reduzir insegurança mostrando como o trabalho realmente acontece.
**Etapas:** Entendimento · Planejamento · Direção visual · Desenvolvimento · Testes ·
Publicação · Suporte (quando contratado). A etapa "Revisão e validação" virou "Testes" na Fase 4
(D8). Informado pelo dono (2026-12-17): os testes acontecem antes da publicação, e o projeto só
é entregue depois de todos os testes necessários, funcionando como deve. Sem promessa de ajuste.
**Tratamento:** linha vertical percorrida pela rolagem; a etapa ativa ganha foco, as demais recuam.
**Sem prazo fixo prometido.** O prazo é variável conforme o projeto: é estimado depois da
conversa com o cliente, quando o tipo de projeto já foi entendido, e então informado a ele.

---

### 08 · Ramos Tecnologia

**Função:** consolidar quem resolve.
**Conteúdo:** compreensão da dificuldade · planejamento da solução · desenvolvimento da experiência ·
entrega coerente com o negócio · contato direto com o cliente.
**Tom:** próxima, tecnológica, capaz. **Não** é uma grande agência.
Sem equipe inventada, sem escritório, sem departamentos.

---

### 09 · Fundadores e desenvolvedores

**Função:** humanizar. Rosto e nome por trás do código.

|               |                            |
| ------------- | -------------------------- |
| **Ana Luz**   | Fundadora e desenvolvedora |
| **Paulo Luz** | Fundador e desenvolvedor   |

**Paridade absoluta:** mesmo enquadramento, mesmo tamanho, mesma hierarquia, mesmo tratamento,
descrições equivalentes, mesma ordem de leitura e de foco. Nenhum dos dois recebe destaque maior.
Somente "Ana Luz" e "Paulo Luz" — nomes civis completos nunca aparecem.

**Placeholder agora:** frame abstrato de marca em 4:5, com luz e textura.
**Proibido:** pessoas genéricas, banco de imagens, rosto gerado, silhueta que simule fotografia.
**Mídia real depois:** fotografia entra no mesmo frame 4:5, sem alterar o layout.

---

### 10 · Manutenção, hospedagem, domínio e suporte

**Função:** demonstrar continuidade — a entrega não termina na publicação.
**Conteúdo:** manutenção · hospedagem · configuração e gerenciamento de domínio ·
suporte continuado mediante assinatura mensal.
**Diferenciação explícita:** manutenção ≠ nova funcionalidade ≠ suporte mensal. Desde a D8, o site
não fala em correção: o projeto é construído conforme o que o cliente informa na reunião e testado
antes da publicação; funcionalidade nova pode ou não ser cobrada, caso a caso.
**Fase 4 (2026-12-17):** criada, com as condições comerciais reais (Pix, cartão, prazo variável,
hospedagem gratuita por 12 meses, suporte por assinatura). Hospedagem: gratuita por 12 meses em
todo projeto fechado, sem nada dito sobre o depois. Suporte: com a assinatura, sempre que o
cliente precisar; sem ela, o projeto é entregue funcionando, mas sem suporte.
**Sem planos, sem valores, sem pacotes.**
**CTA:** abre o formulário com a categoria correspondente já selecionada.

---

### 11 · FAQ

**Função:** remover a última fricção antes da decisão.
**Temas:** atendimento em todo o Brasil · orçamento · prazo · Pix e cartão · domínio · hospedagem ·
suporte · manutenção · testes antes da publicação · redes sociais · fornecimento de conteúdo
pelo cliente · soluções personalizadas · comunicação durante o projeto · evolução do projeto.
**Tratamento:** accordion acessível, abertura rápida (≤260ms). Nenhuma resposta inventa condição comercial.

---

### 12 · Chamada final

**Função:** fechar o arco retomando a atmosfera do Hero.
**Texto (Fase 4, 2026-12-17):**

> Conte o que o seu negócio precisa resolver.
> Você fala direto com Ana Luz e Paulo Luz, que desenvolvem o projeto.

**CTA:** `Descrever meu projeto` → abre o formulário. (O texto anterior era longo e negativo, e o
botão "Transformar minha presença digital" não dizia o que acontecia ao clicar.)
**Atmosfera:** o fallback abstrato do Hero retorna, mais quieto e mais claro — o mesmo lugar,
depois da transformação. **Sem vídeo nesta etapa.**
Este é o **único** momento deliberadamente centralizado da página.

---

### 13 · Rodapé

**Função:** encerrar com clareza operacional.
**Conteúdo:** marca · atendimento em todo o Brasil · lista de serviços · âncoras · Instagram
`@ramostecnologia.ofc` · condições comerciais reais (Pix, cartão, prazo variável, suporte por assinatura).
**Ausências honestas:** e-mail e telefone não aparecem enquanto não existirem. Nenhum canal falso.

---

### 14 · Formulário inteligente (modal)

**Função:** converter para o WhatsApp com a mensagem já organizada.
**Campos:** nome · empresa ou negócio (opcional) · tipo de serviço · descrição ·
melhor horário · cidade e estado (opcional) · consentimento.
**Pré-preenchimento:** o serviço vem do card, do modal ou da seção de suporte que abriu o formulário.
**Estado desta entrega:** o número real ainda não está configurado. O formulário valida
normalmente, mas o envio é bloqueado com um aviso explícito de canal indisponível — nunca
uma URL `wa.me` inválida. Ver [`V2-ASSETS-PENDING.md`](./V2-ASSETS-PENDING.md).

---

## Ritmo — cenas intensas e respiros

```
Hero(PIN) → Dores(scrub médio) → Posicionamento(RESPIRO) → Serviços(PIN)
   → Portfólio(PIN) → Processo(RESPIRO) → Empresa(RESPIRO) → Fundadores(reveal)
   → Suporte(reveal) → FAQ(estático) → Chamada final(scrub leve) → Rodapé(estático)
```

Regra aplicada: **nunca dois pins pesados adjacentes sem respiro**. Serviços e Portfólio são
adjacentes por necessidade narrativa (capacidade → prova), então a saída dos Serviços é liberada
com folga antes do Portfólio iniciar, e o Processo entrega um respiro longo logo em seguida.

---

## Função dos placeholders

**Agora:** os placeholders **são a direção de arte**, não um vazio à espera. Composições abstratas
de marca em CSS — gradiente, forma, malha, luz, grão. Nenhuma delas exibe a palavra "placeholder",
finge ser uma fotografia ou recria a tela de um projeto.

**Depois:** cada mídia real entra **dentro do mesmo frame, na mesma proporção**, sem alterar o
layout e sem provocar layout shift. Onde houver mídia real, o placeholder passa a ser o fallback
de carregamento e de erro. A substituição é ponto a ponto e não exige refatoração.
