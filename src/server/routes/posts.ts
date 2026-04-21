import { Router } from 'express';
import path from 'path';
import fs from 'fs';
const fsp = fs.promises;
import matter from 'gray-matter';
import { sanitizeEditorialContent } from '../agent/utils/file_utils';
import { getSingleParam, getValidatedSlug, getPostPath } from '../utils/express_utils';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const blogDir = path.join(process.cwd(), 'content', 'blog');

// Public routes
router.get('/', async (req, res) => {
  try {
    const files = await fsp.readdir(blogDir).catch((err: NodeJS.ErrnoException) => {
      console.error('Error reading blog directory:', err);
      return [] as string[];
    });

    const posts = await Promise.all(
      files.filter(f => f.endsWith('.md') && !f.includes('.backup')).map(async (file) => {
        const fileContent = await fsp.readFile(path.join(blogDir, file), 'utf8');
        const { data, content } = matter(fileContent);
        return {
          slug: file.replace(/\.md$/, ''),
          title: data.title || 'Sem título',
          date: data.date || '',
          description: sanitizeEditorialContent(data.description || content.slice(0, 150) + '...'),
          tags: data.tags || [],
          categories: data.categories || [],
        };
      })
    );
    res.json(posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  } catch (err) {
    res.status(500).json({ error: 'Erro ao listar posts' });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const rawSlug = getSingleParam(req.params.slug);
    const slug = rawSlug ? getValidatedSlug(rawSlug) : null;
    if (!slug) {
      return res.status(400).json({ error: 'Slug inválido' });
    }

    const filePath = getPostPath(slug, blogDir);
    const fileContent = await fsp.readFile(filePath, 'utf8');
    const { data, content } = matter(fileContent);
    res.json({
      slug,
      title: data.title || 'Sem título',
      date: data.date || '',
      description: sanitizeEditorialContent(data.description || ''),
      tags: data.tags || [],
      categories: data.categories || [],
      content: sanitizeEditorialContent(content),
    });
  } catch (err) {
    res.status(404).json({ error: 'Post não encontrado' });
  }
});

// Admin routes (Protected)
router.delete('/:slug', authMiddleware, async (req, res) => {
  try {
    const rawSlug = getSingleParam(req.params.slug);
    const slug = rawSlug ? getValidatedSlug(rawSlug) : null;
    if (!slug) {
      return res.status(400).json({ error: 'Slug inválido' });
    }

    await fsp.unlink(getPostPath(slug, blogDir));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao excluir post' });
  }
});

export default router;
