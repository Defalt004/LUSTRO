# Site 04 (LUSTRO, nome provisório) — continuidade entre Codex e Claude Code

Cartão no Notion: ainda não criado.

## Estado atual

Site completo e funcionando **localmente**, não publicado. Next 16 (Pages Router, exportação estática) + React Three Fiber. O hero tem a BMW M4 (pasta `BMW/`, fora do Git) em cinco atos controlados pela rolagem (sujo → abre → explode com esqueleto → faixa de limpeza → monta limpo), três níveis por aparelho (completo, leve, estático) e abertura com contador. Abaixo do hero: serviços, antes e depois, processo, demo de vitrificação, pacotes, números, dúvidas, orçamento pelo WhatsApp e rodapé, com animações de descida. `npm test` (44 testes de lógica) e `tests-browser/` (Playwright: sequência, hero estático, movimento, orçamento) passam.

**Pendências para o usuário decidir antes de publicar:**
1. **Licença do modelo da BMW: CC-BY-NC-4.0 (uso não comercial).** O design exigia CC-BY ou CC0. Confirmar se um portfólio que divulga serviços conta como uso comercial; se sim, trocar o GLB (a tabela `src/car/explode.config.js` e `scripts/split-model.mjs` ajudam a adaptar outro modelo).
2. **Número do WhatsApp real** em `src/content.js` (`whatsappNumber` é placeholder `5500000000000`).
3. **Indexação:** não há `noindex` (como no design). Confirmar que o usuário quer o site fictício no Google.
4. **Celular real:** a emulação não mede a GPU de verdade; abrir a prévia em um aparelho e conferir fluidez.
5. **Bug conhecido, não resolvido:** se o contexto WebGL cair no meio da sequência (rolagem dentro do hero), a página troca para os quadros estáticos mas a posição de rolagem nem sempre é ajustada (a pessoa pode ficar abaixo dos quadros). O teste `tests-browser/test_review_fixes.py` (caso "I2: ... ato 4") falha por isso. Não depende do Lenis nem do ScrollTrigger sozinhos; o ajuste em `onLost` (`src/Lustro.jsx`) funcionou em medições avulsas e falhou no teste. Caso raro, sem erro nem tela preta.
6. Cartão no Notion (adiado a pedido do usuário) e publicação (GitHub + Vercel) só quando pedir.

Comandos: `npm run build`; reiniciar `npm start` (porta 4179) depois de cada build. Testes de navegador: `python -P tests-browser/test_<nome>.py` (Playwright instalado no site do usuário do Python, por isso `-P` e não `-I`). Para forçar o nível: `?tier=completo|leve|estatico`. Para regerar `public/frames/*` e `public/share.jpg`: `python -P scripts/capture-frames.py` com o servidor no ar.

## 21/11/2026 — Brainstorming e design do site 04

- **Objetivo:** planejar o site mais ambicioso do portfólio: estética automotiva fictícia, cores preto, vermelho e amarelo, com um carro 3D real que chega sujo, abre, explode em vista explodida com o esqueleto aparente, é limpo e se monta de novo, tudo controlado pela rolagem.
- **Decisões do usuário:** vista explodida com peças reais, portas e capô abrindo (variante híbrida: esqueleto em linhas vermelhas); a rolagem controla a sequência; carro real de luxo (o G63 da foto foi trocado por falta de modelo com licença clara); transições de descida e fluidez; outras animações a critério do Claude.
- **Decisões propostas pelo Claude (a revisar):** Next.js 16 com exportação estática + React Three Fiber + GSAP ScrollTrigger + Lenis; modelo CC-BY (favorito: McLaren Senna GLB no Sketchfab); cor de fábrica do carro; orçamento pelo WhatsApp; a foto do G63 (de revenda) não entra no site.
- **Referências consultadas:** `../AGENTS.md`, `../site03-confete/CLAUDE.md` e `CONTINUIDADE.md`, buscas de modelos 3D no Sketchfab e CGTrader.
- **Arquivos:** documento de design e este arquivo. Os esboços do brainstorming ficam em `.superpowers/` (não publicar).
- **Pendências:** aprovação do design; o usuário baixar 2 ou 3 modelos candidatos para `_modelos/`; número do WhatsApp; criar o cartão no Notion; `git init` e `.gitignore` (`.superpowers/`, `_modelos/`).
- **Próximo passo:** após a aprovação, escrever o plano de implementação.

## 21/11/2026 — Tarefa 1: projeto criado

- **Feito:** Next 16.4.6 (Pages Router, exportação estática para `dist/`), `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `lenis` e `@gltf-transform/*` (dev) com versões fixadas. `scripts/serve.mjs` copiado do Confete (porta 4179). Build e servidor conferidos (HTTP 200).
- **Sem Notion por enquanto**, a pedido do usuário.
- **Carro mudou para a BMW M4 Competition 2021** (pasta `BMW/`, ignorada pelo Git). Autor Ricy, Sketchfab, licença **CC-BY-NC-4.0**. A especificação pedia CC-BY ou CC0: licença NC proíbe uso comercial. Decisão do usuário a tomar antes de publicar; o código deixa o modelo trocável (`PARTS`).
- **`npm audit`:** 4 avisos moderados (glob/minimatch) só em `@gltf-transform/cli`, ferramenta de desenvolvimento que não vai para `dist/`.

## 21/11/2026 — Implementação (plano `docs/superpowers/plans/2026-11-21-site04-lustro.md`)

- **Objetivo:** construir o site conforme o design aprovado, com o carro trocado para a BMW M4 Competition 2021.
- **Decisões (e motivos):** carro por `createRig` (matrizes de partida + estado puro) para a rolagem ser reversível; faixa de limpeza em z do mundo, sujeira com posição de repouso (`restPos`) para não nadar na explosão; sem bloom (exigiria dependência fora do plano); `?tier=` para forçar o nível, porque o WebGL por software mede poucos fps; rebaixar para estático só com a pessoa no topo (evita salto de layout); mapa de rugosidade do verniz removido (manchas brancas); câmera e névoa em função do estado e da proporção da tela.
- **Arquivos principais:** `src/car/` (cena, rig, câmera, sujeira, esqueleto, faixa), `src/lib/` (acts, tier, quote, motion, useTier), `src/sections/`, `src/components/`, `src/styles/`, `scripts/` (serve, inspect-model, split-model, capture-frames), `tests/`, `tests-browser/`, `docs/modelo-bmw-analise.md`, `docs/seguranca-site04.md`.
- **Referências consultadas:** Taste Skill, Transitions.dev (tokens), React Bits (padrões), guia de Mayk Brito (resumo), `../SEGURANCA-WEB.md`.
- **Testes:** `npm test` 44/44; Playwright em 1440 px e 390 px com toque: sequência 12/12, hero estático 15/15, movimento 11/11, orçamento 8/8; movimento reduzido e sem WebGL cobertos. Capturas conferidas dos cinco atos no desktop e no celular.
- **Próximo passo:** revisão final do ramo, decisões das pendências acima e, se o usuário pedir, publicação.

## 21/11/2026 — Revisão final do ramo

- **Corrigidos (com teste que falhou antes):** redimensionar fora do hero jogava a pessoa ao topo ou ao fim do hero (`Hero.jsx`, agora só dentro do hero e com mudança de largura); foco no primeiro campo com erro do orçamento (`Quote.jsx`); sem JavaScript o hero ocupava 500vh (`_document.jsx`, estilo em `noscript`); `scrollToImmediate` em `motion.js` para mover a rolagem pelo Lenis.
- **Pendente:** caso de perda de contexto no meio da sequência (ver item 5 do estado atual).
- **Menores adiados (revisor):** contorno duplicado em Hood/Trunk no `Skeleton.jsx`; cena repintando parada (`frameloop="always"`); `slice` pode partir emoji em `quote.js`; foco após gerar o resumo; `aria-live` com `key` no hero e rótulos dos botões de ato; remover `'unsafe-inline'` de `script-src` no `vercel.json`.

## 22/11/2026 — Correção do deploy na Vercel

- **Erro:** `NEXT_NO_ROUTES_MANIFEST: dist/routes-manifest.json couldn't be found`. Causa: o `vercel.json` tinha `"framework": "nextjs"`, e o preset Next espera o manifesto de rotas, que a exportação estática (`output: 'export'`, `distDir: 'dist'`) não gera. O Confete publica porque não força o preset.
- **Correção:** `vercel.json` com `"framework": null`, `"buildCommand": "npm run build"` e `"outputDirectory": "dist"` (deploy estático). `engines.node` de `>=22` para `22.x`, para a Vercel não subir de major sozinha (aviso do log).
- **Verificado:** `rm -rf dist .next && npm run build` compila e exporta; `dist/` sem manifesto, como o do Confete. **Não verificado:** o deploy em si, que só se confirma com um novo push; abrir o endereço público e conferir cabeçalhos antes de declarar publicado.
