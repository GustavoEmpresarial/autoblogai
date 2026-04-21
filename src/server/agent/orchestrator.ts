import { NexusPrimeAgent, IngestorAgent, ImageArchitectAgent } from './agents';
import { GenerationSpec } from './models';
import { config } from './config';
import { createLLMClient, ILLMClient } from './llm_client';

export interface WorkflowResult {
  success: boolean;
  finalContent?: Record<string, any>;
  filePath?: string;
  iterations?: number;
  approvalStatus: string;
  error?: string;
}

export class BlogGenerationOrchestrator {
  private config: Record<string, any>;
  private llm: ILLMClient;
  
  private prime: NexusPrimeAgent;
  private ingestor: IngestorAgent;
  private imageArchitect: ImageArchitectAgent;

  constructor(llmConfig?: any, configOverride?: Record<string, any>) {
    this.config = { ...config, ...(configOverride || {}) };
    this.llm = createLLMClient(llmConfig);

    this.prime = new NexusPrimeAgent(this.llm);
    this.ingestor = new IngestorAgent();
    this.imageArchitect = new ImageArchitectAgent();
  }

  async generateBlogPost(topic: string, specData: Record<string, any>): Promise<WorkflowResult> {
    const trace: any[] = [];
    let logId: number | bigint | null = null;
    console.log(`[Nexus Orchestrator] Starting Nexus Prime autonomous cycle for: ${topic}`);

    const saveOrUpdateLog = (status: string) => {
      try {
        const db = require('../db').default;
        const { logEvents } = require('../utils/events');
        
        if (logId) {
          db.prepare('UPDATE generation_logs SET agent_trace = ?, status = ? WHERE id = ?').run(
            JSON.stringify(trace),
            status,
            logId
          );
        } else {
          const info = db.prepare('INSERT INTO generation_logs (topic, raw_content, agent_trace, status) VALUES (?, ?, ?, ?)').run(
            topic,
            specData.context || '',
            JSON.stringify(trace),
            status
          );
          logId = info.lastInsertRowid;
        }
        
        if (logEvents) {
          logEvents.emit('log', { id: logId, topic, status, timestamp: new Date().toISOString() });
        }
      } catch (err) {
        console.error('[Orchestrator] Log Error:', err);
      }
    };

    const logTrace = (agent: string, action: string, data: any) => {
      trace.push({ timestamp: new Date().toISOString(), agent, action, data });
    };

    try {
      logTrace('System', 'Nexus Prime Initialized', { topic });
      saveOrUpdateLog('initializing');
      
      const spec = specData as GenerationSpec;
      spec.min_words = specData.min_words || 1000;
      spec.max_words = specData.max_words || 1500;

      // Phase 0: Memory Retrieval (Notebook context)
      let contextParts: string[] = [];
      
      // 1. Local Vector Store
      try {
        const { vectorStore } = await import('./vector_store');
        logTrace('Nexus Brain', 'Searching Local Memory', { topic });
        const memoryResults = await vectorStore.similaritySearch(topic, 3);
        if (memoryResults && memoryResults.length > 0) {
          contextParts.push(memoryResults.map(r => `[Local Memory]: ${r.page_content}`).join('\n'));
          logTrace('Nexus Brain', 'Local Memory Hits', { count: memoryResults.length });
        }
      } catch (memErr) {
        console.warn('[Orchestrator] Local Vector Store fail:', memErr.message);
      }

      // 2. Open Notebook LM
      try {
        const { notebookService } = await import('../services/notebook');
        logTrace('Nexus Brain', 'Querying Open Notebook LM', { topic });
        const notebookData = await notebookService.askNotebook(topic);
        if (notebookData) {
          contextParts.push(notebookData);
          logTrace('Nexus Brain', 'Notebook Knowledge Found', { data: notebookData });
        } else {
          logTrace('Nexus Brain', 'No relevant notebook info', {});
        }
      } catch (nbErr) {
        console.warn('[Orchestrator] Notebook LM fail:', nbErr.message);
      }

      const notebookContext = contextParts.length > 0 ? contextParts.join('\n\n') : "Nenhuma informação pessoal relevante.";
      if (contextParts.length > 0) {
        logTrace('Nexus Brain', 'Context Synapse Complete', { sources: contextParts.length });
      }

      const rawInput = specData.context || "Sem contexto adicional.";

      // Phase 1: Nexus Prime Modular Autonomous Cycle
      logTrace('Nexus Prime', 'Neural Synapse 1: Deep Research', { topic });
      saveOrUpdateLog('researching');
      
      const research = await this.prime.performResearch(topic);
      logTrace('Nexus Prime', 'Research Complete', { 
        query: research.query,
        results_count: research.raw.length,
        raw_data: research.raw 
      });
      saveOrUpdateLog('research_complete');

      logTrace('Nexus Prime', 'Neural Synapse 2: Creative Re-authoring', { topic });
      saveOrUpdateLog('writing');
      
      const draft = await this.prime.performRewrite(topic, rawInput, research.content, notebookContext);
      logTrace('Nexus Prime', 'Draft Complete', { wordCount: draft.split(' ').length });
      saveOrUpdateLog('writing_complete');

      logTrace('Nexus Prime', 'Neural Synapse 3: Editorial Refinement', { topic });
      saveOrUpdateLog('refining');
      
      const primeResult = await this.prime.performRefinement(draft);
      
      if (primeResult.error) {
        logTrace('Nexus Prime', 'Synapse Failed', { error: primeResult.error });
        const errorStatus = primeResult.error.includes('429') || primeResult.error.includes('Rate limit') ? 'api_limit' : 'failed';
        saveOrUpdateLog(errorStatus);
        return { success: false, error: primeResult.error, approvalStatus: "failed" };
      }

      logTrace('Nexus Prime', 'Final Content Validated', { title: primeResult.title });
      saveOrUpdateLog('content_ready');

      // Phase 2: Visual Selection
      let imageData;
      logTrace('ImageArchitect', 'Curating Visuals', {});
      saveOrUpdateLog('curating_images');
      const imageMode = this.config.imageMode || 'curate';
      imageData = imageMode === 'generate' ? await this.imageArchitect.generateImage(topic) : await this.imageArchitect.curateImage(topic);
      logTrace('ImageArchitect', 'Visuals Ready', { url: imageData.url });

      // Phase 3: Ingestion & Publishing
      logTrace('Ingestor', 'Final Delivery & Publication', {});
      saveOrUpdateLog('publishing');

      const finalDraft = {
        content: primeResult.content,
        topic: primeResult.title || topic,
        wordCount: (primeResult.content || "").split(' ').length,
        iteration: 1
      };

      const ingestionResult = await this.ingestor.ingestFinalContent(finalDraft, { 
        ...specData, 
        seo: primeResult.seo,
        image: imageData 
      });

      if (!ingestionResult.success) {
        logTrace('Ingestor', 'Publication Blocked', { error: ingestionResult.error });
        saveOrUpdateLog('failed');
        return { success: false, error: ingestionResult.error, approvalStatus: "approved" };
      }

      logTrace('System', 'Neural Loop Complete', { path: ingestionResult.file_path });
      saveOrUpdateLog('success');

      return {
        success: true,
        finalContent: finalDraft,
        filePath: ingestionResult.file_path,
        iterations: 1,
        approvalStatus: "approved"
      };

    } catch (e: any) {
      logTrace('System', 'Fatal Error', { error: e.message });
      const errorStatus = e.message.includes('429') || e.message.includes('Rate limit') ? 'api_limit' : 'error';
      saveOrUpdateLog(errorStatus);
      return { success: false, error: e.message, approvalStatus: "failed" };
    }
  }

  async curateAndGenerate(items: any[], specData: any): Promise<WorkflowResult> {
    const bestItem = await this.prime.evaluateNews(items);
    if (!bestItem) {
      return { success: false, error: "Curador não encontrou nada interessante.", approvalStatus: "failed" };
    }

    console.log(`[Orchestrator] Nexus Prime selected: ${bestItem.title}`);
    return this.generateBlogPost(bestItem.title, {
      ...specData,
      source_url: bestItem.link,
      context: bestItem.content || bestItem.contentSnippet || bestItem.summary
    });
  }
}
