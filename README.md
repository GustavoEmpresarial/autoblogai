# AutoBlog AI

Plataforma de geração e publicação de posts com IA usando `React + Vite` no frontend, `Express + TypeScript` no backend e um pipeline de agentes para pesquisa, redação, refinamento e ingestão de conteúdo em Markdown.

## Stack atual

- Frontend: `React 19`, `Vite`, `React Router`, `Tailwind CSS 4`
- Backend: `Express 5`, `TypeScript`, `cookie-parser`, `gray-matter`
- Geração: agentes em `src/server/agent`
- Conteúdo: arquivos Markdown em `content/blog`
- Vetores: `ChromaDB` com embeddings locais via `@chroma-core/default-embed`
- LLM: `Ollama` ou `OpenRouter`

## Estrutura

```text
src/
  client/   # SPA React/Vite
  server/   # API Express + agentes
scripts/    # CLI de geração e fetch RSS
content/    # posts gerados
feeds.yaml  # fontes RSS
```

## Requisitos

- `Node.js 20+`
- `npm`
- Um servidor `ChromaDB` acessível em `AGENT_CHROMA_URL`
- Um provedor de LLM:
  - `Ollama`, ou
  - `OpenRouter`

## Configuração

Crie `.env` a partir de `.env.example`.

Variáveis mais importantes:

```env
ADMIN_PASSWORD=change-this-password
ADMIN_TOKEN_SECRET=replace-with-a-long-random-secret

AGENT_LLM_PROVIDER=ollama
AGENT_OLLAMA_BASE_URL=http://localhost:11434

AGENT_CHROMA_URL=http://localhost:8000
```

## Desenvolvimento

```bash
npm install
npm run dev
```

Serviços locais:

- frontend Vite: `http://localhost:5173`
- API Express: `http://localhost:3000`

O Vite faz proxy de `/api` para o backend.

## Build e validação

```bash
npm run lint
npm run build
npm start
```

## Fluxo de geração

### Painel web

1. Configure `ADMIN_PASSWORD` e `ADMIN_TOKEN_SECRET`
2. Acesse `/admin/login`
3. Gere um post em `/generate`

### CLI

```bash
tsx scripts/run_agentic_blog.ts --prompt "Seu tema aqui"
tsx scripts/fetcher.ts
```

## Como o conteúdo é salvo

- Os posts são gerados em `content/blog/*.md`
- A API lê frontmatter com `gray-matter`
- O frontend renderiza Markdown sem HTML cru embutido

## Deploy

Este projeto hoje é um servidor Node único que entrega:

- API Express
- assets estáticos do frontend compilado

Deploy recomendado:

- Render
- Railway
- Fly.io
- VPS com Docker ou PM2

Comandos de produção:

```bash
npm install
npm run build
npm start
```

## Observações

- A configuração antiga de `Next.js`/`Netlify` foi removida porque não correspondia mais à arquitetura atual.
- O login admin usa cookie assinado e falha de forma segura quando as variáveis de ambiente não estão configuradas.
