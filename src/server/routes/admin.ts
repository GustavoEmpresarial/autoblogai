import { Router } from 'express';
import db from '../db';
import fs from 'fs';
import path from 'path';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// ── Dashboard Stats ──────────────────────────────────────────
router.get('/stats/providers', authMiddleware, (req, res) => {
  try {
    const stats = db.prepare(`
      SELECT p.type, COUNT(pk.id) as count 
      FROM providers p
      LEFT JOIN provider_keys pk ON p.id = pk.provider_id
      GROUP BY p.type
    `).all();
    res.json(stats);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/stats/tokens', authMiddleware, (req, res) => {
  try {
    const stats = db.prepare('SELECT SUM(input_tokens) as input, SUM(output_tokens) as output FROM provider_keys').get() as any;
    res.json({
      input: stats?.input || 0,
      output: stats?.output || 0
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/settings', authMiddleware, (req, res) => {
  const settings = db.prepare('SELECT * FROM settings').all();
  const settingsObj = settings.reduce((acc: any, curr: any) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {});
  res.json(settingsObj);
});

router.post('/settings/toggle', authMiddleware, (req, res) => {
  const { enabled } = req.body;
  db.prepare("UPDATE settings SET value = ? WHERE key = 'autopilot_enabled'").run(enabled ? 'true' : 'false');
  res.json({ success: true, enabled });
});

router.get('/discovery', authMiddleware, (req, res) => {
  try {
    const items = db.prepare('SELECT * FROM captured_items ORDER BY created_at DESC LIMIT 100').all();
    res.json(items);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/logs', authMiddleware, (req, res) => {
  try {
    const logs = db.prepare(`
      SELECT * FROM generation_logs 
      ORDER BY created_at DESC 
      LIMIT 50
    `).all();
    res.json(logs);
  } catch (err) {
    console.error('Failed to fetch logs:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/clean-db', authMiddleware, async (req, res) => {
  try {
    db.prepare('DELETE FROM captured_items').run();
    db.prepare('DELETE FROM generation_logs').run();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/backups', authMiddleware, (req, res) => {
  try {
    const backupDir = path.join(process.cwd(), 'backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);
    const files = fs.readdirSync(backupDir).map(f => ({
      name: f,
      size: fs.statSync(path.join(backupDir, f)).size,
      date: fs.statSync(path.join(backupDir, f)).mtime
    })).sort((a, b) => b.date.getTime() - a.date.getTime());
    res.json(files);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao listar backups' });
  }
});

router.post('/backup', authMiddleware, (req, res) => {
  try {
    const backupDir = path.join(process.cwd(), 'backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);
    
    const filename = `nexus-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    const backupPath = path.join(backupDir, filename);
    
    const allSettings = db.prepare('SELECT * FROM settings').all();
    const allFeeds = db.prepare('SELECT * FROM feeds').all();
    
    const backupData = {
      settings: allSettings,
      feeds: allFeeds,
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    };

    fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2));
    res.json({ success: true, filename });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao gerar backup no servidor' });
  }
});

router.post('/scheduler/trigger', authMiddleware, async (req, res) => {
  try {
    const { scheduler } = await import('../services/scheduler');
    console.log('[API] Manual trigger: Starting Autopilot cycle...');
    (scheduler as any).processFeeds().catch((err: any) => console.error('[Scheduler] Manual cycle failed:', err));
    res.json({ success: true, message: 'Ciclo de curadoria automática iniciado em segundo plano.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
