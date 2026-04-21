import { describe, it, expect, beforeAll } from 'vitest';
import db from '../index';

describe('Nexus Database System', () => {
  it('should have initialized core settings', () => {
    const blogName = db.prepare('SELECT value FROM settings WHERE key = ?').get('blog_name') as any;
    expect(blogName.value).toBeDefined();
    expect(typeof blogName.value).toBe('string');
  });

  it('should support provider management table', () => {
    const table = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='providers'").get();
    expect(table).toBeDefined();
  });

  it('should have established orchestration prompts', () => {
    const prompts = db.prepare('SELECT count(*) as count FROM system_prompts').get() as any;
    expect(prompts.count).toBeGreaterThan(0);
  });
  
  it('should support ads management table', () => {
    const table = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='ads'").get();
    expect(table).toBeDefined();
  });
});
