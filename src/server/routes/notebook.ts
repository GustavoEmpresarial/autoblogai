import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const vaultPath = path.join(process.cwd(), 'obsidian_vault');

router.get('/', authMiddleware, (req, res) => {
  try {
    const getFiles = (dir: string): any[] => {
      if (!fs.existsSync(dir)) return [];
      const items = fs.readdirSync(dir, { withFileTypes: true });
      return items.flatMap(item => {
        const fullPath = path.join(dir, item.name);
        if (item.isDirectory()) {
          if (item.name.startsWith('.')) return [];
          return getFiles(fullPath);
        }
        if (!item.name.endsWith('.md')) return [];
        return {
          name: item.name,
          path: path.relative(vaultPath, fullPath),
          mtime: fs.statSync(fullPath).mtime
        };
      });
    };
    const files = getFiles(vaultPath);
    res.json(files.sort((a, b) => b.mtime.getTime() - a.mtime.getTime()));
  } catch (err) {
    res.status(500).json({ error: 'Erro ao listar notas do cofre' });
  }
});

router.get('/content', authMiddleware, (req, res) => {
  try {
    const { file } = req.query;
    const fullPath = path.join(vaultPath, String(file));
    if (!fullPath.startsWith(vaultPath)) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    const content = fs.readFileSync(fullPath, 'utf-8');
    res.json({ content });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao ler nota' });
  }
});

router.post('/save', authMiddleware, (req, res) => {
  try {
    const { file, content } = req.body;
    const fullPath = path.join(vaultPath, String(file));
    if (!fullPath.startsWith(vaultPath)) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    fs.writeFileSync(fullPath, content);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao salvar nota' });
  }
});

router.post('/index', authMiddleware, async (req, res) => {
  try {
    const { vectorStore } = await import('../agent/vector_store');
    
    const getFiles = (dir: string): string[] => {
      const items = fs.readdirSync(dir, { withFileTypes: true });
      return items.flatMap(item => {
        const fullPath = path.join(dir, item.name);
        if (item.isDirectory()) {
          if (item.name.startsWith('.')) return [];
          return getFiles(fullPath);
        }
        return item.name.endsWith('.md') ? [fullPath] : [];
      });
    };

    const files = getFiles(vaultPath);
    const docs = files.map(f => ({
      path: path.relative(vaultPath, f),
      content: fs.readFileSync(f, 'utf-8')
    }));

    await vectorStore.resetCollection();
    await vectorStore.addDocuments(
      docs.map(d => d.content),
      undefined,
      docs.map(d => ({ source: d.path, indexed_at: new Date().toISOString() }))
    );

    res.json({ success: true, count: docs.length });
  } catch (err: any) {
    console.error('Indexing error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/chat', authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    const { vectorStore } = await import('../agent/vector_store');
    const { createLLMClient } = await import('../agent/llm_client');

    const results = await vectorStore.similaritySearch(message, 5);
    const context = results.map(r => `Source: ${r.metadata.source}\nContent: ${r.page_content}`).join('\n\n');

    const llm = createLLMClient();
    const prompt = `You are a research assistant. Use the following context from the user's notes to answer their question. If the answer is not in the context, say you don't know based on the current notes.

Context:
${context}

User Question: ${message}`;

    const reply = await llm.generate(prompt, "You are a professional research assistant for a blog system.");
    res.json({ reply });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
