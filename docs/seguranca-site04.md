# Segurança do Site04 (LUSTRO)

Revisão conforme `../SEGURANCA-WEB.md` e o guia de Mayk Brito. O guia é voltado a apps com backend; para site estático, os pontos úteis são segredos fora do bundle, sem source maps, cabeçalhos de segurança e verificação de dependências.

## O que se aplica

- Site estático (exportação do Next para `dist/`), sem backend, sem login, sem pagamento e sem upload.
- Tudo o que está no JavaScript é público: nenhum segredo, chave ou token pode entrar no código.
- O formulário de orçamento não envia dados a servidor: o texto só vira um link `wa.me` (codificado) aberto pelo visitante.
- Sem source maps e sem arquivos internos em `dist/`; cabeçalhos HTTP configurados na hospedagem.

## O que não se aplica (e por quê)

- Autenticação, sessão, CSRF, cookies: não há login nem cookies.
- Banco de dados, RLS, regras do Firebase: não há banco.
- Upload de arquivos, webhooks, preço no servidor: não existem esses fluxos.
- Limite de requisições no servidor: não há API própria.
- Sanitização de HTML rico: nenhum conteúdo externo é renderizado como HTML.

## O que foi configurado

- `vercel.json`: Content-Security-Policy restritiva (`default-src 'self'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`, `frame-ancestors 'none'`), com `worker-src`/`img-src`/`connect-src` liberando `blob:` e `data:` para o decodificador do modelo 3D e texturas.
- `'unsafe-inline'` em `script-src`: o Next exportado injeta scripts inline (dados de hidratação e bootstrap), e hashes fixos mudariam a cada build. `'wasm-unsafe-eval'` é para o decodificador WebAssembly (Draco/Meshopt). Risco aceito por não haver entrada de usuário renderizada como HTML nem terceiros.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` sem câmera, microfone e geolocalização.
- Cache imutável de um ano para `/_next/static`, `/models`, `/hdr`, `/fonts` e `/frames`. Se um arquivo dessas pastas for trocado sem mudar o nome, o cache antigo persiste: versionar o nome.
- Metadados (`og:*`, `twitter:*`, canonical) com URL absoluta, `robots.txt` e `sitemap.xml`, sem `noindex`. Obs.: sem `noindex` o site fictício pode ser indexado; confirmar essa decisão com o usuário (regra do `../CLAUDE.md`).

## Pendências de verificação após o deploy

- Conferir os cabeçalhos reais na Vercel (`curl -I https://site04-lustro.vercel.app/`), inclusive o `Cache-Control` das pastas estáticas.
- Abrir o site em 390 px e 1440 px com o console aberto: nenhuma violação de CSP (modelo, HDR, fontes, decodificador, workers).
- Buscar segredos em `dist/` (`api_key`, `secret`, `token`) e confirmar ausência de `.map`.
- `npm audit`: 4 avisos moderados, todos em `@gltf-transform/cli`, ferramenta de desenvolvimento usada só para otimizar o modelo; não vai para `dist/`. Reavaliar ao atualizar.
- `public/share.jpg` (1200×630) ainda precisa existir para o `og:image` funcionar.

## Decisão do usuário antes de publicar

- Licença do modelo 3D: CC-BY-NC-4.0 (uso não comercial, com atribuição). Serve a um portfólio fictício sem venda, mas é risco se o site virar divulgação comercial. Decidir entre manter (com crédito visível no site), trocar por modelo de licença livre ou comprar licença comercial.
