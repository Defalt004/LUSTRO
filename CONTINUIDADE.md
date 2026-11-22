# Site 04 (LUSTRO, nome provisório) — continuidade entre Codex e Claude Code

Cartão no Notion: ainda não criado.

## Estado atual

Fase de design. Nenhum código, dependência ou repositório Git criado. O design completo está em `docs/superpowers/specs/2026-11-21-site04-estetica-automotiva-design.md` e aguarda aprovação do usuário.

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
