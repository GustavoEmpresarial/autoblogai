import { ILLMClient } from './llm_client';
import { vectorStore } from './vector_store';
import { GenerationSpec } from './models';
import { generateFrontmatter, writeBlogPost } from './utils/file_utils';
import { 
  RETRIEVER_SYSTEM_PROMPT, 
  COMPOSER_SYSTEM_PROMPT, 
  REFINER_SYSTEM_PROMPT, 
  EVALUATOR_SYSTEM_PROMPT,
  COMPOSER_PROMPT_TEMPLATE,
  EVALUATOR_PROMPT_TEMPLATE,
  REFINER_PROMPT_TEMPLATE
} from './prompts';
import { search as searchWeb } from 'duck-duck-scrape';
import db from '../db';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

export class NexusPrimeAgent {
  constructor(private llm: ILLMClient) {}

  async performResearch(topic: string): Promise<{ query: string, content: string, raw: any[] }> {
    const query = topic + " fatos recentes e detalhes técnicos 2024";
    console.log(`[Nexus Prime] [Skill: Research] Investigating: ${query}`);
    try {
      const searchResults = await searchWeb(query);
      return {
        query,
        content: JSON.stringify(searchResults.results).substring(0, 4000),
        raw: searchResults.results || []
      };
    } catch (err) {
      console.warn("[Nexus Prime] Research skill failed, proceeding with baseline knowledge.");
      return {
        query,
        content: "Pesquisa falhou, use conhecimento interno.",
        raw: []
      };
    }
  }

  async performRewrite(topic: string, rawContent: string, research: string, notebook: string): Promise<string> {
    console.log(`[Nexus Prime] [Skill: Rewrite] Re-authoring content for: ${topic}`);
    const systemPrompt = `Você é o NEXUS PRIME. Sua missão é REESCREVER COMPLETAMENTE o conteúdo.
    REGRA ABSOLUTA: Mude TODAS as palavras. Não use frases do original. 
    
    RESTRIÇÕES CRÍTICAS E ANTI-PLÁGIO (DIREITOS AUTORAIS):
    - Evite plágio estrutural: Mude completamente a ordem das ideias, a introdução e a conclusão.
    - O artigo deve ser uma obra intelectual 100% original e autoral.
    - NUNCA mencione o nome da fonte original (ex: G1, CNN, BBC, Terra, etc).
    - NUNCA inclua URLs externas no corpo do texto (links de imagens ou sites).
    - Remova qualquer referência a créditos de fotos, "Leia mais", ou legendas da fonte.
    
    ESTILO: Jornalismo Investigativo Moderno, Único e Autoral.
    TOM: Analítico, Cativante e Provocativo.`;

    const userPrompt = `TÓPICO: ${topic}\nCONTEÚDO BRUTO: ${rawContent}\nPESQUISA EXTRA: ${research}\nNOTEBOOK: ${notebook}\n\nEscreva o rascunho completo em Markdown.`;
    
    return await this.llm.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], 0.7);
  }

  async performRefinement(draft: string): Promise<any> {
    console.log(`[Nexus Prime] [Skill: Refinement] SEO & Orthography optimization...`);
    const systemPrompt = `Você é o Editor-Executivo NEXUS. Sua tarefa é pegar o rascunho e:
    1. Corrigir ortografia e gramática (impecável).
    2. Otimizar para SEO (Título forte, Meta Description, Keywords).
    3. LIMPEZA FINAL: Remova qualquer menção a 'G1', fontes externas ou links/URLs que sobraram no texto.
    4. Retornar APENAS um JSON puro.
    
    FORMATO JSON:
    {
      "title": "Título Final",
      "content": "Conteúdo Markdown Final (Sem URLs externas e sem menção a fontes)",
      "seo": { "meta_title": "", "meta_description": "", "keywords": [] }
    }`;

    const response = await this.llm.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Refine este rascunho:\n\n${draft}` }
    ], 0.3);

    const firstBrace = response.indexOf('{');
    const lastBrace = response.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      return JSON.parse(response.substring(firstBrace, lastBrace + 1));
    }
    throw new Error("Falha no refinamento JSON.");
  }

  async processAutonomous(topic: string, rawContent: string, notebookContext: string, spec: GenerationSpec): Promise<any> {
    console.log(`[Nexus Prime] Starting autonomous cycle for: ${topic}`);
    const research = await this.performResearch(topic);
    const draft = await this.performRewrite(topic, rawContent, research.content, notebookContext);
    return await this.performRefinement(draft);
  }

  async evaluateNews(items: any[]): Promise<any | null> {
    console.log(`[Nexus Prime] Evaluating ${items.length} news items...`);
    if (items.length === 0) return null;

    const summary = items.map((it, idx) => `[${idx}] ${it.title}\n${it.contentSnippet || it.summary || ''}`).join('\n---\n');
    
    const prompt = `Você é o Editor-Chefe NEXUS PRIME. Analise a lista de notícias e escolha a MELHOR para ser transformada em um artigo épico hoje.
    Retorne APENAS o índice (0, 1, 2...) ou "null".
    
    NOTÍCIAS:
    ${summary}`;

    try {
      const response = await this.llm.generate(prompt);
      const index = response.trim();
      if (index === 'null') return null;
      const idx = parseInt(index);
      return !isNaN(idx) && items[idx] ? items[idx] : items[0];
    } catch (err) {
      return items[0];
    }
  }
}

export class ImageArchitectAgent {
  constructor() {}

  private buildSafeCover(topic: string): Record<string, any> {
    const seed = crypto.createHash('md5').update(topic).digest('hex').slice(0, 8);
    return {
      type: 'editorial-cover',
      seed,
      prompt: topic,
      attribution: 'Original cover generated by AutoBlog AI',
      license: 'internal-original'
    };
  }

  async curateImage(topic: string): Promise<Record<string, any>> {
    return this.buildSafeCover(topic);
  }

  async generateImage(topic: string): Promise<Record<string, any>> {
    return this.buildSafeCover(topic);
  }
}

export class IngestorAgent {
  async ingestFinalContent(draft: Record<string, any>, specData: Record<string, any>): Promise<Record<string, any>> {
    let content = draft.content;
    try {
      const related = await vectorStore.similaritySearch(draft.topic, 3);
      const links = related.filter(d => d.metadata.source && d.metadata.source !== draft.topic).map(d => `[[${path.basename(d.metadata.source as string, '.md')}]]`);
      if (links.length > 0) content += `\n\n--- \n### 🔗 Relacionado\n${links.join(' | ')}`;
    } catch (err) {}

    try {
      const generatedContentParams = {
        title: draft.topic,
        content: content,
        frontmatter: specData.seo || {},
        word_count: draft.wordCount,
        headings: [],
        seo_metadata: specData.seo || {}
      };

      const { generateFrontmatter, writeBlogPost } = await import('./utils/file_utils');
      const frontmatter = generateFrontmatter(specData as any, generatedContentParams);
      const dt = frontmatter.date.split(' ')[0];
      const fn = `${dt}-${frontmatter.slug}.md`;
      const filePath = writeBlogPost(fn, frontmatter, content);
      
      const obsidianPath = path.join(process.cwd(), 'obsidian_vault', '40_Production_Line', fn);
      if (!fs.existsSync(path.dirname(obsidianPath))) fs.mkdirSync(path.dirname(obsidianPath), { recursive: true });
      fs.writeFileSync(obsidianPath, `---\ntitle: ${draft.topic}\ndate: ${frontmatter.date}\n---\n\n${content}`);
      
      return { success: true, file_path: filePath };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }
}
