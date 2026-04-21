# Funcionalidades e Integrações - AutoBlog AI

Este documento serve como um mapa (Roadmap) de funcionalidades que precisam ser implementadas no portal AutoBlog AI para integrar o servidor com IA, pesquisas e fontes externas de conteúdo.

## 1. Interface de Geração (Admin/Backend)
- [ ] Restringir a página `/generate` (ou função de geração) **apenas para a área de Admin**.
- [ ] Geração de novos posts deve ser controlada e não exposta publicamente.
- [ ] Suporte a múltiplas chaves e LLMs através da nossa classe `llm_client.ts`.

## 2. Integração com RSS Feed
- [ ] Monitoramento automático de feeds RSS (notícias de tecnologia, mundo, etc).
- [ ] A IA deve ser capaz de ler os feeds RSS configurados para extrair as pautas mais recentes.
- [ ] Transformar conteúdos sumarizados de fontes variadas em posts ricos para o blog.
- [ ] Arquivo de configuração (ex: `feeds.yaml` ou no banco de dados) para gerenciar as URLs RSS.

## 3. Pesquisa na Web Integrada (Integração com Brave Search)
- [ ] Integrar a [Brave Search API](https://brave.com/search/api/) para permitir à IA realizar buscas profundas sobre os temas gerados.
- [ ] Aumentar a confiabilidade da notícia, cruzando dados da base de conhecimento (ChromaDB) com fatos atualizados na web.
- [ ] As buscas devem recuperar informações chave em tempo real.

## 4. Agendamento e Automação (Cron/Background Jobs)
- [ ] Executar o job de "verificar RSS" -> "Pesquisar Web" -> "Gerar Post" de maneira totalmente automatizada em intervalos regulares (ex: a cada 2 horas).

## 5. RAG / Vector Database (ChromaDB)
- [ ] Configurar conexão estável com o ChromaDB local.
- [ ] Os posts gerados ou notícias ingeridas pelo RSS devem ser embeddados e salvos na Vector DB para a IA ter "memória" e contexto de assuntos abordados anteriormente.

## 6. Modelos de Notícias Dinâmicas
- [ ] Adicionar imagens geradas ou referenciadas do conteúdo fonte nas notícias.
- [ ] Publicar no feed principal em Next.js/Vite sem intervenção humana após a aprovação inicial (ou direto pro feed, configurável).
