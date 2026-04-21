import { Router } from 'express';
import db from '../db';
import { authMiddleware } from '../middleware/auth';
import { search as ddgSearch } from 'duck-duck-scrape';

const router = Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { query } = req.body;
    const settingsRaw = db.prepare("SELECT * FROM settings").all() as any[];
    const settings: Record<string, string> = {};
    settingsRaw.forEach(s => settings[s.key] = s.value);

    const provider = settings.search_provider || 'brave';

    if (provider === 'brave') {
      const braveApiKey = settings.brave_api_key;
      if (!braveApiKey) return res.status(400).json({ error: 'Brave API Key não configurada' });

      const response = await fetch(`https://api.search.brave.com/res/v1/news/search?q=${encodeURIComponent(query)}`, {
        headers: { 'Accept': 'application/json', 'X-Subscription-Token': braveApiKey }
      });
      const data = await response.json() as any;
      
      const results = (data.results || []).map((r: any) => ({
        title: r.title,
        description: r.description,
        url: r.url,
        source: r.source,
        age: r.age
      }));
      return res.json({ results });
    } else if (provider === 'duckduckgo') {
      const searchResults = await ddgSearch(query, { safeSearch: 0 });
      const results = (searchResults.results || []).map((r: any) => ({
        title: r.title,
        description: r.description,
        url: r.url,
        source: 'DuckDuckGo',
        age: 'Recent'
      }));
      return res.json({ results });
    } else {
      const searxngUrl = settings.searxng_url;
      if (!searxngUrl) return res.status(400).json({ error: 'URL do SearXNG não configurada' });

      const searchUrl = `${searxngUrl.replace(/\/+$/, '')}/search?q=${encodeURIComponent(query)}&format=json&categories=news`;
      const response = await fetch(searchUrl);
      const data = await response.json() as any;

      const results = (data.results || []).map((r: any) => ({
        title: r.title,
        description: r.content || r.snippet,
        url: r.url,
        source: r.engine || r.engines?.join(', '),
        age: r.publishedDate || 'Recente'
      }));
      return res.json({ results });
    }
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Erro ao realizar busca' });
  }
});

export default router;
