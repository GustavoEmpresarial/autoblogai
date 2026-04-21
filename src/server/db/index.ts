import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'data', 'autoblog.db');
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// Initialize Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS providers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    baseUrl TEXT NOT NULL,
    type TEXT DEFAULT 'custom',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS provider_keys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    apiKey TEXT NOT NULL,
    model TEXT NOT NULL,
    isActive INTEGER DEFAULT 1,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (provider_id) REFERENCES providers (id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS feeds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'rss', -- 'rss' or 'scrape'
    selector TEXT, -- CSS selector for scraping
    isActive INTEGER DEFAULT 1,
    lastFetched DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS ads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    html_content TEXT NOT NULL,
    position TEXT DEFAULT 'sidebar', -- 'top', 'sidebar', 'between_posts'
    isActive INTEGER DEFAULT 1,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS generation_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic TEXT,
    raw_content TEXT,
    agent_trace TEXT, -- JSON string
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS captured_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    feed_id INTEGER,
    title TEXT,
    link TEXT UNIQUE,
    content TEXT,
    source TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (feed_id) REFERENCES feeds (id) ON DELETE CASCADE
  );

  INSERT OR IGNORE INTO settings (key, value) VALUES ('search_provider', 'duckduckgo');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('blog_name', 'AutoBlog Nexus');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('banner_html', '');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('searxng_url', 'http://localhost:8080');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('system_prompt', 'Você é um jornalista especializado em tecnologia e economia.');
`);

// Migration: Add 'type' to providers if missing
try {
  db.exec("ALTER TABLE providers ADD COLUMN type TEXT DEFAULT 'custom'");
  console.log('[DB] Migration: Added column "type" to "providers" table.');
} catch (err) {}

// Migration: Add 'isActive' to provider_keys if missing
try {
  db.exec("ALTER TABLE provider_keys ADD COLUMN isActive INTEGER DEFAULT 1");
  console.log('[DB] Migration: Added column "isActive" to "provider_keys" table.');
} catch (err) {}

// Migration: Token Tracking
try {
  db.exec("ALTER TABLE provider_keys ADD COLUMN input_tokens INTEGER DEFAULT 0");
  db.exec("ALTER TABLE provider_keys ADD COLUMN output_tokens INTEGER DEFAULT 0");
  db.exec("ALTER TABLE provider_keys ADD COLUMN daily_input_tokens INTEGER DEFAULT 0");
  db.exec("ALTER TABLE provider_keys ADD COLUMN daily_output_tokens INTEGER DEFAULT 0");
  db.exec("ALTER TABLE provider_keys ADD COLUMN token_limit INTEGER DEFAULT 0");
  db.exec("ALTER TABLE provider_keys ADD COLUMN reset_at DATETIME");
  console.log('[DB] Migration: Added token tracking columns to "provider_keys".');
} catch (err) {}

db.exec(`
  CREATE TABLE IF NOT EXISTS custom_agents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    system_prompt TEXT NOT NULL,
    model_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (model_id) REFERENCES provider_keys(id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS system_prompts (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    prompt TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Seed default prompts
const defaultPrompts = [
  { id: 'composer', name: 'Compositor de Rascunho', prompt: 'Você é um jornalista especializado em tecnologia. Redija um post informativo baseado nos fatos fornecidos.' },
  { id: 'curator', name: 'Curador de Conteúdo', prompt: 'Você é um editor-chefe. Selecione a notícia mais impactante da lista.' },
  { id: 'refiner', name: 'Refinador de Texto', prompt: 'Melhore a fluidez, tom e precisão técnica do texto fornecido.' },
  { id: 'editor', name: 'Auditor Editorial', prompt: 'Verifique fact-checking e qualidade gramatical.' }
];

const insertPrompt = db.prepare('INSERT OR IGNORE INTO system_prompts (id, name, prompt) VALUES (?, ?, ?)');
defaultPrompts.forEach(p => insertPrompt.run(p.id, p.name, p.prompt));

export default db;
