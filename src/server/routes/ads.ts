import { Router } from 'express';
import db from '../db';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { adSchema } from '../utils/schemas';

const router = Router();

router.get('/', authMiddleware, (req, res) => {
  try {
    const ads = db.prepare('SELECT * FROM ads ORDER BY createdAt DESC').all();
    res.json(ads);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar anúncios' });
  }
});

router.post('/', authMiddleware, validate(adSchema), (req, res) => {
  try {
    const { name, html_content, position } = req.body;
    db.prepare('INSERT INTO ads (name, html_content, position) VALUES (?, ?, ?)').run(name, html_content, position);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao adicionar anúncio' });
  }
});

router.put('/:id', authMiddleware, validate(adSchema), (req, res) => {
  try {
    const { name, html_content, position, isActive } = req.body;
    db.prepare('UPDATE ads SET name = ?, html_content = ?, position = ?, isActive = ? WHERE id = ?').run(name, html_content, position, isActive ? 1 : 0, req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar anúncio' });
  }
});

router.delete('/:id', authMiddleware, (req, res) => {
  try {
    db.prepare('DELETE FROM ads WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao remover anúncio' });
  }
});

export default router;
