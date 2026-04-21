import { Router } from 'express';
import db from '../db';
import { authMiddleware } from '../middleware/auth';
import { BlogGenerationOrchestrator } from '../agent/orchestrator';
import { validate } from '../middleware/validation';
import { providerSchema, keySchema } from '../utils/schemas';

const router = Router();

// Providers
router.get('/', authMiddleware, (req, res) => {
  try {
    const providers = db.prepare('SELECT * FROM providers ORDER BY createdAt DESC').all() as any[];
    const providersWithKeys = providers.map(p => {
      const keys = db.prepare('SELECT * FROM provider_keys WHERE provider_id = ?').all(p.id);
      return { ...p, keys };
    });
    res.json(providersWithKeys);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao listar provedores' });
  }
});

router.post('/', authMiddleware, validate(providerSchema), (req, res) => {
  const { name, baseUrl, type, apiKey, model, system_prompt } = req.body;

  const transaction = db.transaction(() => {
    try {
      const info = db.prepare(
        'INSERT INTO providers (name, baseUrl, type, system_prompt) VALUES (?, ?, ?, ?)'
      ).run(name, baseUrl, type || 'custom', system_prompt || '');
      
      const providerId = info.lastInsertRowid;
      
      if (apiKey && model) {
        db.prepare(
          'INSERT INTO provider_keys (provider_id, name, apiKey, model) VALUES (?, ?, ?, ?)'
        ).run(providerId, 'Chave Inicial', apiKey, model);
      }
      
      return providerId;
    } catch (err: any) {
      console.error('[Providers] Transaction error:', err);
      throw err;
    }
  });
  
  try {
    console.log(`[Providers] Registering new provider: ${name} (${type})`);
    const providerId = transaction();
    console.log(`[Providers] Success: Created provider ID ${providerId}`);
    res.json({ id: providerId, success: true });
  } catch (err: any) {
    console.error(`[Providers] Failed to register: ${err.message}`);
    res.status(500).json({ success: false, error: `Erro ao cadastrar provedor: ${err.message}` });
  }
});

router.put('/:id', authMiddleware, validate(providerSchema), (req, res) => {
  const { name, baseUrl, type, system_prompt } = req.body;
  const { id } = req.params;

  try {
    db.prepare('UPDATE providers SET name = ?, baseUrl = ?, type = ?, system_prompt = ? WHERE id = ?')
      .run(name, baseUrl, type || 'custom', system_prompt || '', id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: `Erro ao atualizar provedor: ${err.message}` });
  }
});

router.delete('/:id', authMiddleware, (req, res) => {
  try {
    db.prepare('DELETE FROM providers WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao excluir provedor' });
  }
});

router.post('/test', authMiddleware, async (req, res) => {
  try {
    const { baseUrl, apiKey, model, type } = req.body;
    
    const orchestrator = new BlogGenerationOrchestrator({
      provider: type || 'openrouter',
      baseUrl,
      apiKey,
      model
    });
    
    const client = (orchestrator as any).llm;
    const result = await client.generate("Responder apenas com a palavra: OK", "Teste de conexão");
    
    if (result && result.length > 0) {
      res.json({ success: true, message: 'Conexão estabelecida com sucesso!' });
    } else {
      res.status(400).json({ success: false, error: 'O provedor não retornou uma resposta válida.' });
    }
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Falha ao conectar com o provedor' });
  }
});

// Keys
router.post('/:id/keys', authMiddleware, validate(keySchema), (req, res) => {
  const { name, apiKey, model } = req.body;
  const providerId = req.params.id;

  try {
    const info = db.prepare(
      'INSERT INTO provider_keys (provider_id, name, apiKey, model, token_limit) VALUES (?, ?, ?, ?, ?)'
    ).run(providerId, name, apiKey, model, req.body.token_limit || 0);
    res.json({ id: info.lastInsertRowid, success: true });
  } catch (err: any) {
    console.error('[Keys] Error:', err);
    res.status(500).json({ success: false, error: `Erro ao cadastrar chave: ${err.message}` });
  }
});

router.put('/keys/:id', authMiddleware, validate(keySchema), (req, res) => {
  const { name, apiKey, model } = req.body;
  const { id } = req.params;

  try {
    db.prepare('UPDATE provider_keys SET name = ?, apiKey = ?, model = ?, token_limit = ?, reset_at = ? WHERE id = ?')
      .run(name, apiKey, model, req.body.token_limit || 0, req.body.reset_at || null, id);
    console.log(`[Keys] Updated key ID ${id}`);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: `Erro ao atualizar chave: ${err.message}` });
  }
});

router.delete('/keys/:id', authMiddleware, (req, res) => {
  try {
    db.prepare('DELETE FROM provider_keys WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao excluir chave' });
  }
});

export default router;
