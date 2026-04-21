import cron from 'node-cron';
import { BlogGenerationOrchestrator } from '../agent/orchestrator';
import { search } from 'duck-duck-scrape';
import Parser from 'rss-parser';
import db from '../db';
import fs from 'fs';
import path from 'path';

export class SchedulerService {
  private orchestrator: BlogGenerationOrchestrator;
  private parser: Parser;

  constructor() {
    this.orchestrator = new BlogGenerationOrchestrator();
    this.parser = new Parser({
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/rss+xml, application/xml;q=0.9, */*;q=0.8',
      }
    });
  }

  public async start() {
    console.log('[Nexus Intelligence] Entering Neural Network Mode (Continuous Engine)...');
    
    // Schedule Daily Token Reset at Midnight
    cron.schedule('0 0 * * *', () => {
      console.log('[Scheduler] Resetting daily token usage and quota cycles...');
      try {
        db.prepare(`
          UPDATE provider_keys 
          SET daily_input_tokens = 0, 
              daily_output_tokens = 0, 
              reset_at = datetime('now', 'start of day', '+1 day')
        `).run();
      } catch (err) {
        console.error('[Scheduler] Failed to reset tokens:', err);
      }
    });

    this.neuralLoop();
  }

  private async neuralLoop() {
    while (true) {
      try {
        const autopilotSetting = db.prepare("SELECT value FROM settings WHERE key = 'autopilot_enabled'").get() as any;
        const isEnabled = autopilotSetting?.value === 'true';

        if (!isEnabled) {
          console.log(`[Neural Engine] ${new Date().toISOString()} - Autopilot is DISABLED. Skipping synapse...`);
        } else {
          console.log(`[Neural Engine] ${new Date().toISOString()} - Pulse check...`);
          
          // 1. Capture & Process RSS (High Priority)
          await this.processFeeds();
          
          // 2. Perform Deep Reflection & Self-Improvement (Every 4 pulses)
          if (Math.random() > 0.75) {
            await this.performReflection();
          }
        }

        // 3. Adaptive Sleep (Dynamic Neural Frequency)
        // Instead of 30 mins, we pulse every 2-5 minutes
        const pulseDelay = (Math.floor(Math.random() * 3) + 2) * 60 * 1000;
        console.log(`[Neural Engine] Sleeping for ${pulseDelay / 1000}s until next synapse...`);
        await new Promise(r => setTimeout(r, pulseDelay));

      } catch (err) {
        console.error('[Neural Engine] Critical Synapse Failure:', err);
        await new Promise(r => setTimeout(r, 10000)); // Cool down before retry
      }
    }
  }

  private async performReflection() {
    try {
      const { createLLMClient } = await import('../agent/llm_client');
      const llm = createLLMClient();
      
      const recentPosts = db.prepare('SELECT title, content FROM posts ORDER BY date DESC LIMIT 5').all() as any[];
      const context = recentPosts.map(p => `Title: ${p.title}\nContent: ${p.content.substring(0, 500)}...`).join('\n\n');

      const prompt = `You are the Brain of AutoBlog AI. Analyze the recent content you have generated and identify key trends, gaps in knowledge, and strategic insights for future articles. 
      Write a concise "Strategic Reflection" (approx 300 words) to be stored in your long-term memory (Notebook).
      
      Recent Content:
      ${context}`;

      const reflection = await llm.generate(prompt, "You are a strategic AI thinker evolving your own knowledge base.");
      
      const vaultPath = path.join(process.cwd(), 'obsidian_vault', 'Brain');
      if (!fs.existsSync(vaultPath)) fs.mkdirSync(vaultPath, { recursive: true });
      
      const fileName = `Reflection_${new Date().toISOString().split('T')[0]}_${Date.now()}.md`;
      fs.writeFileSync(path.join(vaultPath, fileName), reflection);
      console.log(`[Scheduler] SUCCESS: Deep Reflection saved to ${fileName}`);
    } catch (err) {
      console.error('[Scheduler] Reflection cycle failed:', err);
    }
  }

  public async processFeeds() {
    try {
      const feeds = db.prepare('SELECT * FROM feeds WHERE isActive = 1').all() as any[];
      
      // 1. Fetch from RSS and populate DB (only if we are low on pending items to avoid infinite DB growth? Optional, but good practice).
      const pendingCount = (db.prepare("SELECT COUNT(*) as count FROM captured_items WHERE status = 'pending'").get() as any).count;
      
      if (pendingCount < 20) {
        for (const feed of feeds) {
          console.log(`[Scheduler] Fetching: ${feed.name} (${feed.url})`);
          try {
            const content = await this.parser.parseURL(feed.url);
            const items = content.items.slice(0, 5); // Check only last 5 items to be efficient
            
            for (const item of items) {
              try {
                const existing = db.prepare('SELECT id FROM captured_items WHERE link = ?').get(item.link);
                if (!existing) {
                  db.prepare('INSERT INTO captured_items (feed_id, title, link, content, source, status) VALUES (?, ?, ?, ?, ?, ?)').run(
                    feed.id,
                    item.title,
                    item.link,
                    item.content || item.contentSnippet || '',
                    feed.name,
                    'pending'
                  );
                }
              } catch (saveErr) {}
            }
          } catch (feedErr) {
            console.error(`[Scheduler] Error parsing ${feed.name}:`, feedErr);
          }
        }
      }

      // 2. Pick EXACTLY ONE pending item to process in this cycle
      const pendingItem = db.prepare("SELECT * FROM captured_items WHERE status = 'pending' ORDER BY created_at ASC LIMIT 1").get() as any;

      if (pendingItem) {
        console.log(`[Scheduler] Orchestrating SINGLE item: ${pendingItem.title}`);
        // Mark as processed immediately so it won't be picked again if it fails
        db.prepare("UPDATE captured_items SET status = 'processed' WHERE id = ?").run(pendingItem.id);

        try {
          const result = await this.orchestrator.generateBlogPost(pendingItem.title, {
            style: 'analytical',
            tone: 'professional',
            context: pendingItem.content,
            source_url: pendingItem.link
          });

          if (result.success) {
            console.log(`[Scheduler] SUCCESS: Generated post for "${pendingItem.title}"`);
          } else {
            console.warn(`[Scheduler] FAILED: Could not generate post for "${pendingItem.title}": ${result.error}`);
            if (result.error && (result.error.includes('429') || result.error.includes('Rate limit'))) {
              console.log(`[Scheduler] Rate Limit detected. Rolling back item to pending and engaging deep cooldown.`);
              db.prepare("UPDATE captured_items SET status = 'pending' WHERE id = ?").run(pendingItem.id);
              // Force a 15 minute cooldown
              await new Promise(r => setTimeout(r, 15 * 60 * 1000));
            } else {
              db.prepare("UPDATE captured_items SET status = 'error' WHERE id = ?").run(pendingItem.id);
            }
          }
        } catch (genErr: any) {
          console.error(`[Scheduler] Loop error for "${pendingItem.title}":`, genErr.message);
          db.prepare("UPDATE captured_items SET status = 'error' WHERE id = ?").run(pendingItem.id);
        }
      } else {
        console.log('[Scheduler] No pending items found in this cycle.');
      }
    } catch (err) {
      console.error('[Scheduler] Global feed processing error:', err);
    }
  }

  public async generateTrendingPost() {
    try {
      const results = await search('latest high-tech and AI innovations news');
      if (results.results && results.results.length > 0) {
        const topItems = results.results.slice(0, 5).map((r: any) => ({
          title: r.title,
          link: r.url,
          content: r.description
        }));

        console.log(`[Scheduler] Curating from ${topItems.length} trending items...`);
        const spec = {
          style: 'professional',
          min_words: 1000,
          max_words: 2000,
          tone: 'analytical',
          tags: ['Trending', 'AI', 'Nexus']
        };

        const result = await this.orchestrator.curateAndGenerate(topItems, spec);
        if (result.success) {
          console.log(`[Scheduler] SUCCESS: Trending post published.`);
        }
      }
    } catch (err) {
      console.error('[Scheduler] Trending generation error:', err);
    }
  }
}

export const scheduler = new SchedulerService();
