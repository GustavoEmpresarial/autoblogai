import { config } from './config';
import { LLMMessage } from './models';

export interface ILLMClient {
  generate(prompt: string, systemPrompt?: string, temperature?: number): Promise<string>;
  chat(messages: LLMMessage[], temperature?: number, maxTokens?: number): Promise<string>;
}

export class OllamaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OllamaError';
  }
}

export class ModelNotFoundError extends OllamaError {
  constructor(message: string) {
    super(message);
    this.name = 'ModelNotFoundError';
  }
}

export class OllamaClient implements ILLMClient {
  public model: string;
  public baseUrl: string;
  public timeout: number;

  constructor(model?: string, baseUrl?: string, timeout?: number) {
    this.model = model || config.ollamaModel;
    this.baseUrl = baseUrl || config.ollamaBaseUrl;
    this.timeout = timeout || config.ollamaTimeout;
  }

  async isModelAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`);
      if (!response.ok) return false;
      const data = await response.json() as any;
      return (data.models || []).some((m: any) => m.name === this.model || m.name.startsWith(this.model + ':'));
    } catch (err) {
      console.warn(`Could not check model availability: ${err}`);
      return false;
    }
  }

  async chat(
    messages: LLMMessage[],
    temperature?: number,
    maxTokens?: number,
    stream: boolean = false
  ): Promise<string> {
    temperature = temperature !== undefined ? temperature : config.temperature;
    maxTokens = maxTokens !== undefined ? maxTokens : config.maxTokens;

    const formattedMessages = messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    const payload = {
      model: this.model,
      messages: formattedMessages,
      stream,
      options: {
        temperature,
        num_predict: maxTokens
      }
    };

    for (let attempt = 0; attempt < config.maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        console.log(`[Ollama] Requesting ${this.model}...`);
        const response = await fetch(`${this.baseUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`[Ollama] Error ${response.status}: ${errorText}`);
          if (response.status === 404) {
            throw new ModelNotFoundError(`Model '${this.model}' not found`);
          }
          throw new OllamaError(`HTTP ${response.status}: ${errorText}`);
        }

        if (stream) {
          return await this._handleStreamResponse(response);
        } else {
          const data = await response.json() as any;
          const content = data?.message?.content || "";
          console.log(`[Ollama] Success (${content.length} chars)`);
          return content;
        }
      } catch (err: any) {
        if (err.name === 'AbortError' || err.message.includes('fetch')) {
          if (attempt < config.maxRetries - 1) {
            const delay = config.retryDelay * Math.pow(config.retryBackoff, attempt) * 1000;
            console.warn(`[Ollama] Attempt ${attempt + 1} failed (${err.message}), retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          } else {
            console.error(`[Ollama] All attempts failed.`);
            throw new OllamaError(`Request failed after retries: ${err.message}`);
          }
        } else {
          console.error(`[Ollama] Critical error: ${err.message}`);
          throw err;
        }
      }
    }
    throw new OllamaError("Request failed");
  }

  private async _handleStreamResponse(response: Response): Promise<string> {
    let content = "";
    if (!response.body) return content;
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.trim()) {
          try {
            const data = JSON.parse(line) as any;
            if (data.message && typeof data.message.content === 'string') {
              content += data.message.content;
            }
          } catch (e) {
            // ignore invalid json chunks, they might be split
          }
        }
      }
    }
    return content;
  }

  async generate(
    prompt: string,
    systemPrompt?: string,
    temperature?: number
  ): Promise<string> {
    const messages: LLMMessage[] = [];
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    return await this.chat(messages, temperature);
  }

  countTokens(text: string): number {
    return Math.floor(text.length / 4);
  }

  async getEmbeddings(text: string): Promise<number[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/embeddings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          prompt: text,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json() as any;
      return data.embedding;
    } catch (err: any) {
      throw new OllamaError(`Failed to generate embeddings: ${err.message}`);
    }
  }
}

export class OpenRouterClient implements ILLMClient {
  public model: string;
  public apiKeys: string[];
  private currentKeyIndex: number = 0;

  constructor(model?: string, apiKeys?: string[]) {
    this.model = model || config.openRouterModel;
    this.apiKeys = apiKeys && apiKeys.length > 0 ? apiKeys : config.openRouterApiKeys;
    if (!this.apiKeys || this.apiKeys.length === 0) {
      console.warn("No OpenRouter API keys configured!");
      this.apiKeys = [""];
    }
  }

  private getNextApiKey(): string {
    const key = this.apiKeys[this.currentKeyIndex];
    this.currentKeyIndex = (this.currentKeyIndex + 1) % this.apiKeys.length;
    return key;
  }

  async chat(
    messages: LLMMessage[],
    temperature?: number,
    maxTokens?: number
  ): Promise<string> {
    temperature = temperature !== undefined ? temperature : config.temperature;
    maxTokens = maxTokens !== undefined ? maxTokens : config.maxTokens;

    const payload = {
      model: this.model,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      temperature,
      max_tokens: maxTokens
    };

    let lastError: Error | null = null;

    // Retry loop: we will try up to maxRetries times.
    // On each retry, we grab the next available API key.
    for (let attempt = 0; attempt < config.maxRetries; attempt++) {
      const apiKeyToUse = this.getNextApiKey();
      
      // MOCK FALLBACK FOR TESTING
      if (this.model === 'offline-mock') {
        console.log(`[OpenRouter] Mocking response due to 'offline-mock' model...`);
        if (messages.some(m => m.content.includes("JSON"))) {
          return JSON.stringify({
            title: "O Futuro da Inteligência Artificial em Testes Offline",
            content: "# O Futuro da IA\n\nEste é um artigo gerado em modo offline para demonstrar que o pipeline, o failover e a integração com o Obsidian estão funcionando perfeitamente, apesar dos limites de taxa do OpenRouter.\n\nA IA provou seu valor.",
            seo: { meta_title: "Futuro da IA", meta_description: "Teste offline", keywords: ["IA", "Teste"] }
          });
        }
        return "Este é um rascunho de teste offline completo gerado instantaneamente.";
      }

      console.log(`[OpenRouter] Requesting ${this.model} (Attempt ${attempt + 1})`);
      try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKeyToUse}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://github.com/autoblog-ai",
            "X-Title": "AutoBlog AI"
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`[OpenRouter] Error ${response.status}: ${errorText}`);
          throw new Error(`OpenRouter API error (${response.status}): ${errorText}`);
        }

        const data = await response.json() as any;
        const content = data.choices[0]?.message?.content || "";
        console.log(`[OpenRouter] Success (${content.length} chars)`);
        return content;
      } catch (err: any) {
        lastError = err;
        if (attempt < config.maxRetries - 1) {
          const delay = config.retryDelay * Math.pow(config.retryBackoff, attempt) * 1000;
          console.warn(`[OpenRouter] Failed (${err.message}). Retrying with next key in ${delay}ms...`);
          await new Promise(r => setTimeout(r, delay));
        }
      }
    }
    console.error(`[OpenRouter] Final failure: ${lastError?.message}`);
    throw new Error(`OpenRouter request failed after ${config.maxRetries} retries. Last error: ${lastError?.message}`);
  }

  async generate(
    prompt: string,
    systemPrompt?: string,
    temperature?: number
  ): Promise<string> {
    const messages: LLMMessage[] = [];
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    return await this.chat(messages, temperature);
  }
}

export class OpenAICompatibleClient implements ILLMClient {
  public model: string;
  public baseUrl: string;
  public apiKey: string;

  constructor(model: string, baseUrl: string, apiKey: string) {
    this.model = model;
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  async chat(messages: LLMMessage[], temperature?: number, maxTokens?: number): Promise<string> {
    temperature = temperature !== undefined ? temperature : config.temperature;
    maxTokens = maxTokens !== undefined ? maxTokens : config.maxTokens;

    const payload = {
      model: this.model,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      temperature,
      max_tokens: maxTokens
    };

    const response = await fetch(`${this.baseUrl.replace(/\/+$/, '')}/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error (${response.status}): ${errorText}`);
    }

    const data = await response.json() as any;
    return data.choices[0]?.message?.content || "";
  }

  async generate(prompt: string, systemPrompt?: string, temperature?: number): Promise<string> {
    const messages: LLMMessage[] = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
    messages.push({ role: 'user', content: prompt });
    return await this.chat(messages, temperature);
  }
}

export function createLLMClient(llmConfig?: { provider: string, baseUrl: string, apiKey: string, model: string }): ILLMClient {
  const db = require('../db').default;

  const getProviderClient = (config: any): ILLMClient => {
    if (config.type === 'ollama') {
      return new OllamaClient(config.model, config.baseUrl);
    }
    if (config.type === 'openrouter') {
      return new OpenRouterClient(config.model, [config.apiKey]);
    }
    return new OpenAICompatibleClient(config.model, config.baseUrl, config.apiKey);
  };

  if (llmConfig) {
    return getProviderClient({ 
      type: llmConfig.provider, 
      baseUrl: llmConfig.baseUrl, 
      apiKey: llmConfig.apiKey, 
      model: llmConfig.model 
    });
  }

  const resilientClient: ILLMClient = {
    async generate(prompt: string, systemPrompt?: string, temperature?: number): Promise<string> {
      return (this as any).chat([{ role: 'user', content: prompt }], temperature, undefined, systemPrompt);
    },

    // @ts-ignore - internal usage with extra systemPrompt for convenience
    async chat(messages: any[], temperature = 0.7, maxTokens?: number, systemPrompt?: string): Promise<string> {
      const activeKeys = db.prepare(`
        SELECT pk.*, p.type, p.baseUrl, p.system_prompt as provider_prompt
        FROM provider_keys pk
        JOIN providers p ON pk.provider_id = p.id
        WHERE pk.isActive = 1
        ORDER BY pk.id ASC
      `).all() as any[];
      
      const globalSkills = db.prepare("SELECT value FROM settings WHERE key = 'global_skills'").get() as any;
      const skillsContext = globalSkills?.value || "";

      if (activeKeys.length === 0) {
        throw new Error("Nenhuma chave de API ativa encontrada no banco de dados.");
      }

      let lastError = null;
      for (const keyConfig of activeKeys) {
        try {
          const client = getProviderClient(keyConfig);
          
          // Combine System Prompts: Provider Prompt + Base Prompt + Global Skills
          const combinedSystem = [
            keyConfig.provider_prompt || "",
            systemPrompt || "",
            skillsContext
          ].filter(p => p.trim().length > 0).join("\n\n---\n\n");

          const fullMessages = combinedSystem.length > 0
            ? [{ role: 'system', content: combinedSystem }, ...messages]
            : messages;

          const response = await client.chat(fullMessages, temperature, maxTokens);
          
          const inputChars = JSON.stringify(fullMessages).length;
          const outputChars = response.length;
          const inputTokens = Math.ceil(inputChars / 4);
          const outputTokens = Math.ceil(outputChars / 4);

          db.prepare(`
            UPDATE provider_keys 
            SET input_tokens = input_tokens + ?, 
                output_tokens = output_tokens + ?,
                daily_input_tokens = daily_input_tokens + ?,
                daily_output_tokens = daily_output_tokens + ?
            WHERE id = ?
          `).run(inputTokens, outputTokens, inputTokens, outputTokens, keyConfig.id);

          return response;
        } catch (err: any) {
          console.error(`[LLM Failover] Key ID ${keyConfig.id} (${keyConfig.name}) failed: ${err.message}`);
          lastError = err;
        }
      }
      throw new Error(`Falha total em todos os provedores ativos. Último erro: ${lastError?.message}`);
    }
  };

  return resilientClient;
}


export const llmClient = createLLMClient();
