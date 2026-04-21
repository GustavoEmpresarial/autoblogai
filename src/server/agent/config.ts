import path from "path";

// Next.js loads .env automatically. For standalone CLI scripts (tsx),
// we conditionally call dotenv so it still works outside Next.
try { require("dotenv").config(); } catch (_) { /* Next.js context — .env already loaded */ }

const projectRoot = process.cwd();

export const config = {
  // Paths
  projectRoot,
  blogDir: path.join(projectRoot, "content", "blog"),
  vectorDbDir: path.join(projectRoot, ".agent_data", "vector_db"),
  cacheDir: path.join(projectRoot, ".agent_data", "cache"),
  logsDir: path.join(projectRoot, ".agent_data", "logs"),

  // LLM settings
  llmProvider: process.env.AGENT_LLM_PROVIDER || "ollama",
  openRouterApiKey: process.env.OPENROUTER_API_KEY || "",
  openRouterApiKeys: (process.env.OPENROUTER_API_KEYS || process.env.OPENROUTER_API_KEY || "").split(",").map(k => k.trim()).filter(Boolean),
  openRouterModel: process.env.AGENT_OPENROUTER_MODEL || "google/gemini-2.0-flash-001",

  // Ollama settings
  ollamaModel: process.env.AGENT_OLLAMA_MODEL || "mistral-small3.2",
  ollamaBaseUrl: process.env.AGENT_OLLAMA_BASE_URL || "http://localhost:11434",
  ollamaTimeout: parseInt(process.env.AGENT_OLLAMA_TIMEOUT || "300000", 10),

  // Embedding settings
  embeddingModel: process.env.AGENT_EMBEDDING_MODEL || "all-MiniLM-L6-v2",
  chunkSize: parseInt(process.env.AGENT_CHUNK_SIZE || "500", 10),
  chunkOverlap: parseInt(process.env.AGENT_CHUNK_OVERLAP || "50", 10),

  // Vector DB settings
  chromaUrl: process.env.AGENT_CHROMA_URL || "http://localhost:8000",
  collectionName: process.env.AGENT_COLLECTION_NAME || "blog_knowledge_base",
  topKRetrieval: parseInt(process.env.AGENT_TOP_K_RETRIEVAL || "5", 10),
  vectorDbProvider: process.env.AGENT_VECTOR_DB_PROVIDER || "chromadb",

  // Generation settings
  minWordCount: parseInt(process.env.AGENT_MIN_WORD_COUNT || "800", 10),
  maxWordCount: parseInt(process.env.AGENT_MAX_WORD_COUNT || "5000", 10),
  temperature: parseFloat(process.env.AGENT_TEMPERATURE || "0.7"),
  maxTokens: parseInt(process.env.AGENT_MAX_TOKENS || "8000", 10),

  // SEO requirements
  minHeadings: parseInt(process.env.AGENT_MIN_HEADINGS || "3", 10),
  maxHeadings: parseInt(process.env.AGENT_MAX_HEADINGS || "7", 10),
  requireMetaDescription: (process.env.AGENT_REQUIRE_META_DESCRIPTION || "true") === "true",
  targetKeywordDensity: parseFloat(process.env.AGENT_TARGET_KEYWORD_DENSITY || "0.02"),

  // Logging
  logLevel: process.env.AGENT_LOG_LEVEL || "INFO",
  logFile: process.env.AGENT_LOG_FILE || "agent.log",

  // Retry settings
  maxRetries: parseInt(process.env.AGENT_MAX_RETRIES || "3", 10),
  retryDelay: parseFloat(process.env.AGENT_RETRY_DELAY || "1.0"),
  retryBackoff: parseFloat(process.env.AGENT_RETRY_BACKOFF || "2.0"),

  // CLI settings
  interactiveMode: (process.env.AGENT_INTERACTIVE_MODE || "false") === "true",
  verbose: (process.env.AGENT_VERBOSE || "false") === "true",
  dryRun: (process.env.AGENT_DRY_RUN || "false") === "true",

  // Notebook Integration
  notebookApiUrl: process.env.AGENT_NOTEBOOK_API_URL || "http://localhost:5055",
};
