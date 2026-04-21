import { Router } from 'express';
import db from '../db';
import { authMiddleware } from '../middleware/auth';
import { spawn } from 'child_process';
import path from 'path';
import { validate } from '../middleware/validation';
import { agentSchema } from '../utils/schemas';

const router = Router();

// Prompts
router.get('/prompts', authMiddleware, (req, res) => {
  try {
    const prompts = db.prepare('SELECT * FROM system_prompts').all();
    res.json(prompts);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar prompts' });
  }
});

router.post('/prompts', authMiddleware, (req, res) => {
  try {
    const { id, prompt } = req.body;
    db.prepare('UPDATE system_prompts SET prompt = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(prompt, id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar prompt' });
  }
});

// Agents
router.get('/', authMiddleware, (req, res) => {
  try {
    const agents = db.prepare(`
      SELECT ca.*, pk.name as model_name, p.name as provider_name 
      FROM custom_agents ca
      LEFT JOIN provider_keys pk ON ca.model_id = pk.id
      LEFT JOIN providers p ON pk.provider_id = p.id
    `).all();
    res.json(agents);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao listar agentes' });
  }
});

router.post('/', authMiddleware, validate(agentSchema), (req, res) => {
  try {
    const { name, role, system_prompt, model_id } = req.body;
    db.prepare(
      'INSERT INTO custom_agents (name, role, system_prompt, model_id) VALUES (?, ?, ?, ?)'
    ).run(name, role, system_prompt, model_id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar agente' });
  }
});

router.delete('/:id', authMiddleware, (req, res) => {
  try {
    db.prepare('DELETE FROM custom_agents WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao excluir agente' });
  }
});

// Skills
router.post('/skills/add', authMiddleware, (req, res) => {
  try {
    const { repo } = req.body;
    if (!repo) return res.status(400).json({ error: 'Repo é obrigatório' });

    // Basic sanitization to prevent simple command injection
    if (!/^[a-zA-Z0-9\-_/]+$/.test(repo)) {
      return res.status(400).json({ error: 'Nome de repositório inválido' });
    }

    console.log(`[Skills] Installing skill: ${repo}`);
    const paperclipDir = path.join(process.env.HOME || '/home/gustavo', 'paperclip');
    
    const proc = spawn('npx', ['skills', 'add', repo], {
      cwd: paperclipDir,
      stdio: 'inherit',
      shell: true
    });

    res.json({ success: true, message: `Instalação de ${repo} iniciada no Paperclip` });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao iniciar instalação de skill' });
  }
});

export default router;
