import { Router } from 'express';
import db from '../db';
import { authMiddleware } from '../middleware/auth';
import { BlogGenerationOrchestrator } from '../agent/orchestrator';
import { validate } from '../middleware/validation';
import { generationSchema } from '../utils/schemas';

const router = Router();

router.post('/', authMiddleware, validate(generationSchema), async (req, res) => {
  try {
    const { prompt, style, length, tone, categories, tags, keywords, keyId } = req.body;

    let llmConfig = null;
    if (keyId) {
      const keyData = db.prepare(`
        SELECT k.apiKey, k.model, p.baseUrl, p.type 
        FROM provider_keys k 
        JOIN providers p ON k.provider_id = p.id 
        WHERE k.id = ?
      `).get(keyId) as any;
      
      if (keyData) {
        llmConfig = {
          provider: keyData.type,
          baseUrl: keyData.baseUrl,
          apiKey: keyData.apiKey,
          model: keyData.model
        };
      }
    }

    console.log(`[Generator] New request received for topic: "${prompt}"`);
    const orchestrator = new BlogGenerationOrchestrator(llmConfig || undefined);
    
    if (llmConfig) {
      console.log(`[Generator] Using specific LLM: ${llmConfig.model} via ${llmConfig.provider}`);
    } else {
      console.log(`[Generator] Using system default LLM`);
    }

    const result = await orchestrator.generateBlogPost(prompt.trim(), {
      style,
      length,
      tone,
      categories: Array.isArray(categories) ? categories : [],
      tags: Array.isArray(tags) ? tags : [],
      keywords: Array.isArray(keywords) ? keywords : [],
    });

    if (result.success) {
      console.log(`[Generator] Success: Blog post generated -> ${result.filePath}`);
    } else {
      console.warn(`[Generator] Failed: ${result.error}`);
    }

    res.json(result);
  } catch (err: any) {
    console.error(`[Generator] Critical error: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
