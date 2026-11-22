# Site 04 — Estética automotiva com carro 3D desmontável

Documento de design. Data: 21/11/2026. Status: **aguardando aprovação do usuário**.

Legenda: **[usuário]** foi decidido pelo usuário; **[proposta]** é decisão minha (Claude), que o usuário pode corrigir; **[construtor]** fica a critério de quem implementar.

---

## 1. Enredo e intenção

O ProjetoSite é um portfólio de sites demonstrativos. Os três anteriores, Alcavo, Véspera e Confete, são de negócios fictícios e publicados na Vercel. O site 04 é a peça **mais ambiciosa** do portfólio. Ele existe para provar que o portfólio entrega experiências 3D e de movimento no nível de sites premiados, e não só páginas bonitas. **[usuário]**

O negócio é uma **empresa de estética automotiva** **[usuário]**, fictícia como as demais **[proposta]**. As cores são **preto, vermelho e amarelo** **[usuário]**.

A história que o site conta é a do serviço: **um carro de verdade chega sujo, é aberto, desmontado peça por peça, limpo e montado de novo, brilhando.** Essa sequência acontece em 3D, controlada pela rolagem, e é o primeiro contato com o site. O resto da página continua a mesma narrativa (o que fazemos, como fazemos, quanto custa, como agendar), com transições de "descida" e fluidez **[usuário]**.

### Nome provisório da marca **[proposta]**

**LUSTRO — Estética Automotiva.** "Lustro" é o brilho da pintura bem tratada, uma palavra curta e forte em caixa alta. É fácil de trocar: o nome fica em um único arquivo de conteúdo.

---

## 2. Objetivos, não objetivos e antiobjetivos

### Objetivos
1. Abertura em 3D com um carro real que **chega sujo → abre portas e capô → explode em vista explodida, com o esqueleto (chassi) aparente → é limpo por uma faixa de luz → se monta limpo** **[usuário]**.
2. A **rolagem controla a sequência**. A tela trava no carro, cada giro avança a desmontagem e, subindo, ela volta **[usuário]**.
3. Transições de descida e rolagem fluida em todo o site, além de outras animações planejadas por mim (seção 6) **[usuário]**.
4. Um site que pareça de uma empresa real: serviços, processo, pacotes, antes e depois, dúvidas e pedido de orçamento pelo WhatsApp **[proposta]**. Motivo: num portfólio, o efeito impressiona, mas o que vende o trabalho é mostrar que o efeito está a serviço de um negócio.
5. Funcionar bem no celular (390 px, toque) e no computador (1440 px), com versão estática para `prefers-reduced-motion` e para aparelhos sem WebGL (exigência do `AGENTS.md`).

### Não objetivos
- Agendamento real, login, banco de dados, pagamentos ou backend. O orçamento é montado no navegador e enviado pelo WhatsApp, como no Confete.
- Várias páginas ou CMS. É uma página única longa.
- Configurador de carro (trocar cor, rodas etc.).

### Antiobjetivos (fracasso, mesmo que "funcione")
- O 3D trava ou esquenta o celular, ou o site leva mais de alguns segundos para mostrar algo útil.
- Efeitos que escondem o conteúdo: textos ilegíveis sobre o 3D, rolagem "sequestrada" que irrita.
- Visual de template genérico de IA (a Taste Skill existe para evitar isso).
- Usar um modelo 3D ou foto com licença duvidosa.
- Dar a entender parceria com montadora (logotipos de marca em destaque, "concessionária oficial").

---

## 3. Restrições

- **Regras do ProjetoSite (`../AGENTS.md`, `../CLAUDE.md`):** Taste Skill (`design-taste-frontend`), Transitions.dev (`transitions-dev` e `transitions-polish`), React Bits, revisão de segurança (guia do Mayk Brito e `../SEGURANCA-WEB.md`), `CONTINUIDADE.md` na pasta e cartão no Notion.
- **Publicação:** GitHub privado + Vercel com deploy na `main`, e só quando o usuário pedir. `Site04/` ainda não é repositório Git.
- **Compartilhamento:** `og:title`, `og:description`, `og:url`, `og:image` com URL absoluta (1200×630), `robots.txt`, `sitemap.xml` e sem `noindex`, salvo decisão do usuário.
- **Verificação:** Playwright com Python (`python -I`) em 390 px com toque e 1440 px, além de movimento reduzido. Reiniciar o servidor após cada build.
- **Licenças:** o modelo 3D precisa ter licença livre e clara (**CC-BY** ou **CC0**), com crédito no rodapé **[proposta]**. Termos como "Royalty Free No AI" ficam de fora. A foto do G63 enviada pelo usuário é de uma revenda (placa "SHIFT") e serve só de referência visual, sem ir para o site **[proposta]**.
- **Download dos modelos:** o Sketchfab exige login, então o **usuário baixa os candidatos** e o Claude inspeciona os arquivos.

---

## 4. Abordagens consideradas

| | Abordagem | Vantagens | Desvantagens |
|---|---|---|---|
| **A (escolhida)** | **Next.js 16 com exportação estática + React Three Fiber (three.js) + GSAP ScrollTrigger + Lenis** | Mesma base do Confete (deploy e regras já conhecidos). React permite usar React Bits de verdade. O 3D é em tempo real, então a limpeza, as peças e a luz reagem à rolagem nos dois sentidos. | É a mais pesada em JavaScript e exige cuidado com o desempenho no celular. |
| B | HTML/CSS/JS estático + three.js puro + GSAP | Mais leve, sem build, como o Véspera. | React Bits só como referência. Mais código manual para organizar um site grande. |
| C | Sequência de imagens pré-renderizadas (estilo página de produto da Apple) | Visual fotográfico e desempenho previsível. | Precisa de pipeline de renderização (Blender) com centenas de quadros pesados, sem interação real. Mudar qualquer detalhe significa renderizar tudo de novo. |

**Escolha: A** **[proposta]**. O usuário entregou o "como" ("pense na melhor forma para aplicar"). A é a única que mantém o carro **real em 3D e interativo** e, ao mesmo tempo, reaproveita a stack e as regras já testadas no Confete. B perde React Bits e organização. C troca o 3D por um vídeo disfarçado.

Na conversa, o usuário escolheu a variante **híbrida** para o carro: o esqueleto aparece em linhas técnicas vermelhas, e as peças reais e realistas se separam em volta **[usuário]**.

---

## 5. A sequência do carro (coração do site)

### 5.1 O carro **[usuário + proposta]**
- Um **carro real, de luxo ou bonito** **[usuário]**. O G63 da foto foi o primeiro pedido, mas não há modelo gratuito com licença clara. O usuário liberou outro modelo **[usuário]**.
- **Candidatos com CC-BY em GLB** (encontrados em 21/11/2026):
  - [McLaren Senna GLB](https://sketchfab.com/3d-models/mclaren-senna-glb-36bfa3ff8569452287bf594a5034439e) — **favorito**: as portas abrem para cima e ficam espetaculares na vista explodida.
  - [Mercedes-AMG GLB](https://sketchfab.com/3d-models/mercedes-glb-amg-8e5418418908427b997e429e02dfafc4).
  - Como reserva, buscar no Sketchfab com o filtro "Downloadable + CC Attribution", categoria Cars & Vehicles.
- **Critério de escolha:** (1) licença CC-BY/CC0 confirmada na página; (2) portas, capô, rodas, para-choques e vidros como **objetos separados**; (3) depois de comprimido (Draco ou Meshopt e texturas KTX2/WebP), arquivo final **≤ 6 MB**; (4) aparência fotográfica.
- **Processo:** o usuário baixa 2 ou 3 candidatos e coloca em `Site04/_modelos/`, fora do que é publicado. O Claude roda um script que lista a árvore de peças, os polígonos e o tamanho, e escolhe. Se nenhum vier separado, as peças são separadas por código ou no Blender a partir do mais próximo. Isso atrasa o projeto e deve ser avisado.
- **Carro oco por dentro [proposta]:** modelos de exibição costumam não ter interior nem motor. A preferência vai para candidatos com interior. Para o que faltar, como o motor sob o capô e a cabine, entram **peças em linhas vermelhas, no mesmo estilo do esqueleto** (bloco do motor, bancos, volante), que acendem quando as portas e o capô abrem. O enquadramento da câmera no ato 2 evita mostrar vazios. Isso vira uma tarefa própria no plano, com prazo estimado depois da inspeção do modelo.
- **Cor:** a original de fábrica do modelo **[proposta]**. O vermelho e o amarelo ficam na luz, nos detalhes e no site, passando a ideia de "devolvemos como novo", e não de "repintamos". Logotipos da montadora não ganham destaque **[proposta]**.

### 5.2 Os cinco atos (rolagem de 0% a 100% da seção travada) **[usuário + proposta]**

| Ato | Rolagem | O que acontece | Legenda na tela (proposta) |
|---|---|---|---|
| 1. Chega sujo | 0–15% | Carro inteiro, fosco, com lama nas partes baixas e poeira no teto. Fundo preto, luz vermelha rasante. A câmera se aproxima. | "Chegou assim." |
| 2. Abre | 15–30% | Portas, capô e porta-malas se abrem nas dobradiças. A câmera gira uns 60°. | "Primeiro, a gente abre tudo." |
| 3. Explode | 30–55% | As peças reais se afastam do centro (portas para os lados, capô para cima, rodas para fora, para-choques para frente e para trás). No meio aparece o **esqueleto**: chassi e silhueta em **linhas vermelhas** brilhantes. | "Peça por peça." |
| 4. Limpeza | 55–80% | Uma **faixa de luz amarela** atravessa o carro. Onde ela passa, a sujeira some, a pintura ganha verniz e reflexo, e gotículas e espuma escorrem. Mostra sujo de um lado e limpo do outro ao mesmo tempo. | "Lavagem técnica, polimento, proteção." |
| 5. Monta limpo | 80–100% | As peças voltam ao lugar, as portas fecham e o esqueleto apaga. O carro brilha com reflexo no chão, e o logotipo LUSTRO aparece. A trava solta e o site segue. | "Saiu assim." + botão "Quero o meu assim" |

- Rolar para cima desfaz a sequência na ordem inversa, inclusive sujando de novo.
- Cada ato tem um indicador lateral de progresso (1–5) que também funciona como atalho.

### 5.3 Como cada efeito é feito **[proposta; detalhes ao construtor]**
- **Sujeira → limpo:** um shader sobre o material físico do carro (`MeshPhysicalMaterial` com `onBeforeCompile`). Uma máscara de ruído procedural define onde há lama e poeira (mais embaixo, menos no teto). Uma variável `sweep` (posição da faixa no eixo X) separa o sujo (cor escurecida e amarronzada, alta rugosidade, sem clearcoat) do limpo (cor original, baixa rugosidade, clearcoat alto). Sem texturas de sujeira pesadas.
- **Esqueleto:** `EdgesGeometry` das peças da carroceria em linhas vermelhas aditivas, somado a um chassi procedural simples (longarinas, eixos, suspensão em linhas), já que modelos de exibição normalmente não têm chassi. Aparece com fade e "desenho" progressivo das linhas.
- **Explosão:** cada peça tem um vetor de deslocamento e uma rotação final definidos numa tabela de configuração (nome da peça → deslocamento, atraso). A animação é uma timeline GSAP ligada ao ScrollTrigger com `scrub`.
- **Faixa de limpeza:** plano emissivo amarelo + partículas (gotas e espuma) instanciadas ao longo da linha da faixa.
- **Iluminação:** ambiente HDR de estúdio pequeno (Poly Haven, CC0), luz rasante vermelha nos atos 1–3 virando branca e neutra no ato 5, chão refletivo escuro.
- **Desempenho:** DPR limitado (1,5 no celular), sombras pré-calculadas, sem pós-processamento pesado no celular (bloom só no computador), renderização pausada quando a seção sai da tela.

### 5.4 Alternativas sem 3D **[proposta]**
- **Movimento reduzido** ou **sem WebGL:** a seção vira três quadros estáticos (sujo, explodido, limpo) com as mesmas legendas, sem trava de rolagem. Os quadros são **capturas da própria cena** feitas na hora do build com Playwright, então são fiéis ao 3D.
- **Carregamento [proposta]:** a tela de abertura (contador de 0 a 100% em amarelo e uma linha vermelha que enche como um conta-giros) dura **no máximo cerca de 1,5 s**. Ela cobre só o tempo de carregar as fontes e a **imagem de capa do ato 1** (uma captura estática da cena). Depois, a cortina desce e mostra o hero: título da marca ("LUSTRO — o carro volta como saiu da fábrica", provisório), a legenda "Chegou assim." e a dica "role para começar", sobre a imagem de capa. O 3D continua carregando por trás e substitui a imagem sem salto quando estiver pronto. Se o visitante rolar antes disso, a sequência espera, com um aviso discreto de carregamento.
- **Níveis por aparelho [proposta]:** (1) **Completo** no computador e em celular capaz: tudo, com bloom só no computador; (2) **Leve**, quando `navigator.hardwareConcurrency ≤ 4`, `deviceMemory ≤ 4` ou o teste de fps dos primeiros 2 s der abaixo de 40: sem partículas, sem bloom, DPR 1, mas com explosão e limpeza; (3) **Estático** (os quadros da seção acima) quando não houver WebGL, com movimento reduzido ou com fps abaixo de 24 mesmo no nível leve. A emulação do Playwright não mede a GPU real, então a validação final inclui o usuário abrir a prévia **no celular dele**.

---

## 6. O restante do site e as animações

Página única, nesta ordem **[proposta]**:

| # | Seção | Conteúdo | Animação principal |
|---|---|---|---|
| 0 | Abertura | Logotipo e contador de carregamento | Conta-giros enchendo; o logotipo **desce** e abre a página como cortina |
| 1 | Hero 3D | Sequência dos 5 atos (seção 5) | Rolagem travada com `scrub` |
| 2 | Serviços | Lavagem detalhada, correção de pintura, vitrificação cerâmica, higienização interna, película PPF, limpeza de motor | Cards entram em cascata **descendo**; ao passar o mouse, um **reflexo de polimento** atravessa o card (GlareHover, do React Bits) |
| 3 | Antes e depois | Comparador arrastável (sujo × limpo) | Alça arrastável com toque; as imagens são **renderizações da própria cena 3D** (sem depender de fotos de terceiros) |
| 4 | Processo | 5 etapas: avaliação, lavagem, descontaminação, correção, proteção | Uma linha vermelha **escorre de cima para baixo** acompanhando a rolagem e acende cada etapa ao passar |
| 5 | Vitrificação (demo) | Explica o efeito hidrofóbico | Gotas de água caem num painel de pintura preta e **escorregam** (canvas leve); o efeito liga e desliga num botão "com proteção / sem proteção" |
| 6 | Pacotes | 3 pacotes com preços fictícios "a partir de" | Números contam até o valor; o pacote destacado tem borda amarela animada |
| 7 | Números e depoimentos | Carros atendidos, anos, nota; 3 depoimentos fictícios | Contadores; faixa de depoimentos em rolagem contínua |
| 8 | Dúvidas | Acordeões | Acordeão do transitions.dev |
| 9 | Orçamento | Formulário: carro, serviços, data preferida, nome → resumo → **WhatsApp** (como no Confete) | Gaveta de baixo para cima no celular; check de sucesso animado |
| 10 | Rodapé | Contato, mapa ilustrativo, créditos CC-BY do modelo e do HDR, aviso "projeto conceitual de portfólio" | O rodapé **sobe por baixo** do conteúdo, como um elevador de oficina |

**Transições globais [proposta]:**
- **Rolagem fluida** com Lenis em todo o site, desligada com movimento reduzido.
- **Títulos** sobem linha por linha atrás de uma máscara (revelação por linhas).
- **"Descida" entre seções:** cada seção entra com uma cortina vermelha que desce e se recolhe, rápida (≤ 600 ms) e só na primeira vez.
- **Faixa de serviços** em rolagem contínua (marquee) entre o hero e Serviços, que acelera conforme a velocidade da rolagem.
- **Cursor** personalizado no computador: anel amarelo que cresce sobre os itens clicáveis. Botões "magnéticos". Nada disso no toque.
- **Cabeçalho** que esconde ao descer e volta ao subir, com barra de progresso de rolagem vermelha.

Durações, curvas e cascatas seguem os tokens do `transitions-polish`. Tudo o que for animado usa só `transform` e `opacity`.

### Direção visual **[proposta; refinar com a Taste Skill]**
- Fundo **preto** quase puro (#0A0A0A), **vermelho** de ação (#E10600 ou próximo), **amarelo** de sinalização (#FFCC00 ou próximo), usado com moderação em destaques, números e na faixa de limpeza.
- Tipografia: uma display condensada e forte para títulos (estilo automobilismo) + uma sem serifa neutra para texto, com licença OFL e arquivos locais.
- Textura: linhas técnicas finas (grades de projeto) como fundo de algumas seções, ecoando o "esqueleto".

---

## 7. Arquitetura **[proposta; detalhes ao construtor]**

- `Site04/` com o mesmo esquema do Confete: Next.js 16, **Pages Router**, JavaScript, `output: 'export'`, `distDir: 'dist'`, `npm start` servindo `dist/` localmente. Node 22.
- Dependências: `three`, `@react-three/fiber`, `@react-three/drei`, `gsap` (ScrollTrigger), `lenis`. O 3D é carregado com `dynamic import` e `ssr: false`, para o texto aparecer antes.
- Textos em `src/content.js`. A configuração da explosão (peça → deslocamento) em `src/car/explode.config.js`.
- Modelo final comprimido em `public/models/` (com `gltf-transform`). Originais em `_modelos/` fora do Git (em `.gitignore`).
- **Segurança:** site estático sem backend. CSP e cabeçalhos no `vercel.json`, com atenção a `worker-src`/`blob:` caso o decodificador Draco/KTX2 precise. Os dados do orçamento não saem do navegador, exceto pelo link do WhatsApp.
- `.superpowers/` em `.gitignore`.
- **Domínio provisório [proposta]:** `https://site04-lustro.vercel.app`, numa única constante `siteUrl`, usada por `og:*`, `canonical`, `sitemap.xml` e `robots.txt`. Se a Vercel der outro endereço, ele é corrigido antes de declarar o site publicado.

---

## 8. O que está decidido e o que fica aberto

**Decidido pelo usuário:** estética automotiva; preto, vermelho e amarelo; carro real (luxo ou bonito, pode não ser o G63); vista explodida com peças reais, portas e capô abrindo, desmonta e monta limpo; variante híbrida (esqueleto em linhas + peças reais); a rolagem controla a sequência; transições de descida e fluidez; animações extras a meu critério.

**Minhas decisões (revisar):** nome LUSTRO; empresa fictícia; Abordagem A; cor de fábrica do carro; CTA de orçamento pelo WhatsApp; lista de seções e animações da seção 6; versão estática com capturas da cena; não usar a foto do G63; interior e motor em linhas vermelhas quando o modelo for oco; abertura de até 1,5 s com o 3D carregando por trás; três níveis por aparelho; domínio provisório `site04-lustro.vercel.app`.

**Pendências do usuário:**
1. Aprovar este documento (ou corrigir).
2. Baixar 2 ou 3 modelos candidatos (seção 5.1) para `Site04/_modelos/`.
3. Número do WhatsApp (pode repetir o número de teste do Confete).

**Fica ao construtor:** cópia final dos textos, ícones, valores exatos de deslocamento e tempo, escolha das fontes dentro da direção, estrutura interna de componentes.

---

## 9. Verificação antes da entrega
- Build limpo, servidor reiniciado.
- Playwright em 390 px (toque) e 1440 px: sequência inteira, ida e volta; comparador antes e depois com arraste; formulário até abrir `wa.me` com o texto; console sem erros.
- `prefers-reduced-motion: reduce`: nada se move e tudo aparece.
- Desempenho: primeiro conteúdo visível rápido no celular emulado; o 3D a ≥ 30 fps no celular médio emulado; modelo ≤ 6 MB.
- Checagem final da Taste Skill, revisão de segurança registrada e `CONTINUIDADE.md` atualizado.
