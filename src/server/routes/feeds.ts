import { Router } from 'express';
import db from '../db';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { feedSchema } from '../utils/schemas';

const router = Router();

router.get('/', authMiddleware, (req, res) => {
  try {
    const feeds = db.prepare('SELECT * FROM feeds ORDER BY createdAt DESC').all();
    res.json(feeds);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar feeds' });
  }
});

router.post('/', authMiddleware, validate(feedSchema), (req, res) => {
  try {
    const { name, url, type, selector, isActive } = req.body;
    db.prepare('INSERT INTO feeds (name, url, type, selector, isActive) VALUES (?, ?, ?, ?, ?)').run(
      name, 
      url, 
      type || 'rss', 
      selector || null, 
      isActive === false ? 0 : 1
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao adicionar feed' });
  }
});

router.put('/:id', authMiddleware, validate(feedSchema), (req, res) => {
  try {
    const { name, url, type, selector, isActive } = req.body;
    db.prepare('UPDATE feeds SET name = ?, url = ?, type = ?, selector = ?, isActive = ? WHERE id = ?').run(
      name, 
      url, 
      type, 
      selector, 
      isActive ? 1 : 0, 
      req.params.id
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar feed' });
  }
});

router.delete('/:id', authMiddleware, (req, res) => {
  try {
    db.prepare('DELETE FROM feeds WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao remover feed' });
  }
});

export default router;
